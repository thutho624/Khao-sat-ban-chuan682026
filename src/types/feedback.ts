export type RatingType = 'very_satisfied' | 'satisfied' | 'unsatisfied' | 'Rất hài lòng' | 'Hài lòng' | 'Không hài lòng';

export interface FeedbackPayload {
  staffId: number;
  staffName: string;
  staffPosition: string;
  rating: RatingType;
  comment?: string;
  timestamp?: string;
  bypassBusinessHours?: boolean;
}

export interface FeedbackRecord extends FeedbackPayload {
  id: string;
  formattedTime: string;
  ipAddress: string;
  userAgent: string;
  device: string;
  browser: string;
  ratingLabel: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
}

export interface BusinessHoursState {
  isBusinessHours: boolean;
  currentSession: 'morning' | 'afternoon' | 'closed';
  message: string;
  currentTimeFormatted: string;
  timezone: string;
}
