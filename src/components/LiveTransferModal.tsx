import React from 'react';
import { 
  Zap, CheckCircle2, XCircle, Pause, Play, Download, Archive, 
  Smartphone, FileText, ArrowRight, ShieldCheck, Sparkles, FolderDown, X
} from 'lucide-react';
import { useTransfer } from '../context/TransferContext';
import { formatBytes } from '../utils/fileHelpers';

export const LiveTransferModal: React.FC = () => {
  const { activeTransfer, cancelActiveTransfer, language, incomingRequest, acceptIncomingTransfer, declineIncomingTransfer, turboMode } = useTransfer();
  const isAr = language === 'ar';

  // Handle Incoming Request Modal prompt first if exists
  if (incomingRequest && !activeTransfer) {
    return (
      <div className="fixed inset-0 bg-[#070e22]/85 backdrop-blur-2xl z-50 flex items-center justify-center p-4">
        <div className="bg-[#0b1739]/95 backdrop-blur-2xl border border-blue-500/30 rounded-[32px] max-w-md w-full p-6 sm:p-8 shadow-2xl space-y-6 relative overflow-hidden animate-in fade-in zoom-in duration-200 text-white">
          
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500/20 to-teal-400/20 border border-teal-400/30 flex items-center justify-center text-teal-300">
              <Smartphone className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white tracking-tight">
                {isAr ? 'طلب استلام ملفات وتطبيقات جديد' : 'Incoming Transfer Request'}
              </h3>
              <p className="text-xs text-blue-200/60 font-medium">
                {isAr ? 'من الجهاز القريب عبر الواي فاي:' : 'From nearby device over Wi-Fi:'}
              </p>
            </div>
          </div>

          <div className="p-4 bg-black/40 backdrop-blur-md rounded-2xl border border-white/15 space-y-2">
            <div className="flex items-center justify-between text-sm font-bold text-white">
              <span>{incomingRequest.fromDevice.name || 'Android Device'}</span>
              <span className="text-teal-300 font-mono">{formatBytes(incomingRequest.totalSize)}</span>
            </div>
            <div className="text-xs text-blue-200/70">
              {isAr 
                ? `يحتوي على ${incomingRequest.items.length} عنصر (تطبيقات APK ووسائط)`
                : `Contains ${incomingRequest.items.length} items (APKs and media)`}
            </div>
            <div className="pt-2 border-t border-white/10 flex items-center gap-2 text-[11px] text-teal-300 font-bold">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{isAr ? 'نقل مباشر مشفر وخالٍ تماماً من الإعلانات' : '100% Encrypted Direct P2P • Ad-Free'}</span>
            </div>
          </div>

          {/* Quick list of items */}
          <div className="max-h-40 overflow-y-auto space-y-1.5 pr-1">
            {incomingRequest.items.map((it, idx) => (
              <div key={idx} className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-white/5 border border-white/10">
                <span className="text-white truncate max-w-[200px]">{it.apkMetadata?.appName || it.name}</span>
                <span className="text-white/60 font-mono">{formatBytes(it.size)}</span>
              </div>
            ))}
          </div>

          <div className="flex gap-3 pt-2">
            <button
              onClick={declineIncomingTransfer}
              className="flex-1 py-3 rounded-full bg-white/10 hover:bg-white/15 text-white text-xs font-bold transition-all border border-white/10"
            >
              {isAr ? 'رفض' : 'Decline'}
            </button>
            <button
              onClick={acceptIncomingTransfer}
              className="flex-1 py-3 rounded-full bg-gradient-to-r from-blue-500 to-teal-500 hover:from-blue-400 hover:to-teal-400 text-white text-xs font-bold transition-all shadow-lg shadow-blue-500/25 flex items-center justify-center gap-1.5"
            >
              <span>{isAr ? 'قبول واستلام فوري' : 'Accept Transfer'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

        </div>
      </div>
    );
  }

  if (!activeTransfer) return null;

  const isCompleted = activeTransfer.status === 'completed';
  const isCancelled = activeTransfer.status === 'cancelled';
  const isFailed = activeTransfer.status === 'failed';
  const isTransferring = activeTransfer.status === 'transferring' || activeTransfer.status === 'connecting';

  return (
    <div className="fixed inset-0 bg-[#070e22]/85 backdrop-blur-2xl z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#0b1739]/95 backdrop-blur-2xl border border-blue-500/30 rounded-[32px] max-w-xl w-full p-6 sm:p-8 shadow-2xl space-y-6 relative overflow-hidden my-auto text-white">
        
        {/* Glow accent */}
        <div className={`absolute top-0 inset-x-0 h-1.5 ${
          isCompleted ? 'bg-teal-400 shadow-lg shadow-teal-400/50' :
          isFailed || isCancelled ? 'bg-rose-500' : 'bg-gradient-to-r from-blue-400 via-teal-400 to-indigo-400'
        }`} />

        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
              isCompleted ? 'bg-teal-400/20 text-teal-300 border border-teal-400/30 shadow-lg shadow-teal-400/20' :
              isFailed || isCancelled ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' :
              'bg-blue-400/20 text-blue-300 border border-blue-400/30 animate-pulse shadow-lg shadow-blue-400/20'
            }`}>
              {isCompleted ? <CheckCircle2 className="w-6 h-6" /> :
               isFailed || isCancelled ? <XCircle className="w-6 h-6" /> :
               <Zap className="w-6 h-6" />}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-white tracking-tight">
                  {isCompleted ? (isAr ? 'تم اكتمال النقل بنجاح!' : 'Transfer Completed!') :
                   isCancelled ? (isAr ? 'تم إلغاء عملية النقل' : 'Transfer Cancelled') :
                   isFailed ? (isAr ? 'فشل النقل' : 'Transfer Failed') :
                   (isAr ? 'جارٍ النقل عبر الواي فاي بسرعة فائقة...' : 'Transferring over Wi-Fi at High Speed...')}
                </h3>
                {turboMode && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-500/20 text-teal-300 border border-teal-400/30 font-bold">
                    TURBO 5GHz
                  </span>
                )}
              </div>
              <p className="text-xs text-blue-200/60 font-medium">
                {isAr ? `بين ${activeTransfer.sender.name} و ${activeTransfer.receiver.name}` : `Between ${activeTransfer.sender.name} and ${activeTransfer.receiver.name}`}
              </p>
            </div>
          </div>

          {/* Close button if finished */}
          {(isCompleted || isCancelled || isFailed) && (
            <button
              onClick={cancelActiveTransfer}
              className="p-2.5 rounded-full bg-white/10 hover:bg-white/15 text-white/60 hover:text-white transition-all border border-white/10"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Security & Verification Banner */}
        <div className="p-3 rounded-2xl bg-black/40 border border-teal-400/20 flex items-center justify-between text-xs backdrop-blur-md">
          <div className="flex items-center gap-2 text-teal-300 font-bold">
            <ShieldCheck className="w-4 h-4 text-teal-400" />
            <span>{isAr ? 'نقل مشفر P2P • خلو تام من الإعلانات • سلامة الحزمة معتمدة' : 'P2P Encrypted • 100% Ad-Free • Integrity Verified'}</span>
          </div>
          <span className="text-[10px] font-mono text-blue-200/60 hidden sm:inline">AES-256 • SHA-256</span>
        </div>

        {/* Speedometer & Progress Section */}
        <div className="p-6 bg-black/40 backdrop-blur-md rounded-3xl border border-white/15 space-y-4 text-center relative overflow-hidden">
          
          {/* Real-time speed callout */}
          {isTransferring && (
            <div className="space-y-1">
              <div className="text-3xl sm:text-4xl font-black font-mono tracking-tight text-teal-300 animate-pulse">
                {activeTransfer.speedFormatted}
              </div>
              <div className="text-xs font-bold uppercase tracking-wider text-blue-200/60 flex items-center justify-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-teal-400" />
                <span>{isAr ? 'سرعة النقل المباشرة عبر شبكة الواي فاي 5GHz' : 'Live Direct 5GHz Wi-Fi Transfer Speed'}</span>
              </div>
            </div>
          )}

          {/* Large Progress Bar */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-white">
              <span>{isCompleted ? (isAr ? '100% مكتمل' : '100% Complete') : `${activeTransfer.progressPercent}%`}</span>
              <span className="font-mono text-teal-300">
                {formatBytes(activeTransfer.transferredBytes)} / {formatBytes(activeTransfer.totalSize)}
              </span>
            </div>

            <div className="w-full h-4 rounded-full bg-black/50 border border-white/15 overflow-hidden p-0.5 backdrop-blur-md">
              <div
                className={`h-full rounded-full transition-all duration-200 ${
                  isCompleted ? 'bg-teal-400 shadow-md shadow-teal-400/50' :
                  isFailed || isCancelled ? 'bg-rose-500' :
                  'bg-gradient-to-r from-blue-400 via-teal-400 to-indigo-400'
                }`}
                style={{ width: `${Math.max(4, activeTransfer.progressPercent)}%` }}
              />
            </div>

            {/* Time Remaining */}
            {isTransferring && (
              <div className="text-[11px] text-blue-200/60 font-medium text-right">
                {isAr
                  ? `الوقت المتبقي التقريبي: ${activeTransfer.timeRemainingSeconds} ثانية`
                  : `Estimated time remaining: ${activeTransfer.timeRemainingSeconds}s`}
              </div>
            )}
          </div>

          {/* Currently processing file */}
          {isTransferring && activeTransfer.currentFileName && (
            <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs text-blue-200/60 font-medium">
              <span className="truncate max-w-[240px] text-white font-semibold">
                {activeTransfer.currentFileName}
              </span>
              <span className="font-mono text-white/50">
                ({activeTransfer.currentFileIndex + 1}/{activeTransfer.items.length})
              </span>
            </div>
          )}

        </div>

        {/* Item Breakdown List */}
        <div className="space-y-2">
          <div className="text-xs font-bold text-white/70 uppercase tracking-wider">
            {isAr ? 'ملفات الحزمة المنقولة:' : 'Package Files Transferred:'}
          </div>
          
          <div className="max-h-48 overflow-y-auto space-y-2 pr-1">
            {activeTransfer.items.map((item, idx) => {
              const isDone = isCompleted || idx < activeTransfer.currentFileIndex;
              const isCurrent = isTransferring && idx === activeTransfer.currentFileIndex;
              const isApk = item.category === 'apk';

              return (
                <div
                  key={item.id || idx}
                  className={`p-3.5 rounded-2xl border flex items-center justify-between transition-all backdrop-blur-md ${
                    isCurrent
                      ? 'bg-blue-500/20 border-blue-400/50 ring-1 ring-blue-400/30'
                      : 'bg-white/5 border-white/10'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-xs font-bold shadow-inner"
                      style={{ backgroundColor: item.apkMetadata?.iconBgColor || (isApk ? '#0d9488' : '#2563eb') }}
                    >
                      {isApk ? 'APK' : <FileText className="w-4 h-4" />}
                    </div>
                    <div>
                      <h5 className="text-xs font-bold text-white truncate max-w-[180px] sm:max-w-[260px]">
                        {item.apkMetadata?.appName || item.name}
                      </h5>
                      <p className="text-[11px] text-white/50 font-mono">
                        {formatBytes(item.size)} {isApk && `• ${item.apkMetadata?.versionName}`}
                      </p>
                    </div>
                  </div>

                  {/* Individual Download / Status Action */}
                  <div className="flex items-center gap-2">
                    {isDone ? (
                      <a
                        href={item.downloadUrl || `/api/transfer/download/${item.id}`}
                        download={item.name}
                        className="px-3 py-1.5 rounded-full bg-teal-500/20 hover:bg-teal-500 border border-teal-400/30 text-teal-300 hover:text-slate-950 text-xs font-bold transition-all flex items-center gap-1 shadow-sm"
                        title={isAr ? 'حفظ / تنزيل الملف' : 'Download / Save'}
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">{isApk ? (isAr ? 'تثبيت APK' : 'Save APK') : (isAr ? 'حفظ' : 'Save')}</span>
                      </a>
                    ) : isCurrent ? (
                      <div className="text-xs font-bold text-teal-300 animate-pulse flex items-center gap-1">
                        <Zap className="w-3.5 h-3.5" />
                        <span>{isAr ? 'جارٍ النقل' : 'Sending'}</span>
                      </div>
                    ) : (
                      <span className="text-[10px] text-white/40">
                        {isAr ? 'في الانتظار' : 'Pending'}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Action Controls */}
        <div className="pt-2 flex flex-wrap gap-3">
          {isTransferring ? (
            <button
              onClick={cancelActiveTransfer}
              className="w-full py-3.5 rounded-full bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-300 text-xs font-bold transition-all backdrop-blur-md"
            >
              {isAr ? 'إلغاء عملية النقل' : 'Cancel Transfer'}
            </button>
          ) : isCompleted ? (
            <div className="flex flex-col sm:flex-row gap-2.5 w-full">
              <a
                href={`/api/transfer/zip/${activeTransfer.id}`}
                download={`QuickDrop_${activeTransfer.id}.zip`}
                className="flex-1 py-3.5 rounded-full bg-gradient-to-r from-blue-500 to-teal-500 hover:from-blue-400 hover:to-teal-400 text-white text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-500/25"
              >
                <Archive className="w-4 h-4" />
                <span>{isAr ? 'تنزيل جميع الملفات كـ ZIP' : 'Download All as ZIP'}</span>
              </a>

              <button
                onClick={cancelActiveTransfer}
                className="flex-1 py-3.5 rounded-full bg-white/10 hover:bg-white/15 text-white text-xs font-bold transition-all border border-white/10"
              >
                {isAr ? 'تم / إغلاق' : 'Done / Close'}
              </button>
            </div>
          ) : (
            <button
              onClick={cancelActiveTransfer}
              className="w-full py-3.5 rounded-full bg-white/10 hover:bg-white/15 text-white text-xs font-bold transition-all border border-white/10"
            >
              {isAr ? 'إغلاق' : 'Close'}
            </button>
          )}
        </div>

      </div>
    </div>
  );
};
