export function parseUserAgent(uaString?: string): { browser: string; device: string } {
  const ua = uaString || (typeof navigator !== 'undefined' ? navigator.userAgent : '');

  if (!ua) {
    return { browser: 'Chưa xác định', device: 'Chưa xác định' };
  }

  let browser = 'Trình duyệt khác';
  if (/edg/i.test(ua)) {
    browser = 'Microsoft Edge';
  } else if (/chrome|crios/i.test(ua) && !/opr|opera|edg/i.test(ua)) {
    browser = 'Google Chrome';
  } else if (/safari/i.test(ua) && !/chrome|crios|android/i.test(ua)) {
    browser = 'Apple Safari';
  } else if (/firefox|fxios/i.test(ua)) {
    browser = 'Mozilla Firefox';
  } else if (/opr|opera/i.test(ua)) {
    browser = 'Opera';
  } else if (/coc_coc_browser/i.test(ua)) {
    browser = 'Cốc Cốc';
  } else if (/trident|msie/i.test(ua)) {
    browser = 'Internet Explorer';
  }

  let device = 'Máy tính (Desktop)';
  if (/ipad/i.test(ua) || (/macintosh/i.test(ua) && typeof navigator !== 'undefined' && navigator.maxTouchPoints > 1)) {
    device = 'Máy tính bảng (iPad)';
  } else if (/android/i.test(ua) && !/mobile/i.test(ua)) {
    device = 'Máy tính bảng (Android Tablet)';
  } else if (/iphone/i.test(ua)) {
    device = 'Điện thoại (iPhone)';
  } else if (/android/i.test(ua) && /mobile/i.test(ua)) {
    device = 'Điện thoại (Android)';
  } else if (/mobile/i.test(ua)) {
    device = 'Điện thoại di động';
  } else if (/windows/i.test(ua)) {
    device = 'Máy tính (Windows PC)';
  } else if (/macintosh|mac os x/i.test(ua)) {
    device = 'Máy tính (MacBook/Mac)';
  } else if (/linux/i.test(ua)) {
    device = 'Máy tính (Linux)';
  }

  return { browser, device };
}
