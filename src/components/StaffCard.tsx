import React from 'react';
import { motion } from 'motion/react';
import { Star, CheckCircle2, Clock } from 'lucide-react';
import { Staff } from '../types/staff';

interface StaffCardProps {
  staff: Staff;
  onSelect: (staff: Staff) => void;
  hasEvaluated: boolean;
  cooldownText?: string;
}

export const StaffCard: React.FC<StaffCardProps> = ({
  staff,
  onSelect,
  hasEvaluated,
  cooldownText,
}) => {
  return (
    <motion.article
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4, scale: 1.015 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="bg-white rounded-2xl shadow-md hover:shadow-2xl border border-slate-200/80 overflow-hidden flex flex-col justify-between transition-all duration-300 group relative h-full"
      aria-label={`Thẻ cán bộ ${staff.name}`}
    >
      <div className="h-2 bg-gradient-to-r from-red-700 via-yellow-500 to-red-700" />

      {hasEvaluated && (
        <div className="absolute top-4 right-4 z-10 bg-emerald-100 text-emerald-800 border border-emerald-300 text-xs font-semibold px-2.5 py-1 rounded-full flex items-center shadow-sm">
          <CheckCircle2 className="w-3.5 h-3.5 mr-1 text-emerald-600" />
          <span>Đã đánh giá</span>
        </div>
      )}

      <div className="p-6 flex flex-col items-center text-center space-y-4 flex-1">
        <div className="relative group-hover:scale-105 transition-transform duration-300">
          <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full overflow-hidden border-4 border-slate-100 shadow-lg bg-slate-100 flex items-center justify-center">
            <img
              src={staff.image}
              alt={`Ảnh đại diện cán bộ ${staff.name}`}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
              onError={(e) => {
                const target = e.currentTarget;
                target.src = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(staff.name)}`;
              }}
            />
          </div>
          <div className="absolute -bottom-1 -right-1 bg-yellow-400 text-red-900 p-1.5 rounded-full border-2 border-white shadow">
            <Star className="w-4 h-4 fill-red-900" />
          </div>
        </div>

        <div className="space-y-1.5 flex-1 flex flex-col justify-center">
          <h2 className="text-lg sm:text-xl font-bold text-slate-800 group-hover:text-red-800 transition-colors">
            {staff.name}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 font-medium leading-snug line-clamp-2 px-2">
            {staff.position}
          </p>
        </div>

        {hasEvaluated && cooldownText && (
          <div className="text-[11px] text-amber-700 bg-amber-50 px-3 py-1 rounded-md border border-amber-200 flex items-center space-x-1">
            <Clock className="w-3 h-3 text-amber-600" />
            <span>Có thể đánh giá lại sau: {cooldownText}</span>
          </div>
        )}
      </div>

      <div className="p-4 bg-slate-50 border-t border-slate-100">
        <button
          type="button"
          onClick={() => onSelect(staff)}
          aria-label={`Đánh giá mức độ hài lòng cán bộ ${staff.name}`}
          className={`w-full py-2.5 px-4 rounded-xl font-bold text-sm shadow-sm transition-all duration-200 flex items-center justify-center space-x-2 focus:outline-none focus:ring-2 focus:ring-offset-2 ${
            hasEvaluated
              ? 'bg-emerald-700 hover:bg-emerald-800 text-white focus:ring-emerald-500'
              : 'bg-red-700 hover:bg-red-800 text-white hover:shadow-md focus:ring-red-500 active:scale-[0.98]'
          }`}
        >
          <Star className="w-4 h-4 text-yellow-300 fill-yellow-300" />
          <span>{hasEvaluated ? 'Đánh giá lại' : 'Đánh giá'}</span>
        </button>
      </div>
    </motion.article>
  );
};
