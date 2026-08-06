import React from 'react';
import { AlertCircle, MessageSquareWarning } from 'lucide-react';
import { MIN_COMMENT_LENGTH } from '../lib/validators';

interface CommentBoxProps {
  value: string;
  onChange: (value: string) => void;
  showError: boolean;
  disabled?: boolean;
}

export const CommentBox: React.FC<CommentBoxProps> = ({
  value,
  onChange,
  showError,
  disabled = false,
}) => {
  const currentLength = value.trim().length;
  const isSatisfiedMin = currentLength >= MIN_COMMENT_LENGTH;

  return (
    <div className="space-y-2 animate-fadeIn">
      <div className="flex justify-between items-center">
        <label htmlFor="comment-textarea" className="block text-sm font-semibold text-rose-800 flex items-center space-x-1.5">
          <MessageSquareWarning className="w-4 h-4 text-rose-600" />
          <span>Vui lòng ghi rõ lý do hoặc góp ý <span className="text-red-600">*</span></span>
        </label>
        <span
          className={`text-xs font-mono px-2 py-0.5 rounded ${
            isSatisfiedMin
              ? 'bg-emerald-100 text-emerald-800 font-semibold'
              : 'bg-rose-100 text-rose-800 font-semibold'
          }`}
        >
          {currentLength} / {MIN_COMMENT_LENGTH} ký tự tối thiểu
        </span>
      </div>

      <textarea
        id="comment-textarea"
        rows={4}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Kính mời Quý công dân ghi chi tiết nội dung chưa hài lòng hoặc đóng góp ý kiến xây dựng để Trung tâm phục vụ ngày càng tốt hơn..."
        aria-describedby="comment-warning"
        aria-invalid={showError}
        className={`w-full p-3.5 text-sm rounded-xl border-2 transition-all duration-200 focus:outline-none ${
          showError || (!isSatisfiedMin && value.length > 0)
            ? 'border-rose-400 bg-rose-50/30 focus:border-rose-600 focus:ring-2 focus:ring-rose-400/30'
            : 'border-slate-300 bg-white focus:border-red-600 focus:ring-2 focus:ring-red-500/20'
        } ${disabled ? 'opacity-60 cursor-not-allowed' : ''}`}
      />

      {(showError || (!isSatisfiedMin && value.length > 0)) && (
        <div
          id="comment-warning"
          role="alert"
          className="p-3 bg-rose-50 border border-rose-300 text-rose-800 rounded-lg text-xs font-medium flex items-start space-x-2 animate-pulse"
        >
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <span>
            Vui lòng ghi rõ nội dung góp ý để chúng tôi tiếp thu và cải thiện chất lượng phục vụ.
          </span>
        </div>
      )}
    </div>
  );
};
