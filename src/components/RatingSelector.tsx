import React from 'react';
import { RatingType } from '../types/feedback';
import { Smile, Meh, Frown } from 'lucide-react';

interface RatingOption {
  value: RatingType;
  label: string;
  emoji: string;
  icon: React.ComponentType<{ className?: string }>;
  activeColor: string;
  borderColor: string;
  hoverColor: string;
}

const RATING_OPTIONS: RatingOption[] = [
  {
    value: 'very_satisfied',
    label: 'Rất hài lòng',
    emoji: '😊',
    icon: Smile,
    activeColor: 'bg-emerald-50 text-emerald-900 border-emerald-500 ring-2 ring-emerald-500/30',
    borderColor: 'border-emerald-200',
    hoverColor: 'hover:border-emerald-400 hover:bg-emerald-50/50',
  },
  {
    value: 'satisfied',
    label: 'Hài lòng',
    emoji: '🙂',
    icon: Meh,
    activeColor: 'bg-blue-50 text-blue-900 border-blue-500 ring-2 ring-blue-500/30',
    borderColor: 'border-blue-200',
    hoverColor: 'hover:border-blue-400 hover:bg-blue-50/50',
  },
  {
    value: 'unsatisfied',
    label: 'Không hài lòng',
    emoji: '☹️',
    icon: Frown,
    activeColor: 'bg-rose-50 text-rose-900 border-rose-500 ring-2 ring-rose-500/30',
    borderColor: 'border-rose-200',
    hoverColor: 'hover:border-rose-400 hover:bg-rose-50/50',
  },
];

interface RatingSelectorProps {
  selectedRating: RatingType | null;
  onSelectRating: (rating: RatingType) => void;
  disabled?: boolean;
}

export const RatingSelector: React.FC<RatingSelectorProps> = ({
  selectedRating,
  onSelectRating,
  disabled = false,
}) => {
  return (
    <div className="space-y-3" role="radiogroup" aria-label="Mức độ hài lòng">
      <label className="block text-sm font-semibold text-slate-700">
        Vui lòng chọn mức độ hài lòng của Quý công dân <span className="text-red-600">*</span>
      </label>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {RATING_OPTIONS.map((option) => {
          const isSelected =
            selectedRating === option.value ||
            selectedRating === option.label;

          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={disabled}
              onClick={() => onSelectRating(option.value)}
              className={`p-4 rounded-xl border-2 transition-all duration-200 flex flex-col items-center justify-center space-y-2 focus:outline-none focus:ring-2 focus:ring-offset-1 ${
                isSelected ? option.activeColor : `bg-white text-slate-700 ${option.borderColor} ${option.hoverColor}`
              } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer active:scale-95'}`}
            >
              <span className="text-3xl" role="img" aria-hidden="true">
                {option.emoji}
              </span>
              <span className="font-bold text-sm text-center">
                {option.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
