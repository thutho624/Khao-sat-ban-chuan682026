import React from 'react';
import { Loader2, Send } from 'lucide-react';

interface LoadingButtonProps {
  isLoading: boolean;
  disabled?: boolean;
  onClick?: () => void;
  type?: 'submit' | 'button';
  label?: string;
  loadingLabel?: string;
  className?: string;
}

export const LoadingButton: React.FC<LoadingButtonProps> = ({
  isLoading,
  disabled = false,
  onClick,
  type = 'submit',
  label = 'Gửi đánh giá',
  loadingLabel = 'Đang gửi đánh giá...',
  className = '',
}) => {
  const isButtonDisabled = disabled || isLoading;

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={isButtonDisabled}
      aria-busy={isLoading}
      aria-disabled={isButtonDisabled}
      className={`w-full py-3 px-6 rounded-xl font-bold text-sm text-white shadow-md transition-all duration-200 flex items-center justify-center space-x-2 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 ${
        isButtonDisabled
          ? 'bg-slate-400 cursor-not-allowed opacity-75 shadow-none'
          : 'bg-gradient-to-r from-red-700 to-red-800 hover:from-red-800 hover:to-red-900 active:scale-[0.98] hover:shadow-lg'
      } ${className}`}
    >
      {isLoading ? (
        <>
          <Loader2 className="w-5 h-5 animate-spin text-white" />
          <span>{loadingLabel}</span>
        </>
      ) : (
        <>
          <Send className="w-4 h-4 text-yellow-300" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
};
