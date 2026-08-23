import React, { useState, useEffect } from 'react';
import { 
  X, Smartphone, Monitor, Apple, Download, QrCode, 
  Check, Copy, Sparkles, ExternalLink, ShieldCheck, Zap, ArrowRight, Share2
} from 'lucide-react';
import QRCode from 'qrcode';
import { useTransfer } from '../context/TransferContext';

interface InstallAppModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const InstallAppModal: React.FC<InstallAppModalProps> = ({ isOpen, onClose }) => {
  const { language } = useTransfer();
  const isAr = language === 'ar';
  
  const [activePlatform, setActivePlatform] = useState<'android' | 'pc' | 'ios' | 'source'>('android');
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstallable, setIsInstallable] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);

  // App live URL
  const appUrl = typeof window !== 'undefined' ? window.location.origin : 'https://ais-pre-y5qkomxhshnsnnyfcm74rl-117955535265.us-west2.run.app';

  useEffect(() => {
    // Generate QR code for mobile scanning
    QRCode.toDataURL(appUrl, {
      width: 260,
      margin: 2,
      color: {
        dark: '#030712',
        light: '#ffffff'
      }
    }).then(url => {
      setQrDataUrl(url);
    }).catch(() => {});

    // Listen for PWA install prompt
    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setIsInstallable(true);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, [appUrl]);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setIsInstalled(true);
      }
      setDeferredPrompt(null);
    } else {
      // Fallback instruction
      alert(
        isAr
          ? 'لتثبيت التطبيق على جهازك: اضغط على زر القائمة (⋮) في المتصفح، ثم اختر "تثبيت التطبيق" أو "إضافة إلى الشاشة الرئيسية".'
          : 'To install the app: Click the browser menu (⋮) and select "Install App" or "Add to Home Screen".'
      );
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(appUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl animate-fadeIn">
      <div 
        dir={isAr ? 'rtl' : 'ltr'}
        className="relative w-full max-w-2xl bg-gradient-to-b from-[#0e172e] to-[#080d1d] border border-blue-500/30 rounded-3xl p-6 sm:p-8 shadow-2xl shadow-blue-900/40 text-white overflow-hidden max-h-[90vh] flex flex-col"
      >
        {/* Background glow effects */}
        <div className="absolute -top-24 -right-24 w-60 h-60 bg-blue-600/30 rounded-full blur-[90px] pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-60 h-60 bg-indigo-600/25 rounded-full blur-[90px] pointer-events-none" />

        {/* Header */}
        <div className="flex items-center justify-between pb-5 border-b border-white/10 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-teal-400 p-0.5 shadow-lg shadow-blue-500/30">
              <div className="w-full h-full bg-[#091124] rounded-[14px] flex items-center justify-center">
                <Download className="w-6 h-6 text-teal-400 animate-bounce" />
              </div>
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
                <span>{isAr ? 'تحميل وتثبيت التطبيق' : 'Download & Install App'}</span>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-teal-500/20 text-teal-300 border border-teal-500/30">
                  {isAr ? 'مجاني وبدون إنترنت' : 'Free & Offline'}
                </span>
              </h2>
              <p className="text-xs text-blue-200/70 mt-0.5">
                {isAr 
                  ? 'ثبّت التطبيق على هاتفك أو كمبيوترك ليعمل كتطبيق مستقل بدون إعلانات وبسرعة خيالية'
                  : 'Install the app directly on your phone or PC as a standalone app with zero ads'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto py-5 space-y-6 flex-1 pr-1 custom-scrollbar">
          
          {/* Main Action: Instant Install Banner */}
          <div className="bg-gradient-to-r from-blue-600/30 via-indigo-600/20 to-teal-600/30 border border-blue-400/40 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-lg shadow-blue-950/50">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-blue-500/30 border border-blue-400/40 flex items-center justify-center shrink-0">
                <Sparkles className="w-6 h-6 text-teal-300 animate-spin-slow" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">
                  {isAr ? 'تثبيت فوري على هذا الجهاز' : 'Instant 1-Click Install'}
                </h3>
                <p className="text-xs text-blue-200/80">
                  {isAr 
                    ? 'يعمل مباشرة بدون متجر تطبيقات، وبدون استهلاك للذاكرة'
                    : 'Installs directly as a lightweight app on your home screen or desktop'}
                </p>
              </div>
            </div>

            <button
              onClick={handleInstallClick}
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-500 to-teal-400 hover:from-blue-600 hover:to-teal-500 text-slate-950 font-black text-sm shadow-lg shadow-teal-500/30 transition-all flex items-center justify-center gap-2 group shrink-0"
            >
              <Download className="w-4 h-4 group-hover:-translate-y-0.5 transition-transform text-slate-950" />
              <span>{isInstalled ? (isAr ? 'التطبيق مُثبّت بنجاح ✓' : 'App Installed ✓') : (isAr ? 'تثبيت التطبيق الآن' : 'Install App Now')}</span>
            </button>
          </div>

          {/* Platform Tabs */}
          <div>
            <div className="flex items-center gap-2 p-1.5 bg-white/5 rounded-2xl border border-white/10 mb-4 overflow-x-auto">
              <button
                onClick={() => setActivePlatform('android')}
                className={`flex-1 min-w-[120px] py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                  activePlatform === 'android'
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                    : 'text-white/60 hover:text-white hover:bg-white/5'
                }`}
              >
                <Smartphone className="w-4 h-4 text-green-400" />
                <span>{isAr ? 'هواتف أندرويد (APK)' : 'Android (APK/PWA)'}</span>
              </button>

              <button
                onClick={() => setActivePlatform('pc')}
                className={`flex-1 min-w-[110px] py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                  activePlatform === 'pc'
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                    : 'text-white/60 hover:text-white hover:bg-white/5'
                }`}
              >
                <Monitor className="w-4 h-4 text-blue-400" />
                <span>{isAr ? 'الكمبيوتر (PC/Mac)' : 'PC / Windows / Mac'}</span>
              </button>

              <button
                onClick={() => setActivePlatform('ios')}
                className={`flex-1 min-w-[100px] py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                  activePlatform === 'ios'
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                    : 'text-white/60 hover:text-white hover:bg-white/5'
                }`}
              >
                <Apple className="w-4 h-4 text-slate-300" />
                <span>iPhone / iPad</span>
              </button>

              <button
                onClick={() => setActivePlatform('source')}
                className={`flex-1 min-w-[110px] py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                  activePlatform === 'source'
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                    : 'text-white/60 hover:text-white hover:bg-white/5'
                }`}
              >
                <Download className="w-4 h-4 text-yellow-400" />
                <span>{isAr ? 'الكود المصدري ZIP' : 'Source Code ZIP'}</span>
              </button>
            </div>

            {/* Platform Instructions */}
            <div className="bg-white/5 rounded-2xl border border-white/10 p-5">
              
              {/* Android Instructions */}
              {activePlatform === 'android' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-sm text-teal-300 flex items-center gap-2">
                      <Smartphone className="w-4 h-4 text-green-400" />
                      <span>{isAr ? 'طريقة تثبيت التطبيق على هاتف أندرويد:' : 'How to install on Android:'}</span>
                    </h4>
                    <span className="text-[11px] bg-green-500/20 text-green-300 border border-green-500/30 px-2.5 py-0.5 rounded-full">
                      {isAr ? 'أسرع من متجر Play' : 'Instant Web APK'}
                    </span>
                  </div>

                  <ol className="space-y-2.5 text-xs text-blue-100/90 list-decimal list-inside">
                    <li className="p-2.5 bg-black/20 rounded-xl border border-white/5">
                      <strong className="text-white">{isAr ? 'الخطوة 1: ' : 'Step 1: '}</strong>
                      {isAr ? 'امسح رمز QR أدناه أو افتح هذا الرابط في متصفح Chrome على هاتفك.' : 'Scan the QR code below or open this link in Chrome on your phone.'}
                    </li>
                    <li className="p-2.5 bg-black/20 rounded-xl border border-white/5">
                      <strong className="text-white">{isAr ? 'الخطوة 2: ' : 'Step 2: '}</strong>
                      {isAr ? 'اضغط على زر القائمة (⋮) أعلى يمين متصفح Chrome.' : 'Tap the menu button (⋮) at the top right of Chrome.'}
                    </li>
                    <li className="p-2.5 bg-black/20 rounded-xl border border-white/5">
                      <strong className="text-white">{isAr ? 'الخطوة 3: ' : 'Step 3: '}</strong>
                      {isAr ? 'اختر ' : 'Select '}
                      <span className="text-teal-300 font-bold">"{isAr ? 'تثبيت التطبيق' : 'Install App'}"</span>
                      {isAr ? ' أو ' : ' or '}
                      <span className="text-teal-300 font-bold">"{isAr ? 'إضافة إلى الشاشة الرئيسية' : 'Add to Home Screen'}"</span>.
                    </li>
                    <li className="p-2.5 bg-black/20 rounded-xl border border-white/5">
                      <strong className="text-white">{isAr ? 'الخطوة 4: ' : 'Step 4: '}</strong>
                      {isAr ? 'سيظهر رمز التطبيق SHAREIT SPEED على شاشة هاتفك الرئيسية، ويمكنك فتحه واستخدامه بدون إنترنت وبأقصى سرعة نقل!' : 'The SHAREIT SPEED app icon will appear on your phone home screen ready for offline ultra-fast sharing!'}
                    </li>
                  </ol>
                </div>
              )}

              {/* PC / Windows Instructions */}
              {activePlatform === 'pc' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-sm text-teal-300 flex items-center gap-2">
                      <Monitor className="w-4 h-4 text-blue-400" />
                      <span>{isAr ? 'طريقة تثبيت التطبيق على الكمبيوتر (Windows / Mac):' : 'How to install on Windows/Mac PC:'}</span>
                    </h4>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="p-3 bg-black/30 rounded-xl border border-white/10">
                      <h5 className="font-bold text-white mb-1.5 flex items-center gap-1.5">
                        <span className="w-5 h-5 rounded-full bg-blue-500/30 text-blue-300 flex items-center justify-center text-[10px]">1</span>
                        <span>{isAr ? 'عبر متصفح Chrome أو Edge' : 'Via Chrome or Edge'}</span>
                      </h5>
                      <p className="text-blue-200/70 text-[11px] leading-relaxed">
                        {isAr 
                          ? 'اضغط على أيقونة التثبيت ⊕ الظاهرة في أقصى يمين شريط العنوان (URL bar)، ثم اختر "تثبيت".'
                          : 'Click the install icon ⊕ on the far right of the address bar, then click "Install".'}
                      </p>
                    </div>

                    <div className="p-3 bg-black/30 rounded-xl border border-white/10">
                      <h5 className="font-bold text-white mb-1.5 flex items-center gap-1.5">
                        <span className="w-5 h-5 rounded-full bg-blue-500/30 text-blue-300 flex items-center justify-center text-[10px]">2</span>
                        <span>{isAr ? 'فتح كنافذة مستقلة' : 'Standalone Window'}</span>
                      </h5>
                      <p className="text-blue-200/70 text-[11px] leading-relaxed">
                        {isAr 
                          ? 'سيعمل كبرنامج منفصل على شريط المهام مع إمكانية سحب وإفلات الملفات بسرعة خارقة.'
                          : 'Launches as an independent desktop app with full drag-and-drop support.'}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* iOS Instructions */}
              {activePlatform === 'ios' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-sm text-teal-300 flex items-center gap-2">
                      <Apple className="w-4 h-4 text-slate-300" />
                      <span>{isAr ? 'طريقة التثبيت على iPhone و iPad:' : 'How to install on iPhone & iPad:'}</span>
                    </h4>
                  </div>

                  <ol className="space-y-2 text-xs text-blue-100/90 list-decimal list-inside">
                    <li className="p-2.5 bg-black/20 rounded-xl border border-white/5">
                      {isAr ? 'افتح هذا الرابط في متصفح ' : 'Open this link in '}
                      <strong className="text-white">Safari</strong>.
                    </li>
                    <li className="p-2.5 bg-black/20 rounded-xl border border-white/5">
                      {isAr ? 'اضغط على زر المشاركة ' : 'Tap the Share button '}
                      <Share2 className="w-3.5 h-3.5 inline mx-1 text-blue-400" />
                      {isAr ? 'في شريط أدوات Safari.' : 'in the Safari toolbar.'}
                    </li>
                    <li className="p-2.5 bg-black/20 rounded-xl border border-white/5">
                      {isAr ? 'مرر للأسفل واختر ' : 'Scroll down and select '}
                      <span className="text-teal-300 font-bold">"{isAr ? 'إضافة إلى الشاشة الرئيسية' : 'Add to Home Screen'}"</span>.
                    </li>
                  </ol>
                </div>
              )}

              {/* Source Code ZIP Instructions */}
              {activePlatform === 'source' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-sm text-teal-300 flex items-center gap-2">
                      <Download className="w-4 h-4 text-yellow-400" />
                      <span>{isAr ? 'تحميل الكود المصدري والمشروع بالكامل:' : 'Download Source Code & Project:'}</span>
                    </h4>
                  </div>

                  <p className="text-xs text-blue-200/80 leading-relaxed">
                    {isAr 
                      ? 'يمكنك تنزيل الكود المصدري بالكامل للمشروع (Full Stack React + Express + WebSocket) لتشغيله محلياً أو تصديره إلى GitHub أو تحويله إلى حزمة APK أصلية باستخدام Capacitor/Cordova.'
                      : 'You can export the entire full-stack project (React + Express + WebSocket) to run locally, export to GitHub, or build a native APK using Capacitor/Cordova.'}
                  </p>

                  <div className="p-3 bg-blue-900/30 rounded-xl border border-blue-500/20 text-xs text-blue-200 space-y-1">
                    <div className="font-bold text-white flex items-center gap-2">
                      <Check className="w-4 h-4 text-teal-400" />
                      <span>{isAr ? 'طريقة التنزيل عبر منصة AI Studio:' : 'Export via AI Studio Platform:'}</span>
                    </div>
                    <p className="text-[11px] text-blue-300/80">
                      {isAr 
                        ? 'اضغط على زر القائمة أو الإعدادات أعلى شاشة AI Studio ثم اختر "Export to GitHub" أو "Download ZIP" لتنزيل ملفات التطبيق كاملة.'
                        : 'Click the Settings/Menu icon at the top of AI Studio and select "Export to GitHub" or "Download ZIP".'}
                    </p>
                  </div>
                </div>
              )}

            </div>
          </div>

          {/* QR Code & Direct Link Box */}
          <div className="bg-gradient-to-b from-blue-950/60 to-slate-950/80 border border-blue-500/20 rounded-2xl p-5 flex flex-col sm:flex-row items-center gap-5">
            {qrDataUrl && (
              <div className="p-2 bg-white rounded-2xl shadow-xl shadow-black/40 shrink-0">
                <img src={qrDataUrl} alt="App QR Code" className="w-32 h-32 object-contain rounded-lg" />
              </div>
            )}

            <div className="flex-1 space-y-3 w-full text-center sm:text-start">
              <div>
                <h4 className="text-sm font-bold text-white flex items-center justify-center sm:justify-start gap-1.5">
                  <QrCode className="w-4 h-4 text-teal-400" />
                  <span>{isAr ? 'امسح الكود بكاميرا هاتفك' : 'Scan with your Phone Camera'}</span>
                </h4>
                <p className="text-xs text-blue-200/70 mt-1">
                  {isAr 
                    ? 'افتح كاميرا أي هاتف أندرويد أو آيفون ووجهها نحو الرمز لفتح التطبيق وتثبيته مباشرة.'
                    : 'Point your camera to instantly open and install the app on any device.'}
                </p>
              </div>

              {/* Copy URL bar */}
              <div className="flex items-center gap-2 bg-black/40 border border-white/10 rounded-xl p-1.5">
                <input
                  type="text"
                  readOnly
                  value={appUrl}
                  className="bg-transparent text-xs text-blue-300 font-mono flex-1 px-2 outline-none select-all truncate"
                />
                <button
                  onClick={handleCopyLink}
                  className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all flex items-center gap-1.5 shrink-0"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-teal-300" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? (isAr ? 'تم النسخ!' : 'Copied!') : (isAr ? 'نسخ الرابط' : 'Copy')}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Security & Zero Ads Guarantee */}
          <div className="flex items-center justify-between text-xs text-blue-200/60 px-2">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-teal-400" />
              <span>{isAr ? 'تطبيق آمن 100% وخالٍ تماماً من الإعلانات والتتبع' : '100% Safe, Ad-Free & Zero Tracking'}</span>
            </div>
            <div className="flex items-center gap-1.5 text-teal-300 font-bold">
              <Zap className="w-3.5 h-3.5" />
              <span>Wi-Fi Direct High Speed</span>
            </div>
          </div>

        </div>

        {/* Footer Close Button */}
        <div className="pt-4 border-t border-white/10 flex items-center justify-end gap-3 shrink-0">
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold transition-all"
          >
            {isAr ? 'إغلاق' : 'Close'}
          </button>
        </div>

      </div>
    </div>
  );
};
