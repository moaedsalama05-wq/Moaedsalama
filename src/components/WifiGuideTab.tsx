import React, { useState } from 'react';
import { Wifi, Smartphone, Radio, ShieldAlert, Zap, Globe, CheckCircle2, ChevronDown, ChevronUp, Cpu, Server } from 'lucide-react';
import { useTransfer } from '../context/TransferContext';

export const WifiGuideTab: React.FC = () => {
  const { language, networkInfo } = useTransfer();
  const isAr = language === 'ar';

  const [expandedSection, setExpandedSection] = useState<number | null>(0);

  const toggleSection = (idx: number) => {
    setExpandedSection(expandedSection === idx ? null : idx);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      {/* Header */}
      <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-[32px] p-6 sm:p-8 space-y-3 shadow-2xl">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-gradient-to-br from-blue-500/20 to-teal-500/20 border border-blue-400/30 text-blue-300">
            <Zap className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
              {isAr ? 'دليل SHAREIT SPEED للنقل فائق السرعة عبر الواي فاي' : 'SHAREIT SPEED High-Speed Wi-Fi Transfer Guide'}
            </h2>
            <p className="text-xs sm:text-sm text-blue-200/70 font-medium">
              {isAr
                ? 'كيفية نقل الملفات وتطبيقات APK بين هواتف الآندرويد والكمبيوتر بأقصى سرعة ممكنة بدون استهلاك باقة الإنترنت.'
                : 'How to achieve maximum transfer speed between Android phones and PCs without consuming cellular data.'}
            </p>
          </div>
        </div>
      </div>

      {/* Network Status Badge Card */}
      <div className="p-6 rounded-[28px] bg-white/5 backdrop-blur-xl border border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-300 flex items-center justify-center border border-blue-400/30">
            <Wifi className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-semibold text-white/60">{isAr ? 'الشبكة الحالية النشطة:' : 'Active Local Network:'}</div>
            <div className="text-sm font-bold text-white flex items-center gap-2">
              <span>{networkInfo.ssid}</span>
              <span className="text-xs text-teal-300 font-mono">({networkInfo.localIp})</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-teal-300 font-bold bg-teal-500/20 px-3.5 py-2 rounded-full border border-teal-400/30">
          <CheckCircle2 className="w-4 h-4" />
          <span>{isAr ? 'السرعة المحلية: حتى 100 ميجابايت/ثانية' : 'Local Speed: Up to 100 MB/s'}</span>
        </div>
      </div>

      {/* Accordion Guide Sections */}
      <div className="space-y-3">
        
        {/* Step 1: Same Wi-Fi Network */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-[28px] overflow-hidden shadow-xl">
          <button
            onClick={() => toggleSection(0)}
            className="w-full p-6 text-right sm:text-right flex items-center justify-between text-white font-bold text-base hover:bg-white/10 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-blue-500/20 text-blue-300 border border-blue-400/30 flex items-center justify-center font-bold">
                1
              </div>
              <span className="text-sm sm:text-base">
                {isAr ? 'الطريقة 1: الاتصال بنفس راوتر الواي فاي (المنزل / العمل)' : 'Method 1: Same Local Wi-Fi Router'}
              </span>
            </div>
            {expandedSection === 0 ? <ChevronUp className="w-5 h-5 text-white/60" /> : <ChevronDown className="w-5 h-5 text-white/60" />}
          </button>

          {expandedSection === 0 && (
            <div className="p-6 pt-0 text-xs sm:text-sm text-blue-100/80 space-y-3 border-t border-white/10 mt-2 font-medium">
              <p>
                {isAr
                  ? 'قم بتوصيل هاتف الآندرويد وجهاز الكمبيوتر أو الهاتف الآخر بنفس شبكة الواي فاي المنزلية (يفضل تردد 5GHz للحصول على أعلى سرعة).'
                  : 'Connect both Android phones or PC to the same Wi-Fi router (preferably 5GHz band for highest bandwidth).'}
              </p>
              <ul className="list-disc list-inside space-y-1 text-white/60">
                <li>{isAr ? 'لا يلزم وجود اتصال بالإنترنت (النقل يتم داخل الشبكة المحلية فقط).' : 'No active internet connection required (Transfer is purely local).'}</li>
                <li>{isAr ? 'تفتح الصفحة على الجهازين، وسيظهر كل جهاز تلقائياً في رادار الأجهزة.' : 'Open the app on both devices, and each device appears on radar automatically.'}</li>
                <li>{isAr ? 'انقر على اسم الجهاز المستلم لإرسال الحزم والتطبيقات فوراً.' : 'Click target device to send APKs and files instantly.'}</li>
              </ul>
            </div>
          )}
        </div>

        {/* Step 2: Android Hotspot */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-[28px] overflow-hidden shadow-xl">
          <button
            onClick={() => toggleSection(1)}
            className="w-full p-6 text-right sm:text-right flex items-center justify-between text-white font-bold text-base hover:bg-white/10 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-400/30 flex items-center justify-center font-bold">
                2
              </div>
              <span className="text-sm sm:text-base">
                {isAr ? 'الطريقة 2: نقطة اتصال الهواتف (Hotspot) بدون راوتر وبدون إنترنت' : 'Method 2: Android Hotspot (No Router Needed)'}
              </span>
            </div>
            {expandedSection === 1 ? <ChevronUp className="w-5 h-5 text-white/60" /> : <ChevronDown className="w-5 h-5 text-white/60" />}
          </button>

          {expandedSection === 1 && (
            <div className="p-6 pt-0 text-xs sm:text-sm text-blue-100/80 space-y-3 border-t border-white/10 mt-2 font-medium">
              <p>
                {isAr
                  ? 'في الأماكن التي لا يتوفر فيها راوتر (كالسيارة أو السفر)، يمكنك استخدام نقطة اتصال الآندرويد:'
                  : 'When traveling or outdoors without a Wi-Fi router, use Android Portable Hotspot:'}
              </p>
              <ol className="list-decimal list-inside space-y-1 text-white/60">
                <li>{isAr ? 'افتح إعدادات هاتف الآندرويد وشغل "نقطة اتصال الهواتف المحمولة" (Hotspot).' : 'Turn on "Portable Hotspot" on one Android phone.'}</li>
                <li>{isAr ? 'قم بتوصيل الهاتف الآخر أو الكمبيوتر بشبكة نقطة الاتصال هذه.' : 'Connect the receiver phone or PC to this hotspot.'}</li>
                <li>{isAr ? 'افتح SHAREIT SPEED وابدأ النقل بسرعة اتصال مباشر تصل إلى 150 ميجابايت/ثانية.' : 'Open SHAREIT SPEED and transfer at full Wi-Fi Direct speed up to 150 MB/s.'}</li>
              </ol>
            </div>
          )}
        </div>

        {/* Step 3: APK Installation Guide */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-[28px] overflow-hidden shadow-xl">
          <button
            onClick={() => toggleSection(2)}
            className="w-full p-6 text-right sm:text-right flex items-center justify-between text-white font-bold text-base hover:bg-white/10 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-purple-500/20 text-purple-300 border border-purple-400/30 flex items-center justify-center font-bold">
                3
              </div>
              <span className="text-sm sm:text-base">
                {isAr ? 'كيفية تثبيت ملفات APK المستلمة على هاتف الآندرويد' : 'How to Install Received APKs on Android'}
              </span>
            </div>
            {expandedSection === 2 ? <ChevronUp className="w-5 h-5 text-white/60" /> : <ChevronDown className="w-5 h-5 text-white/60" />}
          </button>

          {expandedSection === 2 && (
            <div className="p-6 pt-0 text-xs sm:text-sm text-blue-100/80 space-y-3 border-t border-white/10 mt-2 font-medium">
              <p>
                {isAr
                  ? 'عند استلام حزمة APK على الآندرويد، اضغط على زر "حفظ / تثبيت APK":'
                  : 'When receiving an APK file on Android, click "Save / Install APK":'}
              </p>
              <ul className="list-disc list-inside space-y-1 text-white/60">
                <li>{isAr ? 'سيطلب منك نظام الآندرويد السماح بـ "تثبيت التطبيقات من مصادر غير معروفة" لمرة واحدة.' : 'Android will prompt to allow "Install unknown apps" for your browser.'}</li>
                <li>{isAr ? 'اضغط "سماح" ثم اضغط "تثبيت" ليبدأ التطبيق بالعمل فوراً.' : 'Click "Allow" and then "Install" to launch the app immediately.'}</li>
              </ul>
            </div>
          )}
        </div>

        {/* Step 4: Security & Zero-Ads Guarantee */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-[28px] overflow-hidden shadow-xl">
          <button
            onClick={() => toggleSection(3)}
            className="w-full p-6 text-right sm:text-right flex items-center justify-between text-white font-bold text-base hover:bg-white/10 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-teal-500/20 text-teal-300 border border-teal-400/30 flex items-center justify-center font-bold">
                4
              </div>
              <span className="text-sm sm:text-base">
                {isAr ? 'ضمان الأمان والخصوصية: خالٍ 100% من الإعلانات والتعقب' : 'Security & Privacy: 100% Ad-Free & Zero Telemetry'}
              </span>
            </div>
            {expandedSection === 3 ? <ChevronUp className="w-5 h-5 text-white/60" /> : <ChevronDown className="w-5 h-5 text-white/60" />}
          </button>

          {expandedSection === 3 && (
            <div className="p-6 pt-0 text-xs sm:text-sm text-blue-100/80 space-y-3 border-t border-white/10 mt-2 font-medium">
              <p>
                {isAr
                  ? 'على عكس تطبيقات النقل التقليدية المليئة بالإعلانات المزعجة، تطبيق SHAREIT SPEED مكرّس للأداء النظيف:'
                  : 'Unlike bloated transfer apps with intrusive popups, SHAREIT SPEED is built for clean performance:'}
              </p>
              <ul className="list-disc list-inside space-y-1 text-white/60">
                <li>{isAr ? 'بدون أي إعلانات أو لافتات ترويجية أو إشعارات مزعجة.' : 'Zero banner ads, promotional pop-ups, or spam notifications.'}</li>
                <li>{isAr ? 'نقل محلي مباشر داخل شبكتك دون تخزين بياناتك في أي خادم خارجي.' : 'Local P2P direct transfer without external server data storage.'}</li>
                <li>{isAr ? 'فحص تلقائي لتوقيع تطبيقات الآندرويد (APK) لضمان خلوها من البرمجيات الضارة.' : 'Automatic Android APK signature verification to ensure file integrity.'}</li>
              </ul>
            </div>
          )}
        </div>

      </div>

    </div>
  );
};
