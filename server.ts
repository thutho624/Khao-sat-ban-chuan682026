import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { checkBusinessHours, formatVNTimestamp } from '@/src/lib/time.ts';
import { parseUserAgent } from '@/src/lib/device.ts';
import { validateFeedbackInput, normalizeRatingLabel } from '@/src/lib/validators.ts';
import { sendToGoogleSheets } from '@/src/lib/googleSheets.ts';
import { FeedbackRecord } from '@/src/types/feedback.ts';

// Load staff data
const staffFilePath = path.join(process.cwd(), 'src', 'data', 'staff.json');
const staffData = JSON.parse(fs.readFileSync(staffFilePath, 'utf-8'));

// In-memory feedback store for server history & fallback review
const feedbackHistoryStore: FeedbackRecord[] = [];

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Helper to extract clean IP address
  const getClientIp = (req: express.Request): string => {
    const forwarded = req.headers['x-forwarded-for'];
    if (forwarded) {
      const ips = typeof forwarded === 'string' ? forwarded.split(',') : forwarded;
      return ips[0].trim();
    }
    return req.ip || req.socket.remoteAddress || '127.0.0.1';
  };

  // API Health check
  app.get('/api/health', (req, res) => {
    const businessHoursState = checkBusinessHours();
    res.json({
      status: 'ok',
      time: formatVNTimestamp(),
      businessHours: businessHoursState,
    });
  });

  // API GET Feedback history (for Admin log viewing)
  app.get('/api/feedback/history', (req, res) => {
    res.json({
      success: true,
      data: feedbackHistoryStore,
    });
  });

  // API POST Feedback route handler
  app.post('/api/feedback', async (req, res) => {
    try {
      const { staffId, rating, comment, bypassBusinessHours } = req.body || {};

      // 1. Validate Staff Existence
      const staff = staffData.find((s: any) => s.id === Number(staffId));
      if (!staff) {
        return res.status(400).json({
          success: false,
          message: 'Cán bộ được chọn không tồn tại trên hệ thống.',
        });
      }

      // 2. Server-side Business Hours Check (Asia/Ho_Chi_Minh)
      const businessState = checkBusinessHours();
      if (!businessState.isBusinessHours && !bypassBusinessHours) {
        return res.status(403).json({
          success: false,
          message:
            'Hiện không nằm trong thời gian tiếp nhận khảo sát. Kính mời Quý công dân thực hiện đánh giá vào giờ hành chính (07:00–12:00 và 13:30–17:00). Xin trân trọng cảm ơn!',
        });
      }

      // 3. Validate Input fields & Comment length requirement (>=20 chars for unsatisfied)
      const valResult = validateFeedbackInput(rating, comment);
      if (!valResult.isValid) {
        return res.status(400).json({
          success: false,
          message: valResult.errorMessage || 'Dữ liệu không hợp lệ.',
        });
      }

      // 4. Extract Client Metadata: IP, User-Agent, Device, Browser
      const ipAddress = getClientIp(req);
      const userAgentString = (req.headers['user-agent'] as string) || '';
      const { browser, device } = parseUserAgent(userAgentString);
      const formattedTime = formatVNTimestamp();
      const ratingLabel = normalizeRatingLabel(rating);

      const record: FeedbackRecord = {
        id: `fb_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        staffId: staff.id,
        staffName: staff.name,
        staffPosition: staff.position,
        rating: rating,
        ratingLabel: ratingLabel,
        comment: comment ? String(comment).trim() : '',
        timestamp: new Date().toISOString(),
        formattedTime,
        ipAddress,
        userAgent: userAgentString,
        device,
        browser,
      };

      // 5. Save to In-Memory store
      feedbackHistoryStore.unshift(record);
      if (feedbackHistoryStore.length > 100) {
        feedbackHistoryStore.pop();
      }

      // 6. Forward to Google Apps Script Web App (Google Sheets)
      sendToGoogleSheets(record).catch((err) => {
        console.warn('Background Google Sheets save warning:', err);
      });

      // 7. Return success response
      return res.status(200).json({
        success: true,
        message: 'Gửi đánh giá thành công. Xin chân thành cảm ơn Quý công dân!',
        data: {
          id: record.id,
          ratingLabel: record.ratingLabel,
        },
      });
    } catch (err: any) {
      console.error('Error handling feedback submission:', err);
      return res.status(500).json({
        success: false,
        message: 'Không thể gửi đánh giá. Vui lòng thử lại sau.',
      });
    }
  });

  // Vite Middleware for Development / Static serving for Production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);

    // Fallback for HTML serving in middlewareMode
    app.use('*', async (req, res, next) => {
      const url = req.originalUrl;
      try {
        let template = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf-8');
        template = await vite.transformIndexHtml(url, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(template);
      } catch (e: any) {
        vite.ssrFixStacktrace(e);
        next(e);
      }
    });
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Server] Kien Thuy Survey System running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
