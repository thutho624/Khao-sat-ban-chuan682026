import React from 'react';
import { motion } from 'motion/react';
import { Clock, Lock } from 'lucide-react';

interface OutsideBusinessHoursProps {
  currentTimeFormatted: string;
}

export const OutsideBusinessHours: React.FC<OutsideBusinessHoursProps> = ({
  currentTimeFormatted,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-amber-50/90 border-2 border-amber-300/80 rounded-2xl p-6 sm:p-8 text-center max-w-3xl mx-auto shadow-md space-y-5 my-6"
      role="region"
      aria-label="Thông báo giờ làm việc"
    >
      <div className="w-16 h-16 bg-amber-100 text-amber-700 rounded-full flex items-center justify-center mx-auto border-2 border-amber-400 shadow-inner">
        <Lock className="w-8 h-8" />
      </div>

      <div className="space-y-2">
        <h2 className="text-xl sm:text-2xl font-bold text-amber-950">
          Thông Báo Giờ Tiếp Nhận Khảo Sát
        </h2>
        <div className="inline-flex items-center space-x-1.5 text-xs font-mono text-amber-800 bg-amber-200/60 px-3 py-1 rounded-full">
          <Clock className="w-3.5 h-3.5 text-amber-700" />
          <span>Thời gian hiện tại: {currentTimeFormatted} (Giờ Việt Nam)</span>
        </div>
      </div>

      <p className="text-amber-900 text-sm sm:text-base leading-relaxed max-w-2xl mx-auto font-medium bg-white/70 p-4 rounded-xl border border-amber-200 shadow-sm">
        Hiện không nằm trong thời gian tiếp nhận khảo sát. Kính mời Quý công dân thực hiện đánh giá vào giờ hành chính (07:00–12:00 và 13:30–17:00). Xin trân trọng cảm ơn!
      </p>
    </motion.div>
  );
};

