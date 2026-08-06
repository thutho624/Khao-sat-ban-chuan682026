import React from 'react';
import { Clock, ShieldCheck } from 'lucide-react';
import { BusinessHoursState } from '../types/feedback';

interface HeaderProps {
  businessHours: BusinessHoursState;
}

export const Header: React.FC<HeaderProps> = ({ businessHours }) => {
  const { isBusinessHours, currentSession, currentTimeFormatted } = businessHours;

  return (
    <header className="bg-white text-gray-900 shadow-md border-b-4 border-red-600">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6">
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-red-100 pb-4 mb-5">
          <div className="flex items-center space-x-3 sm:space-x-4">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-white p-1 shadow-md shrink-0 border-2 border-red-600 flex items-center justify-center overflow-hidden">
              <img
                src="/images/logo-hcc.jpg?v=2"
                alt="Logo Trung tâm phục vụ hành chính công"
                className="w-full h-full object-contain rounded-full"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/images/logo-hcc.svg';
                }}
              />
            </div>
            <div>
              <p className="text-red-700 font-semibold text-[11px] sm:text-xs tracking-wide uppercase">
                TRUNG TÂM PHỤC VỤ HÀNH CHÍNH CÔNG
              </p>
              <p className="text-red-900 text-sm sm:text-base font-extrabold uppercase">
                XÃ KIẾN THỤY
              </p>
              <div className="mt-0.5 inline-block bg-red-50 text-red-700 px-2 py-0.5 rounded text-[11px] font-semibold border border-red-200">
                ★ Hành chính phục vụ ★
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 bg-red-50/80 px-3 py-2 rounded-lg border border-red-200 text-xs sm:text-sm">
            <div className="flex items-center space-x-1.5 text-red-800 font-medium">
              <Clock className="w-4 h-4 text-red-600" />
              <span className="font-mono text-xs">{currentTimeFormatted} (VN)</span>
            </div>

            <div className="h-4 w-px bg-red-200 hidden sm:block" />

            <div className="flex items-center space-x-2">
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                isBusinessHours
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                  : 'bg-amber-100 text-amber-800 border border-amber-300'
              }`}>
                <span className={`w-2 h-2 rounded-full mr-1.5 ${
                  isBusinessHours ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
                }`} />
                {isBusinessHours
                  ? currentSession === 'morning'
                    ? 'Đang làm việc (Buổi sáng)'
                    : 'Đang làm việc (Buổi chiều)'
                  : 'Ngoài giờ hành chính'}
              </span>
            </div>
          </div>
        </div>

        <div className="text-center max-w-4xl mx-auto space-y-2.5">
          <h1 id="app-heading" className="text-xl sm:text-2xl md:text-3xl font-extrabold uppercase tracking-tight text-red-700 leading-snug">
            KHẢO SÁT MỨC ĐỘ HÀI LÒNG CỦA CÔNG DÂN TRUNG TÂM PHỤC VỤ HÀNH CHÍNH CÔNG XÃ KIẾN THỤY
          </h1>
          <p className="text-gray-700 text-sm sm:text-base max-w-3xl mx-auto leading-relaxed font-normal">
            Vui lòng lựa chọn cán bộ đã trực tiếp tiếp nhận hoặc giải quyết công việc của Quý công dân và đánh giá mức độ hài lòng.
          </p>
        </div>

        <div className="mt-5 flex justify-center">
          <div className="inline-flex items-center space-x-2 text-xs text-red-800 bg-red-50 px-3 py-1.5 rounded-full border border-red-200">
            <ShieldCheck className="w-3.5 h-3.5 text-red-600" />
            <span>Khảo sát hoàn toàn khách quan, không yêu cầu đăng nhập tài khoản.</span>
          </div>
        </div>

      </div>
    </header>
  );
};
