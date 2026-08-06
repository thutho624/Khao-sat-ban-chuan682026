import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Star, AlertCircle, CheckCircle } from 'lucide-react';
import { Staff } from '../types/staff';
import { RatingType } from '../types/feedback';
import { RatingSelector } from './RatingSelector';
import { CommentBox } from './CommentBox';
import { LoadingButton } from './LoadingButton';
import { SuccessMessage } from './SuccessMessage';
import { useSubmitFeedback } from '../hooks/useSubmitFeedback';
import { validateFeedbackInput } from '../lib/validators';

interface FeedbackModalProps {
  staff: Staff | null;
  isOpen: boolean;
  onClose: () => void;
  hasEvaluated: boolean;
  cooldownText?: string;
  onSuccess: (staffId: number) => void;
  isAllowedToSubmit: boolean;
}

export const FeedbackModal: React.FC<FeedbackModalProps> = ({
  staff,
  isOpen,
  onClose,
  hasEvaluated,
  cooldownText,
  onSuccess,
  isAllowedToSubmit,
}) => {
  const [rating, setRating] = useState<RatingType | null>(null);
  const [comment, setComment] = useState<string>('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isSubmittedSuccess, setIsSubmittedSuccess] = useState<boolean>(false);

  const { submitFeedback, isSubmitting, error: apiError, setError } = useSubmitFeedback();
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      setRating(null);
      setComment('');
      setValidationError(null);
      setIsSubmittedSuccess(false);
      setError(null);
    }
  }, [isOpen, staff, setError]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleSelectRating = (selected: RatingType) => {
    setRating(selected);
    setValidationError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!staff) return;

    if (!isAllowedToSubmit) {
      setValidationError('Hiện không nằm trong thời gian tiếp nhận khảo sát (07:00–12:00 và 13:30–17:00).');
      return;
    }

    if (hasEvaluated) {
      setValidationError('Quý công dân đã hoàn thành đánh giá đối với cán bộ này trong thời gian gần đây. Xin cảm ơn!');
      return;
    }

    const valResult = validateFeedbackInput(rating, comment);
    if (!valResult.isValid) {
      setValidationError(valResult.errorMessage || 'Vui lòng kiểm tra lại thông tin.');
      return;
    }

    const payload = {
      staffId: staff.id,
      staffName: staff.name,
      staffPosition: staff.position,
      rating: rating!,
      comment: (rating === 'unsatisfied' || rating === 'Không hài lòng') ? comment.trim() : '',
      bypassBusinessHours: false,
    };

    const response = await submitFeedback(payload);

    if (response.success) {
      setIsSubmittedSuccess(true);
      onSuccess(staff.id);
    }
  };

  if (!isOpen || !staff) return null;

  const isUnsatisfied = rating === 'unsatisfied' || rating === 'Không hài lòng';

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm"
          aria-hidden="true"
        />

        <motion.div
          ref={modalRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-title"
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="relative bg-white rounded-2xl shadow-2xl border border-slate-100 w-full max-w-xl overflow-hidden z-10 my-8"
        >
          <div className="bg-gradient-to-r from-red-800 to-red-900 px-6 py-4 text-white flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
              <h2 id="modal-title" className="text-lg font-bold text-yellow-300">
                Đánh giá mức độ hài lòng
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng bảng đánh giá"
              className="p-1 rounded-full hover:bg-red-700 text-red-200 hover:text-white transition-colors focus:outline-none focus:ring-2 focus:ring-white"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="p-6">
            {isSubmittedSuccess ? (
              <SuccessMessage rating={rating!} onClose={onClose} />
            ) : (
              <div className="space-y-6">
                <div className="flex items-center space-x-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-red-700 shrink-0 bg-slate-200">
                    <img
                      src={staff.image}
                      alt={staff.name}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        e.currentTarget.src = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(staff.name)}`;
                      }}
                    />
                  </div>
                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-slate-900">
                      {staff.name}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 font-medium">
                      {staff.position}
                    </p>
                  </div>
                </div>

                {hasEvaluated ? (
                  <div className="p-4 bg-emerald-50 border-2 border-emerald-300 text-emerald-900 rounded-xl space-y-2">
                    <div className="flex items-center space-x-2 font-bold text-sm">
                      <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
                      <span>Quý công dân đã hoàn thành đánh giá đối với cán bộ này. Xin cảm ơn!</span>
                    </div>
                    {cooldownText && (
                      <p className="text-xs text-emerald-700 pl-7">
                        Hệ thống giới hạn 1 lượt đánh giá mỗi 3 giờ. Thời gian có thể đánh giá tiếp: <span className="font-semibold">{cooldownText}</span>.
                      </p>
                    )}
                    <div className="pt-2 flex justify-end">
                      <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2 bg-emerald-700 text-white rounded-lg text-xs font-bold hover:bg-emerald-800 transition-colors"
                      >
                        Đóng thông báo
                      </button>
                    </div>
                  </div>
                ) : !isAllowedToSubmit ? (
                  <div className="p-4 bg-amber-50 border border-amber-300 text-amber-900 rounded-xl space-y-2">
                    <div className="flex items-start space-x-2 text-xs font-medium">
                      <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <span>
                        Hiện không nằm trong thời gian tiếp nhận khảo sát. Kính mời Quý công dân thực hiện đánh giá vào giờ hành chính (07:00–12:00 và 13:30–17:00). Xin trân trọng cảm ơn!
                      </span>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <RatingSelector
                      selectedRating={rating}
                      onSelectRating={handleSelectRating}
                      disabled={isSubmitting}
                    />

                    {isUnsatisfied && (
                      <CommentBox
                        value={comment}
                        onChange={(val) => {
                          setComment(val);
                          setValidationError(null);
                        }}
                        showError={!!validationError}
                        disabled={isSubmitting}
                      />
                    )}

                    {(validationError || apiError) && (
                      <div className="p-3 bg-rose-50 border border-rose-300 text-rose-800 text-xs font-medium rounded-lg flex items-start space-x-2 animate-shake">
                        <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                        <span>{validationError || apiError}</span>
                      </div>
                    )}

                    <div className="pt-2">
                      <LoadingButton
                        isLoading={isSubmitting}
                        disabled={!rating}
                        label="Gửi đánh giá ngay"
                      />
                    </div>
                  </form>
                )}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
