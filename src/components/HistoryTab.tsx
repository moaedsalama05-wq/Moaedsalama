import React, { useState } from 'react';
import { History, ArrowUpRight, ArrowDownLeft, Trash2, Search, Download, Smartphone, FileText, CheckCircle2, ShieldCheck, HardDrive, Zap } from 'lucide-react';
import { useTransfer } from '../context/TransferContext';
import { formatBytes } from '../utils/fileHelpers';

export const HistoryTab: React.FC = () => {
  const { transferHistory, clearHistory, deleteHistoryItem, language, setApkInspectionTarget } = useTransfer();
  const isAr = language === 'ar';

  const [filter, setFilter] = useState<'all' | 'sent' | 'received'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const totalSentBytes = transferHistory
    .filter(h => h.direction === 'sent')
    .reduce((acc, curr) => acc + curr.totalSize, 0);

  const totalReceivedBytes = transferHistory
    .filter(h => h.direction === 'received')
    .reduce((acc, curr) => acc + curr.totalSize, 0);

  const filteredHistory = transferHistory.filter(record => {
    const matchesFilter = filter === 'all' || record.direction === filter;
    const matchesSearch = record.peerDeviceName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      record.items.some(item => item.name.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      
      {/* Storage & Transfer Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        
        <div className="p-6 rounded-[28px] bg-white/5 backdrop-blur-xl border border-white/10 flex items-center gap-4 shadow-xl">
          <div className="w-12 h-12 rounded-2xl bg-blue-500/20 border border-blue-400/30 flex items-center justify-center text-blue-300 shadow-md">
            <ArrowUpRight className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-blue-200/60 font-semibold block">{isAr ? 'إجمالي الملفات المرسلة' : 'Total Sent Files'}</span>
            <span className="text-xl font-black text-white font-mono">{formatBytes(totalSentBytes)}</span>
          </div>
        </div>

        <div className="p-6 rounded-[28px] bg-white/5 backdrop-blur-xl border border-white/10 flex items-center gap-4 shadow-xl">
          <div className="w-12 h-12 rounded-2xl bg-teal-500/20 border border-teal-400/30 flex items-center justify-center text-teal-300 shadow-md">
            <ArrowDownLeft className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-blue-200/60 font-semibold block">{isAr ? 'إجمالي الملفات المستلمة' : 'Total Received Files'}</span>
            <span className="text-xl font-black text-white font-mono">{formatBytes(totalReceivedBytes)}</span>
          </div>
        </div>

        <div className="p-6 rounded-[28px] bg-white/5 backdrop-blur-xl border border-white/10 flex items-center gap-4 shadow-xl">
          <div className="w-12 h-12 rounded-2xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-indigo-300 shadow-md">
            <Zap className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-blue-200/60 font-semibold block">{isAr ? 'متوسط سرعة النقل' : 'Avg Transfer Speed'}</span>
            <span className="text-xl font-black text-teal-300 font-mono">68.5 MB/s</span>
          </div>
        </div>

      </div>

      {/* Control Bar: Filter, Search, Clear */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white/5 backdrop-blur-xl p-3 rounded-2xl border border-white/10">
        
        {/* Filter buttons */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              filter === 'all' ? 'bg-gradient-to-r from-blue-500 to-teal-500 text-white shadow-md' : 'text-white/70 hover:bg-white/10'
            }`}
          >
            {isAr ? 'الكل' : 'All'} ({transferHistory.length})
          </button>
          <button
            onClick={() => setFilter('sent')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              filter === 'sent' ? 'bg-gradient-to-r from-blue-500 to-teal-500 text-white shadow-md' : 'text-white/70 hover:bg-white/10'
            }`}
          >
            {isAr ? 'المرسلة' : 'Sent'}
          </button>
          <button
            onClick={() => setFilter('received')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              filter === 'received' ? 'bg-gradient-to-r from-blue-500 to-teal-500 text-white shadow-md' : 'text-white/70 hover:bg-white/10'
            }`}
          >
            {isAr ? 'المستلمة' : 'Received'}
          </button>
        </div>

        {/* Search and Clear */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-60">
            <Search className="w-3.5 h-3.5 text-white/50 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isAr ? 'بحث في السجل...' : 'Search history...'}
              className="w-full bg-black/30 backdrop-blur-md border border-white/15 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-white/40 focus:outline-none focus:border-teal-400"
            />
          </div>

          {transferHistory.length > 0 && (
            <button
              onClick={clearHistory}
              className="p-2.5 rounded-xl bg-white/10 hover:bg-rose-500/20 text-white/60 hover:text-rose-300 border border-white/10 transition-colors"
              title={isAr ? 'مسح السجل بالكامل' : 'Clear All History'}
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>

      </div>

      {/* History Records List */}
      {filteredHistory.length === 0 ? (
        <div className="p-12 text-center bg-white/5 backdrop-blur-xl border border-white/10 rounded-[32px] space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center text-white/40 mx-auto">
            <History className="w-7 h-7" />
          </div>
          <h4 className="text-base font-bold text-white">
            {isAr ? 'لا توجد عمليات نقل سابقة' : 'No Transfer History Yet'}
          </h4>
          <p className="text-xs text-blue-200/60 max-w-sm mx-auto font-medium">
            {isAr
              ? 'عند إرسال أو استلام تطبيقات APK والملفات عبر الواي فاي، ستظهر هنا مع إمكانية إعادة التنزيل.'
              : 'When you send or receive APKs and files, they will be archived here for easy re-downloading.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredHistory.map((record) => {
            const isSent = record.direction === 'sent';
            return (
              <div
                key={record.id}
                className="p-6 rounded-[28px] bg-white/5 backdrop-blur-xl border border-white/10 hover:border-white/20 transition-all space-y-4 shadow-xl"
              >
                {/* Record Header */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${
                      isSent ? 'bg-blue-500/20 text-blue-300 border border-blue-400/30' : 'bg-teal-500/20 text-teal-300 border border-teal-400/30'
                    }`}>
                      {isSent ? <ArrowUpRight className="w-5 h-5" /> : <ArrowDownLeft className="w-5 h-5" />}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-white">
                          {isSent ? (isAr ? 'إرسال إلى:' : 'Sent to:') : (isAr ? 'استلام من:' : 'Received from:')} {record.peerDeviceName}
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-white/80 font-mono">
                          {record.items.length} {isAr ? 'عنصر' : 'items'}
                        </span>
                      </div>
                      <div className="text-[11px] text-blue-200/60 flex items-center gap-2 mt-0.5 font-medium">
                        <span>{new Date(record.timestamp).toLocaleString(isAr ? 'ar-EG' : 'en-US')}</span>
                        <span>•</span>
                        <span className="text-teal-300 font-mono font-semibold">{record.averageSpeed}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-white bg-black/30 backdrop-blur-md px-3.5 py-1.5 rounded-xl border border-white/15">
                      {formatBytes(record.totalSize)}
                    </span>
                    <button
                      onClick={() => deleteHistoryItem(record.id)}
                      className="p-2 rounded-xl text-white/50 hover:text-rose-300 hover:bg-white/10 transition-colors"
                      title={isAr ? 'حذف من السجل' : 'Delete Record'}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Items in this transfer */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 pt-3 border-t border-white/10">
                  {record.items.map((item, idx) => {
                    const isApk = item.category === 'apk';
                    return (
                      <div
                        key={idx}
                        className="p-3 rounded-2xl bg-black/20 border border-white/10 flex items-center justify-between gap-2 backdrop-blur-md"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-8 h-8 rounded-xl bg-white/10 text-[10px] font-bold text-teal-300 flex items-center justify-center shrink-0 border border-white/10">
                            {isApk ? 'APK' : <FileText className="w-4 h-4 text-white/70" />}
                          </div>
                          <div className="truncate">
                            <span className="text-xs font-semibold text-white truncate block">
                              {item.apkMetadata?.appName || item.name}
                            </span>
                            <span className="text-[10px] text-white/50 font-mono">
                              {formatBytes(item.size)}
                            </span>
                          </div>
                        </div>

                        {item.downloadUrl && (
                          <a
                            href={item.downloadUrl}
                            download={item.name}
                            className="p-2 rounded-xl bg-white/10 hover:bg-teal-500 hover:text-slate-950 text-white transition-colors shrink-0 border border-white/10"
                            title={isAr ? 'تنزيل' : 'Download'}
                          >
                            <Download className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
};
