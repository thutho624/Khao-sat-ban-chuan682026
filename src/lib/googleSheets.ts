import { FeedbackRecord } from '../types/feedback';
import fs from 'fs';
import path from 'path';

const DEFAULT_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyo5wDGNdUi8D1JzJeh7hi1TTkSX1pXitAS5CxkaGEecbJxlnwsxyNY4K-rU7USeNwH/exec';

function getGoogleScriptUrl(): string {
  if (typeof process !== 'undefined' && process.env) {
    if (process.env.GOOGLE_APPS_SCRIPT_URL && process.env.GOOGLE_APPS_SCRIPT_URL.trim() !== '') {
      return process.env.GOOGLE_APPS_SCRIPT_URL.trim();
    }
    if (process.env.VITE_GOOGLE_APPS_SCRIPT_URL && process.env.VITE_GOOGLE_APPS_SCRIPT_URL.trim() !== '') {
      return process.env.VITE_GOOGLE_APPS_SCRIPT_URL.trim();
    }
  }

  try {
    const envFiles = ['.env', '.env.local', '.env.example'];
    for (const envFile of envFiles) {
      const filePath = path.join(process.cwd(), envFile);
      if (fs.existsSync(filePath)) {
        const content = fs.readFileSync(filePath, 'utf-8');
        const match = content.match(/(?:GOOGLE_APPS_SCRIPT_URL|VITE_GOOGLE_APPS_SCRIPT_URL)=["']?([^"'\r\n]+)["']?/);
        if (match && match[1] && match[1].trim() !== '') {
          return match[1].trim();
        }
      }
    }
  } catch (e) {
    // Ignore read errors
  }
  return DEFAULT_SCRIPT_URL;
}

export async function sendToGoogleSheets(record: FeedbackRecord): Promise<{ success: boolean; message?: string }> {
  const scriptUrl = getGoogleScriptUrl();

  if (!scriptUrl) {
    console.log('[GoogleSheets] GOOGLE_APPS_SCRIPT_URL environment variable is not configured. Saved locally.');
    return { success: true, message: 'Lưu dữ liệu nội bộ (Chưa cấu hình Google Apps Script URL)' };
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2500);

    const payload = {
      timestamp: record.formattedTime,
      staffName: record.staffName,
      staffPosition: record.staffPosition,
      rating: record.ratingLabel,
      comment: record.comment || 'Không có',
      ipAddress: record.ipAddress,
      userAgent: record.userAgent,
      device: record.device,
      browser: record.browser,
    };

    const response = await fetch(scriptUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (response.ok) {
      const data = await response.json().catch(() => ({ success: true }));
      return { success: data.success !== false };
    }

    return { success: true };
  } catch (error: any) {
    console.warn('[GoogleSheets] Could not reach Google Apps Script endpoint:', error.message);
    return { success: true, message: 'Đã ghi nhận đánh giá' };
  }
}

export const GOOGLE_APPS_SCRIPT_TEMPLATE = `
function doPost(e) {
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    
    if (sheet.getLastRow() === 0) {
      sheet.appendRow([
        "Thời gian",
        "Họ tên cán bộ",
        "Chức vụ",
        "Mức đánh giá",
        "Nội dung góp ý",
        "Địa chỉ IP",
        "User Agent",
        "Thiết bị",
        "Trình duyệt"
      ]);
      var headerRange = sheet.getRange(1, 1, 1, 9);
      headerRange.setFontWeight("bold");
      headerRange.setBackground("#1d4ed8");
      headerRange.setFontColor("#ffffff");
    }

    var data = JSON.parse(e.postData.contents);
    
    sheet.appendRow([
      data.timestamp || new Date().toLocaleString("vi-VN"),
      data.staffName || "",
      data.staffPosition || "",
      data.rating || "",
      data.comment || "",
      data.ipAddress || "",
      data.userAgent || "",
      data.device || "",
      data.browser || ""
    ]);

    return ContentService.createTextOutput(JSON.stringify({ success: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ success: false, error: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet(e) {
  return ContentService.createTextOutput(JSON.stringify({ success: true, message: "Google Apps Script Web App đang hoạt động" }))
    .setMimeType(ContentService.MimeType.JSON);
}
`;
