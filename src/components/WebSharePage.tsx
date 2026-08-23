import React, { useState, useEffect } from 'react';
import { Download, Archive, Smartphone, FileText, CheckCircle2, ShieldCheck, Zap, ArrowLeft, RefreshCw } from 'lucide-react';
import { formatBytes } from '../utils/fileHelpers';

interface WebSharePageProps {
  sessionId: string;
  onBackToApp: () => void;
}

export const WebSharePage: React.FC<WebSharePageProps> = ({ sessionId, onBackToApp }) => {
  const [sessionData, setSessionData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/transfer/session/${sessionId}`)
      .then(res => {
        if (!res.ok) throw new Error('Session not found or expired');
        return res.json();
      })
      .then(data => {
        setSessionData(data);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, [sessionId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-4">
        <RefreshCw className="w-10 h-10 text-emerald-400 animate-spin mb-4" />
        <p className="text-sm text-slate-300 font-semibold">جارٍ جلب الملفات وتطبيقات الآندرويد عبر الواي فاي...</p>
      </div>
    );
  }

  if (error || !sessionData) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-4 text-center">
        <div className="p-6 bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full space-y-4">
          <div className="w-12 h-12 rounded-full bg-rose-500/20 text-rose-400 flex items-center justify-center mx-auto">
            !
          </div>
          <h3 className="text-lg font-bold text-white">جلسة النقل غير متوفرة أو انتهت صلاحيتها</h3>
          <p className="text-xs text-slate-400">تأكد من بقاء جهاز المرسل متصلاً بنفس شبكة الواي فاي</p>
          <button
            onClick={onBackToApp}
            className="px-6 py-2.5 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-xl"
          >
            العودة للرئيسية
          </button>
        </div>
      </div>
    );
  }

  const { session, files } = sessionData;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-6 flex flex-col items-center justify-center">
      <div className="max-w-xl w-full bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl">
        
        {/* Top Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Zap className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-black text-white">
                تنزيل الملفات وتطبيقات الآندرويد
              </h2>
              <p className="text-xs text-slate-400 font-mono">
                رمز الجلسة: #{session.pinCode}
              </p>
            </div>
          </div>

          <button
            onClick={onBackToApp}
            className="text-xs text-slate-400 hover:text-white flex items-center gap-1 bg-slate-800 px-3 py-1.5 rounded-xl"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>الرئيسية</span>
          </button>
        </div>

        {/* Total stats */}
        <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 block">إجمالي حجم الحزمة</span>
            <span className="text-lg font-black text-emerald-400 font-mono">{formatBytes(session.totalSize)}</span>
          </div>
          <a
            href={`/api/transfer/zip/${sessionId}`}
            download={`QuickDrop_${sessionId}.zip`}
            className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black rounded-xl flex items-center gap-2 shadow-lg shadow-emerald-500/20"
          >
            <Archive className="w-4 h-4" />
            <span>تنزيل الكل (ZIP)</span>
          </a>
        </div>

        {/* Files list */}
        <div className="space-y-2">
          <span className="text-xs font-bold text-slate-300">الملفات المتاحة للتحميل ({files.length}):</span>
          
          <div className="max-h-64 overflow-y-auto space-y-2 pr-1">
            {files.map((file: any) => {
              const isApk = file.category === 'apk' || file.name.endsWith('.apk');
              return (
                <div
                  key={file.id}
                  className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-700 flex items-center justify-center text-emerald-400 font-bold text-xs shrink-0">
                      {isApk ? 'APK' : <FileText className="w-5 h-5 text-slate-400" />}
                    </div>
                    <div className="truncate">
                      <h4 className="text-xs font-bold text-white truncate">
                        {file.apkMetadata?.appName || file.name}
                      </h4>
                      <p className="text-[11px] text-slate-400 font-mono">
                        {formatBytes(file.size)} {isApk && file.apkMetadata?.versionName && `• ${file.apkMetadata.versionName}`}
                      </p>
                    </div>
                  </div>

                  <a
                    href={file.downloadUrl || `/api/transfer/download/${file.id}`}
                    download={file.name}
                    className="px-3 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold flex items-center gap-1.5 shrink-0 shadow-md"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{isApk ? 'تثبيت APK' : 'تنزيل'}</span>
                  </a>
                </div>
              );
            })}
          </div>
        </div>

        {/* Safety Note */}
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-center gap-2.5 text-xs text-slate-300">
          <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
          <span>تم النقل مباشرة عبر شبكة الواي فاي المحلية بسرعة كاملة بدون استخدام بيانات الهاتف.</span>
        </div>

      </div>
    </div>
  );
};
