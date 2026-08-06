import React from 'react';
import { motion } from 'motion/react';
import { RatingType } from '../types/feedback';
import { HeartHandshake } from 'lucide-react';

interface SuccessMessageProps {
  rating: RatingType;
  onClose: () => void;
}

export const SuccessMessage: React.FC<SuccessMessageProps> = ({ rating, onClose }) => {
  let message = '';
  let title = 'Cảm ơn Quý công dân!';

  if (rating === 'very_satisfied' || rating === 'Rất hài lòng') {
    title = '🎉 Đã gửi đánh giá thành công!';
    message =
      'Cảm ơn Quý công dân đã đánh giá. Chúng tôi rất trân trọng sự ghi nhận của Quý vị và sẽ tiếp tục nâng cao chất lượng phục vụ.';
  } else if (rating === 'satisfied' || rating === 'Hài lòng') {
    title = '👍 Xin trân trọng cảm ơn!';
    message =
      'Xin cảm ơn Quý công dân đã dành thời gian đánh giá. Ý kiến của Quý vị là động lực để chúng tôi phục vụ ngày càng tốt hơn.';
  } else {
    title = '🙏 Thành thật xin lỗi Quý công dân';
    message =
      'Chúng tôi thành thật xin lỗi vì Quý công dân chưa hài lòng. Xin trân trọng cảm ơn những ý kiến đóng góp và sẽ nghiêm túc tiếp thu để nâng cao chất lượng phục vụ.';
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.85 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="text-center py-6 px-4 space-y-6"
    >
      <div className="flex justify-center">
        <motion.div
          initial={{ scale: 0, rotate: -45 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.1 }}
          className="w-20 h-20 rounded-full bg-emerald-100 text-emerald-600 border-4 border-emerald-500 flex items-center justify-center shadow-lg"
        >
          <motion.svg
            className="w-10 h-10"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={3}
          >
            <motion.path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M5 13l4 4L19 7"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.4, delay: 0.2 }}
            />
          </motion.svg>
        </motion.div>
      </div>

      <div className="space-y-3 max-w-md mx-auto">
        <h3 className="text-xl sm:text-2xl font-extrabold text-slate-800">
          {title}
        </h3>
        <p className="text-slate-600 text-sm sm:text-base leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-200">
          {message}
        </p>
      </div>

      <div className="pt-2">
        <button
          type="button"
          onClick={onClose}
          className="px-8 py-3 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl text-sm shadow-md transition-all active:scale-95 focus:outline-none focus:ring-2 focus:ring-slate-700 focus:ring-offset-2 flex items-center justify-center space-x-2 mx-auto"
        >
          <HeartHandshake className="w-4 h-4 text-yellow-400" />
          <span>Hoàn tất & Đóng</span>
        </button>
      </div>
    </motion.div>
  );
};
