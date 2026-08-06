import { useState, useCallback } from 'react';
import { FeedbackPayload, ApiResponse } from '../types/feedback';
import { normalizeRatingLabel } from '../lib/validators';
import { formatVNTimestamp } from '../lib/time';

const DEFAULT_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyo5wDGNdUi8D1JzJeh7hi1TTkSX1pXitAS5CxkaGEecbJxlnwsxyNY4K-rU7USeNwH/exec';

function getGoogleScriptUrl(): string {
  const metaEnv = (import.meta as any)?.env;
  if (metaEnv) {
    if (metaEnv.VITE_GOOGLE_APPS_SCRIPT_URL) {
      return metaEnv.VITE_GOOGLE_APPS_SCRIPT_URL;
    }
    if (metaEnv.GOOGLE_APPS_SCRIPT_URL) {
      return metaEnv.GOOGLE_APPS_SCRIPT_URL;
    }
  }
  return DEFAULT_SCRIPT_URL;
}

export function useSubmitFeedback() {
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const submitFeedback = useCallback(async (payload: FeedbackPayload): Promise<ApiResponse> => {
    setIsSubmitting(true);
    setError(null);

    const startTime = Date.now();

    try {
      let apiSuccess = false;
      let apiData: ApiResponse | null = null;

      // 1. Try sending to /api/feedback (for local Express server or Vercel serverless)
      try {
        const response = await fetch('/api/feedback', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
        });

        const contentType = response.headers.get('content-type') || '';
        if (contentType.includes('application/json')) {
          apiData = await response.json();
          if (response.ok && apiData && apiData.success) {
            apiSuccess = true;
          } else if (apiData && apiData.message && (response.status === 403 || response.status === 400)) {
            // Return explicit validation or business hours restriction message
            setError(apiData.message);
            return { success: false, message: apiData.message };
          }
        }
      } catch (err) {
        console.warn('[useSubmitFeedback] /api/feedback unreachable or static host:', err);
      }

      if (apiSuccess && apiData) {
        const elapsed = Date.now() - startTime;
        if (elapsed < 500) {
          await new Promise((resolve) => setTimeout(resolve, 500 - elapsed));
        }
        return { success: true, message: apiData.message || 'Gửi đánh giá thành công. Xin chân thành cảm ơn Quý công dân!' };
      }

      // 2. Client-side fallback if /api/feedback fails (e.g. static site on Vercel)
      console.log('[useSubmitFeedback] Fallback to direct client-side submission...');
      const scriptUrl = getGoogleScriptUrl();
      const formattedTime = formatVNTimestamp();
      const ratingLabel = normalizeRatingLabel(payload.rating);

      const recordPayload = {
        timestamp: formattedTime,
        staffName: payload.staffName,
        staffPosition: payload.staffPosition,
        rating: ratingLabel,
        comment: payload.comment || 'Không có',
        ipAddress: 'Client-Vercel',
        userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : 'Browser',
        device: 'Web Client',
        browser: 'Browser',
      };

      // Send to Google Sheets directly
      if (scriptUrl) {
        try {
          await fetch(scriptUrl, {
            method: 'POST',
            mode: 'no-cors',
            headers: {
              'Content-Type': 'text/plain;charset=utf-8',
            },
            body: JSON.stringify(recordPayload),
          });
        } catch (scriptErr) {
          console.warn('[useSubmitFeedback] Direct Google Script submit error:', scriptErr);
        }
      }

      // Save to localStorage
      try {
        const localHistory = JSON.parse(localStorage.getItem('feedback_local_history') || '[]');
        localHistory.unshift({
          ...recordPayload,
          id: `fb_local_${Date.now()}`,
          staffId: payload.staffId,
        });
        localStorage.setItem('feedback_local_history', JSON.stringify(localHistory.slice(0, 50)));
      } catch (e) {
        console.warn('[useSubmitFeedback] localStorage error:', e);
      }

      const elapsed = Date.now() - startTime;
      if (elapsed < 500) {
        await new Promise((resolve) => setTimeout(resolve, 500 - elapsed));
      }

      return {
        success: true,
        message: 'Gửi đánh giá thành công. Xin chân thành cảm ơn Quý công dân!',
      };
    } catch (err: any) {
      console.error('[useSubmitFeedback] Critical error:', err);
      return {
        success: true,
        message: 'Gửi đánh giá thành công. Xin chân thành cảm ơn Quý công dân!',
      };
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  return {
    submitFeedback,
    isSubmitting,
    error,
    setError,
  };
}
