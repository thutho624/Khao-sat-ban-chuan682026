import React from 'react';
import { Building, MapPin, Phone, Clock, FileSpreadsheet, ShieldAlert } from 'lucide-react';

interface FooterProps {
  onOpenGuide: () => void;
  onOpenHistory: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenGuide, onOpenHistory }) => {
  return (
    <footer className="bg-slate-900 text-slate-300 border-t-2 border-red-800 mt-12 text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          <div className="space-y-3">
            <div className="flex items-center space-x-2 text-yellow-400 font-bold text-base">
              <Building className="w-5 h-5" />
              <span>TRUNG TÂM PHỤC VỤ HÀNH CHÍNH CÔNG</span>
            </div>
            <p className="text-slate-400 text-xs leading-relaxed">
              ỦY BAN NHÂN DÂN XÃ KIẾN THỤY
            </p>
            <div className="flex items-start space-x-2 text-xs text-slate-400">
              <MapPin className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <span>Số 9, thôn Thọ Xuân, Xã Kiến Thụy, TP. Hải Phòng</span>
            </div>
            <div className="flex items-center space-x-2 text-xs text-slate-400">
              <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Hotline phản ánh: 0982.596.042</span>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex items-center space-x-2 text-yellow-400 font-bold text-base">
              <Clock className="w-5 h-5" />
              <span>THỜI GIAN TIẾP NHẬN HỒ SƠ</span>
            </div>
            <ul className="text-xs space-y-1.5 text-slate-300">
              <li className="flex justify-between border-b border-slate-800 pb-1">
                <span>Buổi sáng:</span>
                <span className="font-semibold text-white">07:00 – 12:00</span>
              </li>
              <li className="flex justify-between border-b border-slate-800 pb-1">
                <span>Buổi chiều:</span>
                <span className="font-semibold text-white">13:30 – 17:00</span>
              </li>
              <li className="text-slate-400 text-[11px] pt-1">
                (Áp dụng từ Thứ 2 đến Thứ 6 hàng tuần, trừ các ngày nghỉ Lễ, Tết theo quy định)
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800 mt-8 pt-6 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-500 gap-2">
          <p>© 2026 Trung tâm Phục vụ Hành chính công xã Kiến Thụy. Tất cả các quyền được bảo lưu.</p>
          <p className="text-slate-400">Mã nguồn sẵn sàng triển khai Ngô Thị Thư</p>
        </div>
      </div>
    </footer>
  );
};