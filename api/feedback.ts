import staffData from '../src/data/staff.json' with { type: 'json' };
import { checkBusinessHours, formatVNTimestamp } from '../src/lib/time.ts';
import { parseUserAgent } from '../src/lib/device.ts';
import { validateFeedbackInput, normalizeRatingLabel } from '../src/lib/validators.ts';

const DEFAULT_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyo5wDGNdUi8D1JzJeh7hi1TTkSX1pXitAS5CxkaGEecbJxlnwsxyNY4K-rU7USeNwH/exec';

export default async function handler(req: any, res: any) {
  // CORS configuration
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const { staffId, rating, comment, bypassBusinessHours } = body;

    const staff = staffData.find((s: any) => s.id === Number(staffId));
    if (!staff) {
      return res.status(400).json({
        success: false,
        message: 'Cán bộ được chọn không tồn tại trên hệ thống.',
      });
    }

    const businessState = checkBusinessHours();
    if (!businessState.isBusinessHours && !bypassBusinessHours) {
      return res.status(403).json({
        success: false,
        message:
          'Hiện không nằm trong thời gian tiếp nhận khảo sát. Kính mời Quý công dân thực hiện đánh giá vào giờ hành chính (07:00–12:00 và 13:30–17:00). Xin trân trọng cảm ơn!',
      });
    }

    const valResult = validateFeedbackInput(rating, comment);
    if (!valResult.isValid) {
      return res.status(400).json({
        success: false,
        message: valResult.errorMessage || 'Dữ liệu không hợp lệ.',
      });
    }

    const forwarded = req.headers['x-forwarded-for'];
    const ipAddress = forwarded ? (typeof forwarded === 'string' ? forwarded.split(',')[0].trim() : forwarded[0]) : '127.0.0.1';
    const userAgentString = req.headers['user-agent'] || '';
    const { browser, device } = parseUserAgent(userAgentString);
    const formattedTime = formatVNTimestamp();
    const ratingLabel = normalizeRatingLabel(rating);

    const scriptUrl = process.env.GOOGLE_APPS_SCRIPT_URL || process.env.VITE_GOOGLE_APPS_SCRIPT_URL || DEFAULT_SCRIPT_URL;

    const recordPayload = {
      timestamp: formattedTime,
      staffName: staff.name,
      staffPosition: staff.position,
      rating: ratingLabel,
      comment: comment ? String(comment).trim() : 'Không có',
      ipAddress,
      userAgent: userAgentString,
      device,
      browser,
    };

    if (scriptUrl) {
      try {
        await fetch(scriptUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify(recordPayload),
        });
      } catch (e) {
        console.warn('[Vercel Serverless] Google Sheets post warning:', e);
      }
    }

    return res.status(200).json({
      success: true,
      message: 'Gửi đánh giá thành công. Xin chân thành cảm ơn Quý công dân!',
    });
  } catch (err: any) {
    console.error('[Vercel Serverless] Error handling feedback:', err);
    return res.status(500).json({
      success: false,
      message: 'Có lỗi xảy ra khi xử lý đánh giá.',
    });
  }
}
