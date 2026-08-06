import React, { useState } from 'react';
import { motion } from 'motion/react';
import { X, Copy, Check, FileSpreadsheet, ExternalLink, CheckCircle2 } from 'lucide-react';
import { GOOGLE_APPS_SCRIPT_TEMPLATE } from '../lib/googleSheets';

interface GoogleScriptGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GoogleScriptGuideModal: React.FC<GoogleScriptGuideModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const activeUrl = "https://script.google.com/macros/s/AKfycbyo5wDGNdUi8D1JzJeh7hi1TTkSX1pXitAS5CxkaGEecbJxlnwsxyNY4K-rU7USeNwH/exec";

  const handleCopy = () => {
    navigator.clipboard.writeText(GOOGLE_APPS_SCRIPT_TEMPLATE);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm" onClick={onClose} />

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-3xl overflow-hidden z-10 max-h-[90vh] flex flex-col my-6"
      >
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center space-x-2">
            <FileSpreadsheet className="w-5 h-5 text-emerald-400" />
            <h2 className="text-base sm:text-lg font-bold">
              Quy trình vận hành & Đồng bộ Google Sheets chính thức
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-full hover:bg-slate-800 text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5 text-xs sm:text-sm text-slate-700 leading-relaxed">
          {/* Active Connection Banner */}
          <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-start space-x-3">
              <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <h3 className="font-bold text-emerald-900 text-sm">Hệ thống ĐÃ KẾT NỐI CHÍNH THỨC</h3>
                <p className="text-xs text-emerald-700 mt-0.5">
                  Đường dẫn Web App đã được cấu hình hoạt động chính thức:
                </p>
                <div className="font-mono text-[11px] bg-white/80 px-2.5 py-1 rounded border border-emerald-200 mt-1.5 text-emerald-800 break-all">
                  {activeUrl}
                </div>
              </div>
            </div>
            <a
              href={activeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold shrink-0"
            >
              <span>Kiểm tra URL</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* Quy trinh van hanh chinh thuc */}
          <div className="space-y-2">
            <h3 className="font-bold text-slate-900 text-sm flex items-center space-x-1.5">
              <span>Quy trình ghi nhận kết quả đánh giá thực tế:</span>
            </h3>
            <ol className="list-decimal pl-5 space-y-2 font-medium text-slate-600">
              <li>Công dân chọn cán bộ và gửi đánh giá khảo sát trên giao diện web.</li>
              <li>Máy chủ tiếp nhận, kiểm tra hợp lệ (giờ hành chính, giới hạn tần suất, độ dài nội dung góp ý).</li>
              <li>Hệ thống gửi dữ liệu realtime tới Google Apps Script URL đã kết nối ở trên.</li>
              <li>Google Apps Script tự động chèn 1 hàng mới vào Google Sheet của bạn (gồm các cột: Thời gian, Tên cán bộ, Vị trí, Mức độ hài lòng, Nội dung góp ý, Thiết bị, IP, Trình duyệt).</li>
            </ol>
          </div>

          {/* Ma nguon Google Apps Script de tham khao */}
          <div className="pt-2 border-t border-slate-200">
            <p className="font-bold text-slate-800 mb-2">Mã nguồn Google Apps Script (Code.gs) đang chạy:</p>
            <div className="relative bg-slate-950 text-slate-100 p-4 rounded-xl font-mono text-xs overflow-x-auto border border-slate-800">
              <button
                type="button"
                onClick={handleCopy}
                className="absolute top-3 right-3 bg-slate-800 hover:bg-slate-700 text-white px-3 py-1.5 rounded-md flex items-center space-x-1.5 transition-colors border border-slate-600"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-400 font-sans">Đã sao chép</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-yellow-400" />
                    <span className="font-sans">Sao chép mã</span>
                  </>
                )}
              </button>
              <pre className="pr-24">{GOOGLE_APPS_SCRIPT_TEMPLATE}</pre>
            </div>
          </div>
        </div>

        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-between items-center">
          <span className="text-xs text-emerald-700 font-semibold flex items-center space-x-1">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Sẵn sàng vận hành chính thức!</span>
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-lg text-xs"
          >
            Đóng
          </button>
        </div>
      </motion.div>
    </div>
  );
};

