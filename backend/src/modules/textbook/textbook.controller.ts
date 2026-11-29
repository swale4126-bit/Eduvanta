import { Request, Response, NextFunction } from 'express';
import fs from 'fs';
import { textbookService } from './textbook.service.js';
import { StreamType } from '@prisma/client';

export class TextbookController {
  async listTextbooks(req: Request, res: Response, next: NextFunction) {
    try {
      const gradeLevel = req.query.gradeLevel ? parseInt(req.query.gradeLevel as string, 10) : undefined;
      const stream = req.query.stream ? (req.query.stream as StreamType) : undefined;

      const textbooks = await textbookService.listTextbooks(gradeLevel, stream);
      res.json({
        status: 'success',
        data: textbooks
      });
    } catch (error) {
      next(error);
    }
  }

  async getTextbookBySubject(req: Request, res: Response, next: NextFunction) {
    try {
      const subjectId = String(req.params.subjectId);
      const userId = (req as any).user?.id;

      const textbook = await textbookService.getTextbookBySubject(subjectId, userId);
      res.json({
        status: 'success',
        data: textbook
      });
    } catch (error) {
      next(error);
    }
  }

  async getTextbookById(req: Request, res: Response, next: NextFunction) {
    try {
      const textbookId = String(req.params.textbookId);
      const userId = (req as any).user?.id;

      const textbook = await textbookService.getTextbookById(textbookId, userId);
      res.json({
        status: 'success',
        data: textbook
      });
    } catch (error) {
      next(error);
    }
  }

  async streamPdf(req: Request, res: Response, next: NextFunction) {
    try {
      const id = String(req.params.id);
      const fullPath = await textbookService.getPdfPath(id);
      const stat = fs.statSync(fullPath);
      const fileSize = stat.size;
      const range = req.headers.range;

      if (range) {
        // Range: bytes=start-end
        const parts = range.replace(/bytes=/, '').split('-');
        const start = parseInt(parts[0], 10);
        const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;

        if (start >= fileSize) {
          res.status(416).send('Requested range not satisfiable\n' + start + ' >= ' + fileSize);
          return;
        }

        const chunksize = (end - start) + 1;
        const file = fs.createReadStream(fullPath, { start, end });
        const head = {
          'Content-Range': `bytes ${start}-${end}/${fileSize}`,
          'Accept-Ranges': 'bytes',
          'Content-Length': chunksize,
          'Content-Type': 'application/pdf',
          'Content-Disposition': 'inline; filename="textbook.pdf"',
          'Cache-Control': 'public, max-age=86400',
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Expose-Headers': 'Accept-Ranges, Content-Range, Content-Length',
        };

        res.writeHead(206, head);
        res.on('close', () => file.destroy());
        file.on('error', () => {
          if (!res.writableEnded) res.end();
        });
        file.pipe(res);
      } else {
        const head = {
          'Content-Length': fileSize,
          'Content-Type': 'application/pdf',
          'Content-Disposition': 'inline; filename="textbook.pdf"',
          'Accept-Ranges': 'bytes',
          'Cache-Control': 'public, max-age=86400',
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Expose-Headers': 'Accept-Ranges, Content-Range, Content-Length',
        };
        res.writeHead(200, head);
        const file = fs.createReadStream(fullPath);
        res.on('close', () => file.destroy());
        file.on('error', () => {
          if (!res.writableEnded) res.end();
        });
        file.pipe(res);
      }
    } catch (error) {
      next(error);
    }
  }

  async renderViewer(req: Request, res: Response, next: NextFunction) {
    try {
      const id = String(req.params.id);
      const page = parseInt((req.query.page as string) || '1', 10);
      const theme = (req.query.theme as string) || 'original';
      const zoom = parseFloat((req.query.zoom as string) || '1.0');
      const mode = req.query.mode === 'single' ? 'single' : 'scroll';
      const viewerMeta = await textbookService.getViewerMetadata(id);
      const parsedOffset = req.query.offset ? parseInt(String(req.query.offset), 10) : NaN;
      const frontMatterOffset = Number.isFinite(parsedOffset)
        ? Math.max(0, parsedOffset)
        : viewerMeta.frontMatterPages;
      const isLargePdf = viewerMeta.fileSizeBytes > 25 * 1024 * 1024;

      const initialLoadingLabel =
        frontMatterOffset > 0 && page <= frontMatterOffset
          ? 'Loading…'
          : `Loading Page ${Math.max(1, page - frontMatterOffset)}…`;

      const THEMES: Record<string, { bg: string; filter: string }> = {
        original: { bg: '#F1F5F9', filter: 'none' },
        light: { bg: '#F8FAFC', filter: 'brightness(0.98)' },
        sepia: { bg: '#FBF0D9', filter: 'sepia(0.55) contrast(0.92) brightness(0.96)' },
        dark: { bg: '#0F172A', filter: 'invert(0.92) hue-rotate(180deg) brightness(0.95)' },
      };

      const selectedTheme = THEMES[theme] || THEMES.original;

      const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=3.0, user-scalable=no, viewport-fit=cover">
  <title>Eduvanta Textbook Reader</title>
  <style>
    * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
    html, body {
      margin: 0; padding: 0; width: 100%; height: 100%;
      overflow: hidden; background-color: ${selectedTheme.bg};
      user-select: none; -webkit-user-select: none;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    }
    #viewport {
      position: relative; width: 100%; height: 100%;
      overflow: auto; -webkit-overflow-scrolling: touch;
      touch-action: pan-x pan-y pinch-zoom;
      padding: 8px 6px 24px 6px;
    }
    #pages-container {
      display: flex; flex-direction: column; align-items: center;
      gap: 12px; min-height: 100%;
      filter: ${selectedTheme.filter};
      transition: filter 0.2s ease;
    }
    .page-slot {
      position: relative; background-color: #FFFFFF;
      box-shadow: 0 3px 14px rgba(0,0,0,0.16);
      border: 1px solid rgba(15, 23, 42, 0.08);
      border-radius: 4px; overflow: hidden;
      flex-shrink: 0; display: flex;
      align-items: center; justify-content: center;
    }
    .page-slot canvas { position: relative; z-index: 2; display: block; }
    .slot-snapshot {
      position: absolute; inset: 0;
      width: 100%; height: 100%;
      object-fit: contain; z-index: 1;
      display: none; pointer-events: none;
    }
    .page-slot.has-snapshot .slot-snapshot { display: block; }
    .slot-placeholder {
      position: absolute; inset: 0;
      display: flex; flex-direction: column;
      align-items: center; justify-content: center;
      gap: 8px; background: #F8FAFC; color: #64748B;
      font-size: 13px; font-weight: 600; pointer-events: none;
    }
    .page-slot.rendered .slot-placeholder,
    .page-slot.has-snapshot .slot-placeholder { display: none; }
    .slot-mini-spinner {
      width: 22px; height: 22px;
      border: 2.5px solid #CBD5E1; border-top-color: #2563EB;
      border-radius: 50%; animation: spin 0.8s linear infinite;
    }
    .page-badge {
      position: absolute; bottom: 6px; right: 8px; z-index: 3;
      background: rgba(15, 23, 42, 0.55); color: #FFFFFF;
      font-size: 10px; font-weight: 700; padding: 2px 7px;
      border-radius: 999px; pointer-events: none; opacity: 0.78;
    }
    body.mode-single #viewport {
      padding: 8px; display: block; text-align: center;
    }
    body.mode-single #pages-container {
      display: block; text-align: center; min-height: auto;
    }
    body.mode-single .page-slot {
      display: none; margin: 2px auto 16px auto;
    }
    body.mode-single .page-slot.active-single {
      display: flex;
    }
    #spinner-overlay {
      position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
      background: rgba(15, 23, 42, 0.92); color: #FFFFFF;
      padding: 16px 24px; border-radius: 12px; text-align: center;
      font-size: 13px; font-weight: 600; z-index: 100;
      box-shadow: 0 4px 20px rgba(0,0,0,0.3); max-width: 85%;
    }
    .spinner {
      width: 28px; height: 28px; border: 3px solid rgba(255,255,255,0.25);
      border-top-color: #38BDF8; border-radius: 50%;
      margin: 0 auto 10px auto; animation: spin 0.8s linear infinite;
    }
    @keyframes spin { to { transform: rotate(360deg); } }
  </style>
  <script src="/api/v1/static/pdfjs/pdf.min.js"></script>
</head>
<body class="mode-${mode}">
  <div id="spinner-overlay">
    <div class="spinner"></div>
    <div id="spinner-text">${initialLoadingLabel}</div>
  </div>
  <div id="viewport">
    <div id="pages-container"></div>
  </div>

  <script>
    var pdfDoc = null;
    var currentPageNum = ${page};
    var currentZoom = ${zoom};
    var readingMode = '${mode}';
    var frontMatterOffset = ${frontMatterOffset};
    var isLargePdf = ${isLargePdf ? 'true' : 'false'};
    var slotMeta = {};
    var renderedPages = {};
    var snapshottedPages = {};
    var renderEpoch = 0;
    var queuedSet = {};
    var isRenderLoopRunning = false;
    var activeObserver = null;
    var firstPageShown = false;
    var programmaticScrollUntil = 0;
    var scrollSyncTimer = null;
    var preloadTimer = null;
    var innerAspectCorrected = false;
    var pendingPasswordCallback = null;
    var MAX_CACHED_DISTANCE = 8;
    var MAX_SNAPSHOTS = 180;

    function formatViewerBadge(pdfNum) {
      if (frontMatterOffset > 0 && pdfNum <= frontMatterOffset) {
        return '';
      }
      return String(pdfNum - frontMatterOffset);
    }

    function formatLoadingText(pdfNum) {
      if (frontMatterOffset > 0 && pdfNum <= frontMatterOffset) {
        return 'Loading…';
      }
      return 'Loading Page ' + (pdfNum - frontMatterOffset) + '…';
    }

    function postToRn(payload) {
      if (window.ReactNativeWebView) {
        window.ReactNativeWebView.postMessage(JSON.stringify(payload));
      }
    }

    function showOverlaySpinner(text) {
      var ov = document.getElementById('spinner-overlay');
      if (!ov) return;
      ov.style.width = '';
      ov.innerHTML = '<div class="spinner"></div><div id="spinner-text">' + text + '</div>';
      ov.style.display = 'block';
    }

    function hideOverlaySpinner() {
      var ov = document.getElementById('spinner-overlay');
      if (ov) ov.style.display = 'none';
    }

    function showError(msg) {
      var ov = document.getElementById('spinner-overlay');
      if (ov) {
        ov.style.width = '';
        ov.innerHTML = '<div style="font-size:24px;margin-bottom:8px;">⚠️</div><div style="font-size:14px;font-weight:700;margin-bottom:4px;">Cannot Load Page</div><div style="font-size:12px;opacity:0.85;">' + msg + '</div>';
        ov.style.display = 'block';
      }
    }

    function showPasswordPrompt(message) {
      var ov = document.getElementById('spinner-overlay');
      if (!ov) return;
      ov.style.display = 'block';
      ov.style.width = '88%';
      ov.style.maxWidth = '340px';
      ov.innerHTML =
        '<div style="font-size:28px;margin-bottom:8px;">🔒</div>' +
        '<div style="font-size:15px;font-weight:700;margin-bottom:6px;">Password-Protected PDF</div>' +
        '<div style="font-size:12px;line-height:1.45;opacity:0.9;margin-bottom:12px;">' + message + '</div>' +
        '<input id="pdf-pwd-input" type="password" placeholder="Enter PDF password..." ' +
        'style="width:100%;padding:10px 12px;border-radius:8px;border:1px solid rgba(255,255,255,0.25);' +
        'background:rgba(255,255,255,0.12);color:#FFFFFF;font-size:14px;margin-bottom:10px;outline:none;" />' +
        '<button onclick="window.submitPdfPassword()" ' +
        'style="width:100%;padding:10px;border-radius:8px;border:none;background:#2563EB;color:#FFFFFF;' +
        'font-size:14px;font-weight:700;cursor:pointer;">Unlock Textbook</button>' +
        '<div style="font-size:11px;opacity:0.7;margin-top:10px;line-height:1.4;">' +
        'This PDF file is encrypted by its source. Replace it with an unencrypted PDF to open directly without a password.' +
        '</div>';
    }

    window.submitPdfPassword = function() {
      var inp = document.getElementById('pdf-pwd-input');
      var pwd = inp ? inp.value : '';
      if (pendingPasswordCallback) {
        var cb = pendingPasswordCallback;
        pendingPasswordCallback = null;
        showOverlaySpinner('Loading Textbook…');
        cb(pwd);
      }
    };

    function getContainerWidth() {
      var vpEl = document.getElementById('viewport');
      return Math.max(240, ((vpEl && vpEl.clientWidth) || window.innerWidth || 360) - 16);
    }

    function computeBaseSize(pageObj) {
      var uv = pageObj.getViewport({ scale: 1.0 });
      var cw = getContainerWidth();
      var fit = cw / uv.width;
      return {
        width: Math.floor(uv.width * fit),
        height: Math.floor(uv.height * fit),
        isLandscape: uv.width > uv.height
      };
    }

    function applySlotSize(num) {
      var slot = document.getElementById('page-slot-' + num);
      var meta = slotMeta[num];
      if (!slot || !meta) return;
      slot.style.width = Math.floor(meta.width * currentZoom) + 'px';
      slot.style.height = Math.floor(meta.height * currentZoom) + 'px';
    }

    function captureSlotSnapshot(slot, pageNum, canvas) {
      if (!slot || !canvas || canvas.width === 0 || canvas.height === 0) return;
      if (snapshottedPages[pageNum] === currentZoom) return;
      var img = slot.querySelector('.slot-snapshot');
      if (!img) return;
      try {
        var dataUrl = canvas.toDataURL('image/webp', 0.78);
        if (!dataUrl || dataUrl.indexOf('data:image/webp') !== 0) {
          dataUrl = canvas.toDataURL('image/jpeg', 0.78);
        }
        img.src = dataUrl;
        slot.classList.add('has-snapshot');
        snapshottedPages[pageNum] = currentZoom;
      } catch (e) {
        console.warn('Snapshot capture skipped on page ' + pageNum + ':', e);
      }
    }

    function evictExcessSnapshots(centerPage) {
      var snapKeys = Object.keys(snapshottedPages);
      while (snapKeys.length > MAX_SNAPSHOTS) {
        var farthestKey = null;
        var farthestDist = -1;
        for (var i = 0; i < snapKeys.length; i++) {
          var k = parseInt(snapKeys[i], 10);
          var d = Math.abs(k - centerPage);
          if (d > farthestDist) {
            farthestDist = d;
            farthestKey = k;
          }
        }
        if (farthestKey === null) break;
        var fSlot = document.getElementById('page-slot-' + farthestKey);
        if (fSlot) {
          var fImg = fSlot.querySelector('.slot-snapshot');
          if (fImg) fImg.removeAttribute('src');
          fSlot.classList.remove('has-snapshot');
        }
        delete snapshottedPages[farthestKey];
        snapKeys = Object.keys(snapshottedPages);
      }
    }

    function pruneDistantCanvases(centerPage) {
      var keys = Object.keys(renderedPages);
      for (var i = 0; i < keys.length; i++) {
        var p = parseInt(keys[i], 10);
        if (Math.abs(p - centerPage) > MAX_CACHED_DISTANCE) {
          var slot = document.getElementById('page-slot-' + p);
          if (slot) {
            var c = slot.querySelector('canvas');
            if (c) {
              captureSlotSnapshot(slot, p, c);
              c.width = 0;
              c.height = 0;
              c.style.width = '';
              c.style.height = '';
            }
            slot.classList.remove('rendered');
          }
          delete renderedPages[p];
        }
      }
      evictExcessSnapshots(centerPage);
    }

    function scheduleBackgroundPreload(centerPage) {
      if (!pdfDoc) return;
      var toPreload = [];
      if (!isLargePdf) {
        for (var p = 1; p <= pdfDoc.numPages; p++) {
          if (renderedPages[p] !== currentZoom && snapshottedPages[p] !== currentZoom) {
            toPreload.push(p);
          }
        }
      } else {
        var start = Math.max(1, centerPage - 3);
        var end = Math.min(pdfDoc.numPages, centerPage + 20);
        for (var lp = start; lp <= end; lp++) {
          if (renderedPages[lp] !== currentZoom && snapshottedPages[lp] !== currentZoom) {
            toPreload.push(lp);
          }
        }
      }
      if (toPreload.length > 0) {
        enqueuePages(toPreload);
      }
    }

    function enqueuePages(pageNums) {
      if (!pdfDoc) return;
      for (var i = 0; i < pageNums.length; i++) {
        var p = pageNums[i];
        if (p >= 1 && p <= pdfDoc.numPages && renderedPages[p] !== currentZoom) {
          queuedSet[p] = true;
        }
      }
      if (!isRenderLoopRunning) {
        processRenderQueue();
      }
    }

    function pickNextPageFromQueue() {
      var keys = Object.keys(queuedSet);
      var maxDist = isLargePdf ? 22 : (pdfDoc ? pdfDoc.numPages : 25);
      var bestPage = null;
      var bestScore = 9999999;
      for (var i = 0; i < keys.length; i++) {
        var p = parseInt(keys[i], 10);
        if (!queuedSet[p]) continue;
        if (renderedPages[p] === currentZoom) {
          delete queuedSet[p];
          continue;
        }
        var dist = Math.abs(p - currentPageNum);
        var hasSnap = snapshottedPages[p] === currentZoom;
        if ((hasSnap && dist > MAX_CACHED_DISTANCE) || (dist > maxDist && p !== currentPageNum)) {
          delete queuedSet[p];
          continue;
        }
        var score = (hasSnap ? 1000 : 0) + dist;
        if (score < bestScore) {
          bestScore = score;
          bestPage = p;
        }
      }
      if (bestPage !== null) {
        delete queuedSet[bestPage];
      }
      return bestPage;
    }

    function processRenderQueue() {
      if (!pdfDoc) {
        isRenderLoopRunning = false;
        return;
      }
      var nextPage = pickNextPageFromQueue();
      if (nextPage === null) {
        isRenderLoopRunning = false;
        return;
      }
      isRenderLoopRunning = true;
      var myEpoch = renderEpoch;
      var distFromCur = Math.abs(nextPage - currentPageNum);
      var nextStep = function() {
        if (distFromCur > 2) {
          setTimeout(processRenderQueue, 18);
        } else {
          processRenderQueue();
        }
      };
      renderSlot(nextPage, myEpoch).then(nextStep).catch(nextStep);
    }

    function renderSlot(num, epoch) {
      if (!pdfDoc || epoch !== renderEpoch) return Promise.resolve();
      var slot = document.getElementById('page-slot-' + num);
      if (!slot) return Promise.resolve();
      if (renderedPages[num] === currentZoom) return Promise.resolve();

      return pdfDoc.getPage(num).then(function(page) {
        if (epoch !== renderEpoch) return;

        var base = computeBaseSize(page);
        var vpEl = document.getElementById('viewport');

        // Refine inner page aspect once we render page 2 (helpful when page 1 is a wide spread cover)
        if (!innerAspectCorrected && num === 2 && pdfDoc.numPages > 2) {
          innerAspectCorrected = true;
          for (var j = 2; j <= pdfDoc.numPages; j++) {
            if (!renderedPages[j]) {
              slotMeta[j] = { width: base.width, height: base.height };
              applySlotSize(j);
            }
          }
        }

        var oldHeight = slotMeta[num] ? Math.floor(slotMeta[num].height * currentZoom) : 0;
        slotMeta[num] = { width: base.width, height: base.height };
        applySlotSize(num);
        var newHeight = Math.floor(base.height * currentZoom);

        if (vpEl && readingMode === 'scroll' && oldHeight && Math.abs(newHeight - oldHeight) > 4) {
          if (slot.offsetTop + newHeight < vpEl.scrollTop) {
            vpEl.scrollTop += (newHeight - oldHeight);
          }
        }

        var uv = page.getViewport({ scale: 1.0 });
        var fitScale = getContainerWidth() / uv.width;
        var viewport = page.getViewport({ scale: fitScale * currentZoom });

        var canvas = slot.querySelector('canvas');
        var ctx = canvas.getContext('2d');
        var dpr = Math.min(window.devicePixelRatio || 1, 1.25);

        canvas.width = Math.floor(viewport.width * dpr);
        canvas.height = Math.floor(viewport.height * dpr);
        canvas.style.width = Math.floor(viewport.width) + 'px';
        canvas.style.height = Math.floor(viewport.height) + 'px';
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        return page.render({ canvasContext: ctx, viewport: viewport }).promise.then(function() {
          if (epoch !== renderEpoch) return;
          renderedPages[num] = currentZoom;
          slot.classList.add('rendered');

          var shouldTriggerPreload = false;
          if (!firstPageShown && num === currentPageNum) {
            firstPageShown = true;
            shouldTriggerPreload = true;
            hideOverlaySpinner();
            postToRn({ type: 'PAGE_RENDERED', page: num, totalPages: pdfDoc.numPages });
          } else if (num === currentPageNum) {
            hideOverlaySpinner();
            postToRn({ type: 'PAGE_RENDERED', page: num, totalPages: pdfDoc.numPages });
          }

          pruneDistantCanvases(currentPageNum);
          if (shouldTriggerPreload) {
            scheduleBackgroundPreload(currentPageNum);
          }
        });
      }).catch(function(err) {
        console.warn('Page render error on page ' + num + ':', err);
        if (num === currentPageNum) hideOverlaySpinner();
      });
    }

    function setupIntersectionObserver() {
      if (activeObserver) {
        activeObserver.disconnect();
        activeObserver = null;
      }
      if (readingMode !== 'scroll' || typeof IntersectionObserver === 'undefined') return;
      var vpEl = document.getElementById('viewport');
      activeObserver = new IntersectionObserver(function(entries) {
        var toQueue = [];
        for (var i = 0; i < entries.length; i++) {
          if (entries[i].isIntersecting) {
            var p = parseInt(entries[i].target.getAttribute('data-page'), 10);
            if (p) toQueue.push(p);
          }
        }
        if (toQueue.length > 0) enqueuePages(toQueue);
      }, { root: vpEl, rootMargin: '650px 0px', threshold: 0.01 });

      var slots = document.querySelectorAll('.page-slot');
      for (var i = 0; i < slots.length; i++) {
        activeObserver.observe(slots[i]);
      }
    }

    function detectVisiblePage(total) {
      var vpEl = document.getElementById('viewport');
      if (!vpEl) return currentPageNum;
      var probeY = vpEl.scrollTop + Math.min(vpEl.clientHeight * 0.35, 220);
      var low = 1;
      var high = total;
      var best = 1;
      while (low <= high) {
        var mid = (low + high) >> 1;
        var el = document.getElementById('page-slot-' + mid);
        if (!el) break;
        var top = el.offsetTop;
        var bottom = top + el.offsetHeight;
        if (probeY >= top && probeY <= bottom + 12) {
          return mid;
        }
        if (probeY < top) {
          high = mid - 1;
        } else {
          best = mid;
          low = mid + 1;
        }
      }
      return best;
    }

    function syncVisiblePageFromScroll() {
      if (!pdfDoc || readingMode !== 'scroll') return;
      var detected = detectVisiblePage(pdfDoc.numPages);
      enqueuePages([detected, detected + 1, detected - 1, detected + 2]);
      if (detected !== currentPageNum) {
        currentPageNum = detected;
        postToRn({ type: 'PAGE_INFO', page: detected, totalPages: pdfDoc.numPages });
      }
      if (preloadTimer) clearTimeout(preloadTimer);
      preloadTimer = setTimeout(function() {
        scheduleBackgroundPreload(currentPageNum);
      }, 320);
    }

    function setupScrollListener() {
      var vpEl = document.getElementById('viewport');
      if (!vpEl) return;
      vpEl.addEventListener('scroll', function() {
        if (!pdfDoc || readingMode !== 'scroll') return;
        if (Date.now() < programmaticScrollUntil) return;
        if (scrollSyncTimer) clearTimeout(scrollSyncTimer);
        scrollSyncTimer = setTimeout(syncVisiblePageFromScroll, 85);
      }, { passive: true });
    }

    function buildPageSlots(totalPages, curPageSize, defaultInnerSize) {
      var container = document.getElementById('pages-container');
      container.innerHTML = '';
      var frag = document.createDocumentFragment();

      for (var i = 1; i <= totalPages; i++) {
        var sz = (i === currentPageNum) ? curPageSize : defaultInnerSize;
        slotMeta[i] = { width: sz.width, height: sz.height };

        var slot = document.createElement('div');
        slot.className = 'page-slot' + (i === currentPageNum ? ' active-single' : '');
        slot.id = 'page-slot-' + i;
        slot.setAttribute('data-page', String(i));
        slot.style.width = Math.floor(sz.width * currentZoom) + 'px';
        slot.style.height = Math.floor(sz.height * currentZoom) + 'px';

        var badgeText = formatViewerBadge(i);
        var badgeHtml = badgeText ? '<div class="page-badge">' + badgeText + '</div>' : '';

        slot.innerHTML =
          '<div class="slot-placeholder">' +
            '<div class="slot-mini-spinner"></div>' +
            '<div>' + formatLoadingText(i) + '</div>' +
          '</div>' +
          '<img class="slot-snapshot" decoding="async" alt="" />' +
          '<canvas></canvas>' +
          badgeHtml;

        frag.appendChild(slot);
      }

      container.appendChild(frag);
      setupIntersectionObserver();
      setupScrollListener();

      if (readingMode === 'scroll' && currentPageNum > 1) {
        var target = document.getElementById('page-slot-' + currentPageNum);
        var vpEl = document.getElementById('viewport');
        if (target && vpEl) {
          programmaticScrollUntil = Date.now() + 300;
          vpEl.scrollTop = Math.max(0, target.offsetTop - 8);
        }
      }
    }

    function attachTaskHandlers(task, pdfUrl, allowDirectFallback) {
      task.onPassword = function(updatePassword, reason) {
        pendingPasswordCallback = updatePassword;
        var msg = (reason === 2)
          ? 'Incorrect password. Please try again.'
          : 'This textbook PDF is encrypted by its source and requires a document password.';
        showPasswordPrompt(msg);
      };

      task.promise.then(function(doc) {
        pdfDoc = doc;
        currentPageNum = Math.max(1, Math.min(currentPageNum, doc.numPages));
        postToRn({ type: 'DOC_LOADED', totalPages: doc.numPages });

        doc.getPage(currentPageNum).then(function(firstPage) {
          var firstSize = computeBaseSize(firstPage);
          var cw = getContainerWidth();
          var defaultInnerSize = firstSize.isLandscape
            ? { width: cw, height: Math.floor(cw * 1.414) }
            : { width: firstSize.width, height: firstSize.height };

          buildPageSlots(doc.numPages, firstSize, defaultInnerSize);
          var initialQueue = [currentPageNum];
          if (readingMode === 'scroll') {
            if (currentPageNum < doc.numPages) initialQueue.push(currentPageNum + 1);
            if (currentPageNum > 1) initialQueue.push(currentPageNum - 1);
          }
          enqueuePages(initialQueue);
        }).catch(function(err) {
          showError((err && err.message) ? err.message : 'Unable to open page ' + currentPageNum);
        });
      }).catch(function(err) {
        if (err && err.name === 'PasswordException') {
          showPasswordPrompt('This textbook PDF is encrypted by its source and requires a document password.');
          return;
        }
        if (allowDirectFallback) {
          console.warn('Range fetch failed, retrying direct:', err);
          var directTask = pdfjsLib.getDocument({
            url: pdfUrl,
            disableAutoFetch: true,
            disableRange: true,
            disableStream: false
          });
          attachTaskHandlers(directTask, pdfUrl, false);
        } else {
          showError((err && err.message) ? err.message : 'Error loading textbook PDF');
        }
      });
    }

    function startLoadingPdf() {
      if (typeof pdfjsLib === 'undefined') {
        showError('PDF engine library not loaded');
        return;
      }

      try {
        pdfjsLib.GlobalWorkerOptions.workerSrc = '/api/v1/static/pdfjs/pdf.worker.min.js';
      } catch (e) {
        console.warn('Worker configuration error:', e);
      }

      var pdfUrl = '/api/v1/textbooks/${id}/file.pdf';
      var loadingTask = pdfjsLib.getDocument({
        url: pdfUrl,
        rangeChunkSize: 524288,
        disableAutoFetch: true,
        disableStream: true,
        disableRange: false
      });

      attachTaskHandlers(loadingTask, pdfUrl, true);
    }

    window.jumpToPage = function(p) {
      if (!pdfDoc) return;
      p = Math.max(1, Math.min(p, pdfDoc.numPages));
      currentPageNum = p;

      var prevActive = document.querySelector('.page-slot.active-single');
      if (prevActive) prevActive.classList.remove('active-single');
      var slot = document.getElementById('page-slot-' + p);
      if (slot) slot.classList.add('active-single');

      var isAlreadyVisible = renderedPages[p] === currentZoom || snapshottedPages[p] === currentZoom;
      var vpEl = document.getElementById('viewport');
      if (readingMode === 'scroll') {
        if (slot && vpEl) {
          programmaticScrollUntil = Date.now() + 350;
          vpEl.scrollTop = Math.max(0, slot.offsetTop - 8);
        }
        if (isAlreadyVisible) {
          hideOverlaySpinner();
          postToRn({ type: 'PAGE_RENDERED', page: p, totalPages: pdfDoc.numPages });
        } else {
          showOverlaySpinner(formatLoadingText(p));
        }
        enqueuePages([p, p + 1, p - 1]);
      } else {
        if (vpEl) { vpEl.scrollTop = 0; vpEl.scrollLeft = 0; }
        if (isAlreadyVisible) {
          hideOverlaySpinner();
          postToRn({ type: 'PAGE_RENDERED', page: p, totalPages: pdfDoc.numPages });
        } else {
          showOverlaySpinner(formatLoadingText(p));
        }
        enqueuePages([p]);
      }
      scheduleBackgroundPreload(p);
    };

    window.setZoom = function(z) {
      currentZoom = z;
      renderEpoch++;
      renderedPages = {};
      snapshottedPages = {};
      queuedSet = {};
      if (!pdfDoc) return;

      for (var i = 1; i <= pdfDoc.numPages; i++) {
        var s = document.getElementById('page-slot-' + i);
        if (s) {
          s.classList.remove('rendered');
          s.classList.remove('has-snapshot');
          var sImg = s.querySelector('.slot-snapshot');
          if (sImg) sImg.removeAttribute('src');
        }
        applySlotSize(i);
      }

      if (readingMode === 'scroll') {
        var target = document.getElementById('page-slot-' + currentPageNum);
        var vpEl = document.getElementById('viewport');
        if (target && vpEl) {
          programmaticScrollUntil = Date.now() + 300;
          vpEl.scrollTop = Math.max(0, target.offsetTop - 8);
        }
        enqueuePages([currentPageNum, currentPageNum + 1, currentPageNum - 1]);
      } else {
        enqueuePages([currentPageNum]);
      }
      scheduleBackgroundPreload(currentPageNum);
    };

    window.setReadingMode = function(m) {
      readingMode = (m === 'single') ? 'single' : 'scroll';
      document.body.className = (readingMode === 'single') ? 'mode-single' : 'mode-scroll';
      setupIntersectionObserver();
      if (pdfDoc) {
        window.jumpToPage(currentPageNum);
      }
    };

    window.setThemeFilter = function(filterStyle, bgStyle) {
      document.body.style.backgroundColor = bgStyle;
      var pc = document.getElementById('pages-container');
      if (pc) pc.style.filter = filterStyle;
    };

    window.nextPage = function() {
      if (pdfDoc && currentPageNum < pdfDoc.numPages) {
        window.jumpToPage(currentPageNum + 1);
      }
    };

    window.prevPage = function() {
      if (currentPageNum > 1) {
        window.jumpToPage(currentPageNum - 1);
      }
    };

    var touchStartX = 0;
    var touchStartY = 0;
    var touchStartTime = 0;

    document.addEventListener('touchstart', function(e) {
      if (e.touches.length === 1) {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
        touchStartTime = Date.now();
      }
    }, { passive: true });

    document.addEventListener('touchend', function(e) {
      if (e.changedTouches.length === 1) {
        var dx = e.changedTouches[0].clientX - touchStartX;
        var dy = e.changedTouches[0].clientY - touchStartY;
        var dt = Date.now() - touchStartTime;

        if (readingMode === 'single' && currentZoom <= 1.05 && Math.abs(dx) > 60 && Math.abs(dy) < 60 && dt < 400) {
          if (dx < 0) {
            window.nextPage();
          } else {
            window.prevPage();
          }
          return;
        }

        if (Math.abs(dx) < 15 && Math.abs(dy) < 15 && dt < 300) {
          if (readingMode === 'single') {
            var w = window.innerWidth;
            var x = e.changedTouches[0].clientX;
            if (x < w * 0.22) {
              window.prevPage();
            } else if (x > w * 0.78) {
              window.nextPage();
            } else {
              postToRn({ type: 'TOGGLE_CONTROLS' });
            }
          } else {
            postToRn({ type: 'TOGGLE_CONTROLS' });
          }
        }
      }
    }, { passive: true });

    // Initialize
    if (typeof pdfjsLib === 'undefined') {
      var s = document.createElement('script');
      s.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
      s.onload = startLoadingPdf;
      s.onerror = function() { showError('Could not load PDF renderer'); };
      document.head.appendChild(s);
    } else {
      startLoadingPdf();
    }
  </script>
</body>
</html>`;

      res.setHeader('Content-Type', 'text/html');
      res.send(html);
    } catch (error) {
      next(error);
    }
  }

  async saveProgress(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        res.status(401).json({ status: 'error', message: 'Authentication required' });
        return;
      }

      const textbookId = String(req.params.textbookId);
      const { lastReadPage, preferredTheme, zoomLevel } = req.body;

      const progress = await textbookService.saveProgress(userId, textbookId, {
        lastReadPage: parseInt(lastReadPage, 10),
        preferredTheme,
        zoomLevel: zoomLevel ? parseFloat(zoomLevel) : undefined
      });

      res.json({
        status: 'success',
        data: progress
      });
    } catch (error) {
      next(error);
    }
  }

  async getBookmarks(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        res.status(401).json({ status: 'error', message: 'Authentication required' });
        return;
      }
      const textbookId = String(req.params.textbookId);
      const bookmarks = await textbookService.getBookmarks(userId, textbookId);
      res.json({ status: 'success', data: bookmarks });
    } catch (error) {
      next(error);
    }
  }

  async addBookmark(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        res.status(401).json({ status: 'error', message: 'Authentication required' });
        return;
      }
      const textbookId = String(req.params.textbookId);
      const { pageNumber, title } = req.body;

      const bookmark = await textbookService.addBookmark(
        userId,
        textbookId,
        parseInt(pageNumber, 10),
        title
      );
      res.status(201).json({ status: 'success', data: bookmark });
    } catch (error) {
      next(error);
    }
  }

  async deleteBookmark(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        res.status(401).json({ status: 'error', message: 'Authentication required' });
        return;
      }
      const bookmarkId = String(req.params.bookmarkId);
      await textbookService.deleteBookmark(userId, bookmarkId);
      res.json({ status: 'success', message: 'Bookmark deleted' });
    } catch (error) {
      next(error);
    }
  }

  async getHighlights(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        res.status(401).json({ status: 'error', message: 'Authentication required' });
        return;
      }
      const textbookId = String(req.params.textbookId);
      const highlights = await textbookService.getHighlights(userId, textbookId);
      res.json({ status: 'success', data: highlights });
    } catch (error) {
      next(error);
    }
  }

  async addHighlight(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        res.status(401).json({ status: 'error', message: 'Authentication required' });
        return;
      }
      const textbookId = String(req.params.textbookId);
      const { pageNumber, colorHex, selectedText, noteText } = req.body;

      const highlight = await textbookService.addHighlight(userId, textbookId, {
        pageNumber: parseInt(pageNumber, 10),
        colorHex,
        selectedText,
        noteText
      });
      res.status(201).json({ status: 'success', data: highlight });
    } catch (error) {
      next(error);
    }
  }

  async deleteHighlight(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        res.status(401).json({ status: 'error', message: 'Authentication required' });
        return;
      }
      const highlightId = String(req.params.highlightId);
      await textbookService.deleteHighlight(userId, highlightId);
      res.json({ status: 'success', message: 'Highlight deleted' });
    } catch (error) {
      next(error);
    }
  }
}

export const textbookController = new TextbookController();
