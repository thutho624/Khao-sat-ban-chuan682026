import { RatingType } from '../types/feedback';

export interface ValidationResult {
  isValid: boolean;
  errorMessage?: string;
}

export const MIN_COMMENT_LENGTH = 20;

export function validateFeedbackInput(rating: RatingType | null, comment?: string): ValidationResult {
  if (!rating) {
    return {
      isValid: false,
      errorMessage: 'Vui lòng chọn mức độ đánh giá.',
    };
  }

  const isUnsatisfied = rating === 'unsatisfied' || rating === 'Không hài lòng';

  if (isUnsatisfied) {
    const trimmedComment = (comment || '').trim();
    if (trimmedComment.length < MIN_COMMENT_LENGTH) {
      return {
        isValid: false,
        errorMessage: `Vui lòng ghi rõ nội dung góp ý để chúng tôi tiếp thu và cải thiện chất lượng phục vụ. (Tối thiểu ${MIN_COMMENT_LENGTH} ký tự, hiện tại: ${trimmedComment.length} ký tự)`,
      };
    }
  }

  return { isValid: true };
}

export function normalizeRatingLabel(rating: RatingType): string {
  if (rating === 'very_satisfied' || rating === 'Rất hài lòng') {
    return 'Rất hài lòng';
  }
  if (rating === 'satisfied' || rating === 'Hài lòng') {
    return 'Hài lòng';
  }
  return 'Không hài lòng';
}
