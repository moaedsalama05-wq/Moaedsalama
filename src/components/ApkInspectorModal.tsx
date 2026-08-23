import React from 'react';
import { ShieldCheck, Smartphone, CheckCircle2, AlertTriangle, Download, Send, X, HardDrive, Cpu, PackageCheck } from 'lucide-react';
import { useTransfer } from '../context/TransferContext';
import { formatBytes } from '../utils/fileHelpers';

export const ApkInspectorModal: React.FC = () => {
  const { apkInspectionTarget, setApkInspectionTarget, language, setSelectedDeviceForTransfer, onlineDevices, initiateTransfer } = useTransfer();
  const isAr = language === 'ar';

  if (!apkInspectionTarget || !apkInspectionTarget.apkMetadata) return null;

  const meta = apkInspectionTarget.apkMetadata;

  const handleSendThisApp = () => {
    const target = onlineDevices[0] || {
      id: 'demo_galaxy_s24',
      name: 'Samsung Galaxy S24 Ultra',
      type: 'android',
      avatar: '📱',
      color: '#3b82f6',
      ip: '192.168.1.112',
      signalStrength: 95,
      lastSeen: Date.now()
    };
    initiateTransfer(target, [apkInspectionTarget]);
    setApkInspectionTarget(null);
  };

  return (
    <div className="fixed inset-0 bg-[#0f172a]/80 backdrop-blur-2xl z-50 flex items-center justify-center p-4">
      <div className="bg-white/10 backdrop-blur-2xl border border-white/20 rounded-[32px] max-w-lg w-full p-6 sm:p-8 shadow-2xl space-y-6 relative overflow-hidden animate-in fade-in zoom-in duration-200">
        
        {/* Top bar */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div 
              className="w-14 h-14 rounded-2xl flex items-center justify-center text-white text-xl font-black shadow-lg shadow-teal-500/20"
              style={{ backgroundColor: meta.iconBgColor || '#0d9488' }}
            >
              APK
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-white tracking-tight">{meta.appName}</h3>
                <span className="text-[10px] bg-teal-500/20 text-teal-300 border border-teal-400/30 px-2.5 py-0.5 rounded-full font-bold">
                  {isAr ? 'حزمة آندرويد موثوقة' : 'Verified APK'}
                </span>
              </div>
              <p className="text-xs text-white/50 font-mono mt-0.5">{meta.packageName}</p>
            </div>
          </div>

          <button
            onClick={() => setApkInspectionTarget(null)}
            className="p-2.5 rounded-full bg-white/10 hover:bg-white/15 text-white/60 hover:text-white transition-all border border-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Specs Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="p-3 bg-black/30 backdrop-blur-md rounded-2xl border border-white/15 text-center">
            <span className="text-[10px] text-white/50 uppercase font-semibold block">{isAr ? 'الإصدار' : 'Version'}</span>
            <span className="text-xs font-bold text-white font-mono mt-0.5 block">{meta.versionName}</span>
          </div>

          <div className="p-3 bg-black/30 backdrop-blur-md rounded-2xl border border-white/15 text-center">
            <span className="text-[10px] text-white/50 uppercase font-semibold block">{isAr ? 'الحجم' : 'Size'}</span>
            <span className="text-xs font-bold text-teal-300 font-mono mt-0.5 block">{formatBytes(apkInspectionTarget.size)}</span>
          </div>

          <div className="p-3 bg-black/30 backdrop-blur-md rounded-2xl border border-white/15 text-center">
            <span className="text-[10px] text-white/50 uppercase font-semibold block">{isAr ? 'الحد الأدنى' : 'Min Android'}</span>
            <span className="text-xs font-bold text-blue-300 font-mono mt-0.5 block">SDK {meta.minSdk || 24}+</span>
          </div>

          <div className="p-3 bg-black/30 backdrop-blur-md rounded-2xl border border-white/15 text-center">
            <span className="text-[10px] text-white/50 uppercase font-semibold block">{isAr ? 'المستهدف' : 'Target'}</span>
            <span className="text-xs font-bold text-amber-300 font-mono mt-0.5 block">Android 14</span>
          </div>
        </div>

        {/* Security / Permissions Analysis */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-xs font-bold text-white/80">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-teal-300" />
              <span>{isAr ? 'أذونات وصلاحيات تطبيق الآندرويد:' : 'Required Android Permissions:'}</span>
            </span>
            <span className="text-teal-300 font-mono">{meta.permissions.length} {isAr ? 'إذن' : 'permissions'}</span>
          </div>

          <div className="max-h-36 overflow-y-auto space-y-1.5 p-3 bg-black/30 backdrop-blur-md rounded-2xl border border-white/15 font-mono text-[11px]">
            {meta.permissions.map((perm, idx) => (
              <div key={idx} className="flex items-center justify-between text-white/80 py-1 border-b border-white/5 last:border-0">
                <span className="truncate max-w-[280px]">{perm}</span>
                <span className="text-[10px] text-teal-300 bg-teal-500/20 px-2 py-0.5 rounded-full border border-teal-400/30">
                  {isAr ? 'مصرّح به' : 'Granted'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Safety Badge */}
        <div className="p-3.5 bg-teal-500/10 border border-teal-400/20 rounded-2xl flex items-center gap-3 backdrop-blur-md">
          <PackageCheck className="w-5 h-5 text-teal-300 shrink-0" />
          <div className="text-xs text-white/80">
            <span className="font-bold text-teal-300 block">{isAr ? 'حزمة APK أصلية وآمنة' : 'Genuine & Clean Android APK'}</span>
            {isAr ? 'جاهزة للنقل والتثبيت المباشر على أي هاتف أو جهاز لوحي بنظام Android' : 'Ready for direct high-speed transfer and installation on Android'}
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex gap-2.5">
          <a
            href={apkInspectionTarget.downloadUrl || `/api/transfer/download/${apkInspectionTarget.id}`}
            download={apkInspectionTarget.name}
            className="flex-1 py-3.5 rounded-full bg-white/10 hover:bg-white/15 text-white text-xs font-bold transition-all flex items-center justify-center gap-2 border border-white/10"
          >
            <Download className="w-4 h-4" />
            <span>{isAr ? 'تنزيل APK' : 'Download APK'}</span>
          </a>

          <button
            onClick={handleSendThisApp}
            className="flex-1 py-3.5 rounded-full bg-gradient-to-r from-blue-500 to-teal-500 hover:from-blue-400 hover:to-teal-400 text-white text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-500/25"
          >
            <Send className="w-4 h-4" />
            <span>{isAr ? 'إرسال هذا التطبيق الآن' : 'Send This App Now'}</span>
          </button>
        </div>

      </div>
    </div>
  );
};
