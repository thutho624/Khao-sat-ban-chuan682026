import React, { useState, useEffect } from 'react';
import staffDataRaw from './data/staff.json';
import { Staff } from './types/staff';
import { FeedbackRecord } from './types/feedback';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { StaffCard } from './components/StaffCard';
import { OutsideBusinessHours } from './components/OutsideBusinessHours';
import { FeedbackModal } from './components/FeedbackModal';
import { GoogleScriptGuideModal } from './components/GoogleScriptGuideModal';
import { useBusinessHours } from './hooks/useBusinessHours';
import { useLocalFeedback } from './hooks/useLocalFeedback';
import { Search, RefreshCw, AlertCircle, ShieldCheck } from 'lucide-react';

export function App() {
  const staffList: Staff[] = staffDataRaw as Staff[];
  const [selectedStaff, setSelectedStaff] = useState<Staff | null>(null);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isGuideOpen, setIsGuideOpen] = useState<boolean>(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState<boolean>(false);
  const [serverHistory, setServerHistory] = useState<FeedbackRecord[]>([]);

  const businessHours = useBusinessHours();
  const { hasEvaluatedRecently, getRemainingCooldownTime, recordEvaluation, clearHistory } = useLocalFeedback();

  const handleSelectStaff = (staff: Staff) => {
    setSelectedStaff(staff);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setTimeout(() => setSelectedStaff(null), 200);
  };

  const handleSuccessFeedback = (staffId: number) => {
    recordEvaluation(staffId);
    // Fetch latest server logs
    fetchServerHistory();
  };

  const fetchServerHistory = async () => {
    try {
      const res = await fetch('/api/feedback/history');
      if (res.ok) {
        const json = await res.json();
        if (json.data) setServerHistory(json.data);
      }
    } catch {}
  };

  useEffect(() => {
    fetchServerHistory();
  }, []);

  const filteredStaff = staffList.filter(
    (s) =>
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.position.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans text-slate-800 antialiased selection:bg-red-200 selection:text-red-900">
      
      {/* Header */}
      <Header
        businessHours={businessHours}
      />

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* Banner Notice when Outside Business Hours */}
        {!businessHours.isAllowedToSubmit && (
          <OutsideBusinessHours
            currentTimeFormatted={businessHours.currentTimeFormatted}
          />
        )}

        {/* Filter / Search Bar */}
        <section className="bg-white p-4 sm:p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative w-full sm:max-w-md">
            <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm kiếm theo tên cán bộ hoặc vị trí công tác..."
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:border-red-600 focus:ring-2 focus:ring-red-500/20"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600 bg-slate-200 rounded-full px-2 py-0.5"
              >
                Xóa
              </button>
            )}
          </div>

          <div className="flex items-center space-x-3 w-full sm:w-auto justify-end">
            <span className="text-xs text-slate-500 font-medium">
              Hiển thị <strong className="text-slate-800">{filteredStaff.length}</strong> / {staffList.length} cán bộ
            </span>

            <button
              type="button"
              onClick={clearHistory}
              title="Đặt lại lịch sử đánh giá trên trình duyệt này"
              className="text-xs text-slate-500 hover:text-red-700 flex items-center space-x-1 px-3 py-2 rounded-lg hover:bg-slate-100 border border-slate-200 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Đặt lại lượt đánh giá</span>
            </button>
          </div>
        </section>

        {/* Staff Grid */}
        <section aria-labelledby="staff-list-heading">
          <h2 id="staff-list-heading" className="sr-only">
            Danh sách cán bộ trực tiếp nhận hồ sơ
          </h2>

          {filteredStaff.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 shadow-sm space-y-3">
              <AlertCircle className="w-12 h-12 text-slate-300 mx-auto" />
              <h3 className="text-lg font-bold text-slate-700">Không tìm thấy cán bộ phù hợp</h3>
              <p className="text-sm text-slate-500">
                Vui lòng thử từ khóa tìm kiếm khác hoặc xem lại danh sách đầy đủ.
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="mt-2 inline-flex items-center px-4 py-2 bg-red-700 text-white font-bold text-xs rounded-lg hover:bg-red-800"
              >
                Hiển thị tất cả cán bộ
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 max-w-6xl mx-auto">
              {filteredStaff.map((staff) => (
                <StaffCard
                  key={staff.id}
                  staff={staff}
                  onSelect={handleSelectStaff}
                  hasEvaluated={hasEvaluatedRecently(staff.id)}
                  cooldownText={getRemainingCooldownTime(staff.id)}
                />
              ))}
            </div>
          )}
        </section>

        {/* Recent Evaluation Log (Admin Review) */}
        {isHistoryOpen && (
          <section className="bg-white p-6 rounded-2xl shadow-md border border-slate-200 space-y-4">
            <div className="flex justify-between items-center border-b pb-3 border-slate-100">
              <div className="flex items-center space-x-2">
                <ShieldCheck className="w-5 h-5 text-emerald-600" />
                <h3 className="font-bold text-slate-800 text-base">Nhật ký khảo sát gần đây (Server Logs)</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsHistoryOpen(false)}
                className="text-xs text-slate-400 hover:text-slate-600"
              >
                Đóng
              </button>
            </div>

            {serverHistory.length === 0 ? (
              <p className="text-xs text-slate-500 italic py-4 text-center">
                Chưa có dữ liệu đánh giá nào được ghi nhận trên máy chủ trong phiên này.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left text-slate-600">
                  <thead className="bg-slate-100 text-slate-700 font-bold uppercase">
                    <tr>
                      <th className="p-2.5">Thời gian</th>
                      <th className="p-2.5">Cán bộ</th>
                      <th className="p-2.5">Đánh giá</th>
                      <th className="p-2.5">Góp ý</th>
                      <th className="p-2.5">Thiết bị</th>
                      <th className="p-2.5">IP</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono">
                    {serverHistory.map((rec) => (
                      <tr key={rec.id} className="hover:bg-slate-50">
                        <td className="p-2.5 whitespace-nowrap">{rec.formattedTime}</td>
                        <td className="p-2.5 font-sans font-semibold text-slate-800">{rec.staffName}</td>
                        <td className="p-2.5">
                          <span className={`px-2 py-0.5 rounded font-sans font-bold ${
                            rec.ratingLabel === 'Rất hài lòng'
                              ? 'bg-emerald-100 text-emerald-800'
                              : rec.ratingLabel === 'Hài lòng'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}>
                            {rec.ratingLabel}
                          </span>
                        </td>
                        <td className="p-2.5 font-sans max-w-xs truncate">{rec.comment || '-'}</td>
                        <td className="p-2.5 font-sans">{rec.device} / {rec.browser}</td>
                        <td className="p-2.5">{rec.ipAddress}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

      </main>

      {/* Footer */}
      <Footer
        onOpenGuide={() => setIsGuideOpen(true)}
        onOpenHistory={() => setIsHistoryOpen(!isHistoryOpen)}
      />

      {/* Feedback Dialog */}
      <FeedbackModal
        staff={selectedStaff}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        hasEvaluated={selectedStaff ? hasEvaluatedRecently(selectedStaff.id) : false}
        cooldownText={selectedStaff ? getRemainingCooldownTime(selectedStaff.id) : ''}
        onSuccess={handleSuccessFeedback}
        isAllowedToSubmit={businessHours.isAllowedToSubmit}
      />

      {/* Google Apps Script Guide Modal */}
      <GoogleScriptGuideModal
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
      />

    </div>
  );
}

export default App;
