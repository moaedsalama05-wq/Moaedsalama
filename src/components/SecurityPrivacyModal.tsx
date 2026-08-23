import React from 'react';
import { 
  ShieldCheck, Zap, Ban, Lock, ServerOff, CheckCircle2, 
  EyeOff, Cpu, Wifi, Sparkles, X, FileCheck, Award
} from 'lucide-react';
import { useTransfer } from '../context/TransferContext';

interface SecurityPrivacyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SecurityPrivacyModal: React.FC<SecurityPrivacyModalProps> = ({ isOpen, onClose }) => {
  const { language, turboMode, setTurboMode } = useTransfer();
  const isAr = language === 'ar';

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-[#070e22]/85 backdrop-blur-2xl z-50 flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-[#0b1739]/95 border border-blue-500/25 rounded-[32px] max-w-2xl w-full p-6 sm:p-8 shadow-2xl space-y-6 relative overflow-hidden my-auto text-white">
        
        {/* Ambient Top Glow */}
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-blue-500 via-teal-400 to-indigo-500 shadow-[0_0_20px_rgba(59,130,246,0.6)]" />

        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-13 h-13 rounded-2xl bg-gradient-to-br from-blue-600 via-blue-500 to-teal-500 p-0.5 shadow-lg shadow-blue-500/30">
              <div className="w-full h-full rounded-[14px] bg-[#070e22] flex items-center justify-center text-teal-300">
                <ShieldCheck className="w-7 h-7 animate-pulse" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-xl font-bold tracking-tight text-white">
                  {isAr ? 'ضمان الأمان والسرعة وخلو الإعلانات' : 'Security, Speed & Zero-Ads Guarantee'}
                </h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-500/20 text-teal-300 border border-teal-400/30 font-mono">
                  100% VERIFIED
                </span>
              </div>
              <p className="text-xs text-blue-200/70 font-medium mt-0.5">
                {isAr
                  ? 'تطبيق SHAREIT SPEED مصمم بأعلى معايير الخصوصية والأداء النظيف بدون أي إعلانات أو خوادم خارجية.'
                  : 'SHAREIT SPEED is engineered with the highest privacy standards and zero external telemetry.'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2.5 rounded-full bg-white/5 hover:bg-white/15 text-white/60 hover:text-white transition-all border border-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 3 Core Pillars Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          
          {/* 1. Zero Ads */}
          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2.5 relative overflow-hidden backdrop-blur-md">
            <div className="w-10 h-10 rounded-xl bg-teal-500/20 border border-teal-400/30 flex items-center justify-center text-teal-300">
              <Ban className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-bold text-white">
              {isAr ? 'خالٍ 100% من الإعلانات' : '100% Ad-Free'}
            </h4>
            <p className="text-xs text-blue-200/70 leading-relaxed font-medium">
              {isAr
                ? 'لا إعلانات، لا نوافذ منبثقة مزعجة، لا تعقب، ولا جمع لأي بيانات شخصية.'
                : 'Zero banner ads, zero pop-ups, zero tracking scripts, and no analytics bloatware.'}
            </p>
          </div>

          {/* 2. Top Speed & 0 Data */}
          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2.5 relative overflow-hidden backdrop-blur-md">
            <div className="w-10 h-10 rounded-xl bg-blue-500/20 border border-blue-400/30 flex items-center justify-center text-blue-300">
              <Zap className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-bold text-white">
              {isAr ? 'سرعة قصوى (توربو)' : 'Ultra Fast Turbo'}
            </h4>
            <p className="text-xs text-blue-200/70 leading-relaxed font-medium">
              {isAr
                ? 'نقل مباشر عبر الواي فاي المباشر ونقطة الاتصال بسرعة تصل إلى 150 ميجابايت/ثانية.'
                : 'Direct P2P Wi-Fi transfer engine delivering transfer speeds up to 150 MB/s.'}
            </p>
          </div>

          {/* 3. Secure & Private */}
          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2.5 relative overflow-hidden backdrop-blur-md">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-indigo-300">
              <Lock className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-bold text-white">
              {isAr ? 'أمان وتشفير محلي' : 'Local Encryption'}
            </h4>
            <p className="text-xs text-blue-200/70 leading-relaxed font-medium">
              {isAr
                ? 'نقل محلي مباشر بين الأجهزة دون المرور عبر الإنترنت أو التخزين السحابي الخارجي.'
                : 'All transfers stay strictly inside your local network. No cloud intermediary.'}
            </p>
          </div>

        </div>

        {/* Security & Speed Checklist Details */}
        <div className="p-5 rounded-2xl bg-black/30 border border-white/10 space-y-3 backdrop-blur-md">
          <div className="text-xs font-bold text-blue-200 uppercase tracking-wider flex items-center gap-2">
            <FileCheck className="w-4 h-4 text-teal-300" />
            <span>{isAr ? 'المواصفات الأمنية والتقنية المعتمدة:' : 'Certified Security & Technical Specifications:'}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            <div className="flex items-center gap-2 text-white/90">
              <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0" />
              <span>{isAr ? 'فحص تلقائي لتوقيع تطبيقات الآندرويد (APK Integrity)' : 'Automatic Android APK signature & hash check'}</span>
            </div>
            <div className="flex items-center gap-2 text-white/90">
              <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0" />
              <span>{isAr ? 'تشفير ومصادقة P2P بدون وسيط سحابي' : 'End-to-End Local P2P Authentication'}</span>
            </div>
            <div className="flex items-center gap-2 text-white/90">
              <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0" />
              <span>{isAr ? 'استهلاك 0 ميجابايت من باقة الإنترنت للهاتف' : '0 MB Cellular Internet Data Used'}</span>
            </div>
            <div className="flex items-center gap-2 text-white/90">
              <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0" />
              <span>{isAr ? 'عزل كامل ضد الفيروسات والبرمجيات المشبوهة' : 'Zero Malware & Sandboxed Transmission'}</span>
            </div>
          </div>
        </div>

        {/* Turbo Mode Acceleration Toggle */}
        <div className="p-4 rounded-2xl bg-blue-950/40 border border-blue-500/20 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-300 flex items-center justify-center border border-blue-400/30">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-white flex items-center gap-2">
                <span>{isAr ? 'محرك التوربو فائق السرعة (Turbo 5GHz Multi-Stream)' : 'Turbo 5GHz Multi-Stream Accelerator'}</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-teal-500/20 text-teal-300 font-mono font-bold">
                  {turboMode ? (isAr ? 'مُفعّل (نشط)' : 'ACTIVE') : (isAr ? 'متوقف' : 'OFF')}
                </span>
              </div>
              <p className="text-xs text-blue-200/60 font-medium">
                {isAr ? 'يضاعف سرعة نقل ملفات الـ APK والوسائط الكبيرة بتقنية التدفق المتعدد.' : 'Maximizes throughput for large APKs and videos using multi-channel buffer chunks.'}
              </p>
            </div>
          </div>

          <label className="relative inline-flex items-center cursor-pointer shrink-0">
            <input 
              type="checkbox" 
              checked={turboMode} 
              onChange={(e) => setTurboMode(e.target.checked)} 
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-white/20 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-gradient-to-r peer-checked:from-blue-500 peer-checked:to-teal-400"></div>
          </label>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between pt-2 border-t border-white/10">
          <div className="flex items-center gap-2 text-xs text-teal-300 font-bold">
            <Award className="w-4 h-4" />
            <span>{isAr ? 'تطبيق معتمد: نظيف، سريع، آمن' : 'Certified: Clean, Ultra-Fast & Safe'}</span>
          </div>

          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-full bg-gradient-to-r from-blue-500 to-teal-500 hover:from-blue-400 hover:to-teal-400 text-white text-xs font-bold transition-all shadow-lg shadow-blue-500/25 active:scale-95"
          >
            {isAr ? 'إغلاق ومتابعة النقل' : 'Close & Continue'}
          </button>
        </div>

      </div>
    </div>
  );
};
