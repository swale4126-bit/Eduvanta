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
          'Access-Control-Allow-Origin': '*',
        };

        res.writeHead(206, head);
        file.pipe(res);
      } else {
        const head = {
          'Content-Length': fileSize,
          'Content-Type': 'application/pdf',
          'Content-Disposition': 'inline; filename="textbook.pdf"',
          'Accept-Ranges': 'bytes',
          'Access-Control-Allow-Origin': '*',
        };
        res.writeHead(200, head);
        fs.createReadStream(fullPath).pipe(res);
      }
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
