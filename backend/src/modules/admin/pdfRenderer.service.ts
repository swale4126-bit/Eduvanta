// Headless Chromium (Edge/Chrome) + PDF.js Service for Accurate Coordinate Text Extraction
// and High-DPI Diagram / Equation Crop Rendering (Requirement §4).

import http from 'http';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { spawn, ChildProcess } from 'child_process';

export interface PdfTextItem {
  str: string;
  x: number;
  y: number;
  width: number;
  height: number;
  hasEOL: boolean;
}

export interface PdfImageBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface PdfPageExtraction {
  pageNumber: number;
  width: number;
  height: number;
  imageCount: number;
  vectorPathCount: number;
  imageBoxes: PdfImageBox[];
  items: PdfTextItem[];
}

export interface PdfCropJob {
  pageNumber: number;
  /** Top y coordinate in PDF points (measured from bottom; higher value = higher on page). Omit for full page top */
  yTopPdf?: number;
  /** Bottom y coordinate in PDF points (measured from bottom; lower value = lower on page). Omit for full page bottom */
  yBottomPdf?: number;
  xLeftPdf?: number;
  xRightPdf?: number;
  /** Render scale (default 2.0) */
  scale?: number;
  /** Absolute output PNG path */
  outputPath: string;
}

const HARNESS_HTML = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <script src="/pdfjs/pdf.min.js"></script>
</head>
<body>
<script>
  pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdfjs/pdf.worker.min.js';
  const docCache = new Map();

  async function getDoc(url) {
    if (docCache.has(url)) return docCache.get(url);
    const loadingTask = pdfjsLib.getDocument({
      url,
      disableFontFace: false,
      verbosity: 0,
    });
    const doc = await loadingTask.promise;
    // Keep only the most recent 2 documents open so memory stays flat across 116 PDFs
    while (docCache.size >= 2) {
      const oldestKey = docCache.keys().next().value;
      const oldDoc = docCache.get(oldestKey);
      docCache.delete(oldestKey);
      try { await oldDoc.destroy(); } catch {}
    }
    docCache.set(url, doc);
    return doc;
  }

  function mulMatrix(m1, m2) {
    return [
      m1[0] * m2[0] + m1[2] * m2[1],
      m1[1] * m2[0] + m1[3] * m2[1],
      m1[0] * m2[2] + m1[2] * m2[3],
      m1[1] * m2[2] + m1[3] * m2[3],
      m1[0] * m2[4] + m1[2] * m2[5] + m1[4],
      m1[1] * m2[4] + m1[3] * m2[5] + m1[5],
    ];
  }

  window.__extractPdf = async function(url) {
    const doc = await getDoc(url);
    const OPS = pdfjsLib.OPS || {};
    const imgOps = new Set([
      OPS.paintImageXObject,
      OPS.paintInlineImageXObject,
      OPS.paintImageMaskXObject,
      OPS.paintImageXObjectRepeat,
      OPS.paintImageMaskXObjectRepeat,
    ].filter(Boolean));
    const vecOps = new Set([OPS.constructPath].filter(Boolean));

    const pages = [];
    for (let p = 1; p <= doc.numPages; p++) {
      const page = await doc.getPage(p);
      const viewport = page.getViewport({ scale: 1.0 });
      const textContent = await page.getTextContent({ includeMarkedContent: false });
      const opList = await page.getOperatorList();

      let imageCount = 0;
      let vectorPathCount = 0;
      const imageBoxes = [];
      let ctm = [1, 0, 0, 1, 0, 0];
      const stack = [];
      const fnArray = opList && opList.fnArray ? opList.fnArray : [];
      const argsArray = opList && opList.argsArray ? opList.argsArray : [];

      for (let i = 0; i < fnArray.length; i++) {
        const fn = fnArray[i];
        const args = argsArray[i];
        if (fn === OPS.save) {
          stack.push(ctm.slice());
        } else if (fn === OPS.restore) {
          if (stack.length > 0) ctm = stack.pop();
        } else if (fn === OPS.transform && Array.isArray(args) && args.length >= 6) {
          ctm = mulMatrix(ctm, args);
        } else if (imgOps.has(fn)) {
          imageCount++;
          const w = Math.abs(ctm[0]);
          const h = Math.abs(ctm[3]);
          const x = Math.min(ctm[4], ctm[4] + ctm[0]);
          const y = Math.min(ctm[5], ctm[5] + ctm[3]);
          if (w > 12 && h > 12) {
            imageBoxes.push({
              x: Math.round(x * 100) / 100,
              y: Math.round(y * 100) / 100,
              width: Math.round(w * 100) / 100,
              height: Math.round(h * 100) / 100,
            });
          }
        } else if (vecOps.has(fn)) {
          vectorPathCount++;
        }
      }

      const items = (textContent.items || []).map((it) => {
        const tx = it.transform || [1, 0, 0, 1, 0, 0];
        return {
          str: it.str || '',
          x: Math.round(tx[4] * 100) / 100,
          y: Math.round(tx[5] * 100) / 100,
          width: Math.round((it.width || 0) * 100) / 100,
          height: Math.round((it.height || Math.abs(tx[3]) || 0) * 100) / 100,
          hasEOL: Boolean(it.hasEOL),
        };
      });

      try { page.cleanup(); } catch {}

      pages.push({
        pageNumber: p,
        width: Math.round(viewport.width * 100) / 100,
        height: Math.round(viewport.height * 100) / 100,
        imageCount,
        vectorPathCount,
        imageBoxes,
        items,
      });
    }
    return { numPages: doc.numPages, pages };
  };

  window.__cropPages = async function(url, specs) {
    const doc = await getDoc(url);
    const results = [];
    const grouped = new Map();
    for (let i = 0; i < specs.length; i++) {
      const s = specs[i];
      const key = s.pageNumber + '@' + (s.scale || 2.0);
      if (!grouped.has(key)) grouped.set(key, []);
      grouped.get(key).push({ idx: i, spec: s });
    }

    for (const [key, list] of grouped.entries()) {
      const pageNum = list[0].spec.pageNumber;
      const scale = list[0].spec.scale || 2.0;
      const page = await doc.getPage(pageNum);
      const unscaledViewport = page.getViewport({ scale: 1.0 });
      const viewport = page.getViewport({ scale });

      const fullCanvas = document.createElement('canvas');
      fullCanvas.width = Math.ceil(viewport.width);
      fullCanvas.height = Math.ceil(viewport.height);
      const ctx = fullCanvas.getContext('2d');
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, fullCanvas.width, fullCanvas.height);

      await page.render({ canvasContext: ctx, viewport }).promise;

      for (const entry of list) {
        const { yTopPdf, yBottomPdf, xLeftPdf, xRightPdf } = entry.spec;
        const pageH = unscaledViewport.height;
        const pageW = unscaledViewport.width;
        const topPx = yTopPdf !== undefined
          ? Math.max(0, Math.floor((pageH - yTopPdf) * scale))
          : 0;
        const bottomPx = yBottomPdf !== undefined
          ? Math.min(fullCanvas.height, Math.ceil((pageH - yBottomPdf) * scale))
          : fullCanvas.height;
        const leftPx = xLeftPdf !== undefined
          ? Math.max(0, Math.floor(xLeftPdf * scale))
          : Math.min(Math.floor(28 * scale), Math.floor(fullCanvas.width * 0.1));
        const rightPx = xRightPdf !== undefined
          ? Math.min(fullCanvas.width, Math.ceil(xRightPdf * scale))
          : Math.max(fullCanvas.width - Math.floor(28 * scale), Math.ceil(pageW * 0.9 * scale));
        const cropW = Math.max(40, rightPx - leftPx);
        const cropH = Math.max(24, bottomPx - topPx);

        const cropCanvas = document.createElement('canvas');
        cropCanvas.width = cropW;
        cropCanvas.height = cropH;
        const cropCtx = cropCanvas.getContext('2d');
        cropCtx.fillStyle = '#FFFFFF';
        cropCtx.fillRect(0, 0, cropW, cropH);
        cropCtx.drawImage(fullCanvas, leftPx, topPx, cropW, cropH, 0, 0, cropW, cropH);

        results[entry.idx] = {
          dataUrl: cropCanvas.toDataURL('image/png'),
          width: cropCanvas.width,
          height: cropCanvas.height,
        };
      }
      try { page.cleanup(); } catch {}
    }
    return results;
  };
</script>
</body>
</html>`;

export class PdfRendererService {
  private server: http.Server | null = null;
  private serverPort = 0;
  private browserProc: ChildProcess | null = null;
  private ws: WebSocket | null = null;
  private userDataDir: string | null = null;
  private cdpMsgId = 0;
  private pendingCalls = new Map<
    number,
    { resolve: (val: any) => void; reject: (err: any) => void }
  >();
  private allowedFiles = new Map<string, string>();
  private initialized = false;

  private findBrowserExecutable(): string {
    const candidates = [
      'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
      'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
      'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    ];
    for (const c of candidates) {
      if (fs.existsSync(c)) return c;
    }
    throw new Error('No Chromium executable (Edge/Chrome) found on system.');
  }

  private getPdfJsDir(): string {
    const candidates = [
      path.resolve(process.cwd(), 'public/pdfjs'),
      path.resolve(process.cwd(), 'backend/public/pdfjs'),
    ];
    for (const c of candidates) {
      if (fs.existsSync(path.join(c, 'pdf.min.js'))) return c;
    }
    throw new Error('pdf.min.js not found in backend/public/pdfjs/');
  }

  private async ensureInitialized(): Promise<void> {
    if (this.initialized && this.ws && this.ws.readyState === WebSocket.OPEN) {
      return;
    }

    const pdfJsDir = this.getPdfJsDir();

    // 1. Start lightweight loopback HTTP server
    this.server = http.createServer((req, res) => {
      const reqUrl = new URL(req.url || '/', 'http://127.0.0.1');
      if (reqUrl.pathname === '/harness.html') {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(HARNESS_HTML);
        return;
      }
      if (reqUrl.pathname === '/pdfjs/pdf.min.js') {
        res.writeHead(200, { 'Content-Type': 'application/javascript' });
        fs.createReadStream(path.join(pdfJsDir, 'pdf.min.js')).pipe(res);
        return;
      }
      if (reqUrl.pathname === '/pdfjs/pdf.worker.min.js') {
        res.writeHead(200, { 'Content-Type': 'application/javascript' });
        fs.createReadStream(path.join(pdfJsDir, 'pdf.worker.min.js')).pipe(res);
        return;
      }
      if (reqUrl.pathname.startsWith('/pdf/')) {
        const token = reqUrl.pathname.slice(5);
        const absPath = this.allowedFiles.get(token);
        if (!absPath || !fs.existsSync(absPath)) {
          res.writeHead(404);
          res.end('Not found');
          return;
        }
        res.writeHead(200, { 'Content-Type': 'application/pdf' });
        fs.createReadStream(absPath).pipe(res);
        return;
      }
      res.writeHead(404);
      res.end('Not found');
    });

    await new Promise<void>((resolve) => {
      this.server!.listen(0, '127.0.0.1', () => {
        const addr = this.server!.address();
        this.serverPort = typeof addr === 'object' && addr ? addr.port : 0;
        resolve();
      });
    });

    // 2. Spawn persistent headless browser
    const exe = this.findBrowserExecutable();
    this.userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'eduvanta-pdf-cdp-'));
    this.browserProc = spawn(
      exe,
      [
        '--headless',
        '--disable-gpu',
        '--no-first-run',
        '--no-default-browser-check',
        '--remote-debugging-port=0',
        `--user-data-dir=${this.userDataDir}`,
        `http://127.0.0.1:${this.serverPort}/harness.html`,
      ],
      { stdio: ['ignore', 'pipe', 'pipe'] }
    );

    const wsEndpoint = await new Promise<string>((resolve, reject) => {
      const timeout = setTimeout(
        () => reject(new Error('Timed out waiting for headless browser DevTools WebSocket')),
        15000
      );
      const onChunk = (buf: Buffer) => {
        const text = buf.toString('utf8');
        const m = text.match(/DevTools listening on (ws:\/\/[^\s]+)/);
        if (m && m[1]) {
          clearTimeout(timeout);
          resolve(m[1]);
        }
      };
      this.browserProc!.stderr?.on('data', onChunk);
      this.browserProc!.stdout?.on('data', onChunk);
      this.browserProc!.on('exit', (code) => {
        clearTimeout(timeout);
        reject(new Error(`Browser exited early with code ${code}`));
      });
    });

    // Derive HTTP debugging base URL from ws://127.0.0.1:PORT/devtools/browser/...
    const portMatch = wsEndpoint.match(/:(\d+)\//);
    const debugPort = portMatch ? portMatch[1] : null;
    if (!debugPort) throw new Error(`Invalid CDP endpoint: ${wsEndpoint}`);

    // Wait for page target to appear on /json/list
    let pageWsUrl = '';
    for (let attempt = 0; attempt < 25; attempt++) {
      const targets = (await fetch(`http://127.0.0.1:${debugPort}/json/list`).then((r) =>
        r.json()
      )) as Array<{ type: string; url: string; webSocketDebuggerUrl: string }>;
      const target =
        targets.find((t) => t.type === 'page' && t.url.includes('/harness.html')) ||
        targets.find((t) => t.type === 'page');
      if (target?.webSocketDebuggerUrl) {
        pageWsUrl = target.webSocketDebuggerUrl;
        break;
      }
      await new Promise((r) => setTimeout(r, 150));
    }
    if (!pageWsUrl) throw new Error('Could not find CDP page target for PDF harness');

    // 3. Connect WebSocket to Page target
    this.ws = new WebSocket(pageWsUrl);
    await new Promise<void>((resolve, reject) => {
      this.ws!.onopen = () => resolve();
      this.ws!.onerror = (ev) => reject(ev);
    });

    this.ws.onmessage = (event) => {
      const msg = JSON.parse(String(event.data));
      if (msg.id && this.pendingCalls.has(msg.id)) {
        const p = this.pendingCalls.get(msg.id)!;
        this.pendingCalls.delete(msg.id);
        if (msg.error) p.reject(new Error(msg.error.message || JSON.stringify(msg.error)));
        else p.resolve(msg.result);
      }
    };

    await this.cdpSend('Page.enable', {});
    await this.cdpSend('Runtime.enable', {});

    const harnessUrl = `http://127.0.0.1:${this.serverPort}/harness.html`;
    await this.cdpSend('Page.navigate', { url: harnessUrl });

    // Wait until harness window.__extractPdf is loaded
    let ready = false;
    for (let i = 0; i < 80; i++) {
      ready = await this.evalJs<boolean>('Boolean(window.__extractPdf && window.pdfjsLib)');
      if (ready) break;
      await new Promise((r) => setTimeout(r, 100));
    }
    if (!ready) {
      throw new Error('PDF.js harness failed to initialize in headless Chromium');
    }

    this.initialized = true;
  }

  private cdpSend(method: string, params: Record<string, any>): Promise<any> {
    return new Promise((resolve, reject) => {
      if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
        reject(new Error('CDP WebSocket not connected'));
        return;
      }
      const id = ++this.cdpMsgId;
      const timer = setTimeout(() => {
        if (this.pendingCalls.has(id)) {
          this.pendingCalls.delete(id);
          reject(new Error(`CDP call timed out: ${method}`));
        }
      }, 120000);
      this.pendingCalls.set(id, {
        resolve: (val) => {
          clearTimeout(timer);
          resolve(val);
        },
        reject: (err) => {
          clearTimeout(timer);
          reject(err);
        },
      });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  private async evalJs<T>(expression: string): Promise<T> {
    const res = await this.cdpSend('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (res?.exceptionDetails) {
      throw new Error(
        res.exceptionDetails?.exception?.description ||
          res.exceptionDetails?.text ||
          'Runtime.evaluate failed'
      );
    }
    return res?.result?.value as T;
  }

  private registerFileToken(absPath: string): string {
    const resolved = path.resolve(absPath);
    const token = Buffer.from(resolved).toString('base64url');
    this.allowedFiles.set(token, resolved);
    return `http://127.0.0.1:${this.serverPort}/pdf/${token}`;
  }

  async extractPdfDocument(absPath: string): Promise<{ numPages: number; pages: PdfPageExtraction[] }> {
    await this.ensureInitialized();
    const url = this.registerFileToken(absPath);
    return this.evalJs<{ numPages: number; pages: PdfPageExtraction[] }>(
      `window.__extractPdf(${JSON.stringify(url)})`
    );
  }

  async cropPdfRegions(absPath: string, jobs: PdfCropJob[]): Promise<Array<{ path: string; width: number; height: number }>> {
    if (jobs.length === 0) return [];
    await this.ensureInitialized();
    const url = this.registerFileToken(absPath);
    const saved: Array<{ path: string; width: number; height: number }> = [];
    const CHUNK_SIZE = 8;

    for (let start = 0; start < jobs.length; start += CHUNK_SIZE) {
      const chunk = jobs.slice(start, start + CHUNK_SIZE);
      const specs = chunk.map((j) => ({
        pageNumber: j.pageNumber,
        yTopPdf: j.yTopPdf,
        yBottomPdf: j.yBottomPdf,
        xLeftPdf: j.xLeftPdf,
        xRightPdf: j.xRightPdf,
        scale: j.scale ?? 2.0,
      }));

      const rawResults = await this.evalJs<Array<{ dataUrl: string; width: number; height: number }>>(
        `window.__cropPages(${JSON.stringify(url)}, ${JSON.stringify(specs)})`
      );

      for (let i = 0; i < chunk.length; i++) {
        const outPath = chunk[i].outputPath;
        const r = rawResults[i];
        if (!r?.dataUrl) continue;
        fs.mkdirSync(path.dirname(outPath), { recursive: true });
        const b64 = r.dataUrl.replace(/^data:image\/png;base64,/, '');
        fs.writeFileSync(outPath, Buffer.from(b64, 'base64'));
        saved.push({ path: outPath, width: r.width, height: r.height });
      }
    }
    return saved;
  }

  async close(): Promise<void> {
    this.initialized = false;
    try {
      this.ws?.close();
    } catch {}
    this.ws = null;
    try {
      this.browserProc?.kill();
    } catch {}
    this.browserProc = null;
    try {
      this.server?.close();
    } catch {}
    this.server = null;
    if (this.userDataDir && fs.existsSync(this.userDataDir)) {
      try {
        fs.rmSync(this.userDataDir, { recursive: true, force: true });
      } catch {}
    }
    this.userDataDir = null;
  }
}

export const pdfRendererService = new PdfRendererService();
