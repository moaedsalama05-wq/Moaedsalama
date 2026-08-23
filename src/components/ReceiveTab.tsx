import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import { Download, Wifi, Smartphone, CheckCircle, Copy, Check, ShieldCheck, QrCode, Sparkles, RefreshCw } from 'lucide-react';
import { useTransfer } from '../context/TransferContext';

export const ReceiveTab: React.FC = () => {
  const { currentDevice, networkInfo, autoAccept, setAutoAccept, language } = useTransfer();
  const isAr = language === 'ar';

  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [pinCode] = useState(() => Math.floor(100000 + Math.random() * 900000).toString());
  const [copiedIp, setCopiedIp] = useState(false);
  const [copiedPin, setCopiedPin] = useState(false);

  // Generate QR Code with current host URL / Direct connection address
  useEffect(() => {
    const hostUrl = typeof window !== 'undefined' ? window.location.origin : 'http://192.168.1.105:3000';
    const connectPayload = `${hostUrl}?receiverId=${currentDevice.id}&pin=${pinCode}`;

    QRCode.toDataURL(connectPayload, {
      width: 260,
      margin: 1.5,
      color: {
        dark: '#0f172a',
        light: '#ffffff'
      }
    })
      .then((url) => setQrDataUrl(url))
      .catch((err) => console.error('QR code error', err));
  }, [currentDevice.id, pinCode]);

  const handleCopyIp = () => {
    const text = `http://${networkInfo.localIp}:${networkInfo.port}`;
    navigator.clipboard?.writeText(text);
    setCopiedIp(true);
    setTimeout(() => setCopiedIp(false), 2000);
  };

  const handleCopyPin = () => {
    navigator.clipboard?.writeText(pinCode);
    setCopiedPin(true);
    setTimeout(() => setCopiedPin(false), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      {/* Header Status Card */}
      <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-[32px] p-6 sm:p-8 relative overflow-hidden shadow-2xl">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
          
          <div className="text-center md:text-right space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-teal-500/20 border border-teal-400/30 text-teal-300 text-xs font-bold">
              <span className="w-2 h-2 rounded-full bg-teal-400 animate-ping" />
              <span>{isAr ? 'جاهز للاستقبال فائق السرعة' : 'Ready to Receive High Speed'}</span>
            </div>
            
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              {isAr ? 'استقبال التطبيقات والملفات' : 'Receive Android Apps & Files'}
            </h2>
            
            <p className="text-xs sm:text-sm text-blue-100/70 max-w-md font-medium">
              {isAr
                ? 'اترك هذه الشاشة مفتوحة على جهاز الآندرويد أو الكمبيوتر. سيظهر جهازك تلقائياً في رادار الأجهزة القريبة.'
                : 'Keep this screen open on your Android phone or PC. Your device will automatically appear on nearby senders’ radars.'}
            </p>

            {/* Auto Accept Switch */}
            <div className="pt-3 flex items-center justify-center md:justify-start gap-3">
              <label className="flex items-center gap-2.5 cursor-pointer bg-white/10 px-4 py-2.5 rounded-full border border-white/10 hover:bg-white/15 transition-all backdrop-blur-md">
                <input
                  type="checkbox"
                  checked={autoAccept}
                  onChange={(e) => setAutoAccept(e.target.checked)}
                  className="w-4 h-4 text-teal-500 rounded bg-black/40 border-white/20 focus:ring-teal-400 focus:ring-offset-0"
                />
                <span className="text-xs font-bold text-white">
                  {isAr ? 'قبول التحويلات تلقائياً (بدون تأكيد يدوي)' : 'Auto-Accept Incoming Transfers'}
                </span>
              </label>
            </div>
          </div>

          {/* Animated Receiving Pulsing Beacon */}
          <div className="relative flex items-center justify-center w-36 h-36">
            <div className="absolute inset-0 rounded-full bg-teal-400/10 animate-ping" style={{ animationDuration: '3s' }} />
            <div className="absolute inset-2 rounded-full bg-blue-400/20 animate-pulse" />
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-500 to-teal-400 p-0.5 shadow-xl shadow-blue-500/30 flex items-center justify-center">
              <div className="w-full h-full rounded-full bg-[#0f172a]/90 flex flex-col items-center justify-center text-teal-300">
                <Download className="w-8 h-8 animate-bounce" />
                <span className="text-[10px] font-bold mt-1 text-white">
                  {isAr ? 'جاهز' : 'Ready'}
                </span>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Main Connection Methods Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Method 1: QR Code Fast Scan */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-[32px] p-6 sm:p-8 flex flex-col items-center text-center space-y-4 shadow-2xl">
          <div className="flex items-center gap-2 text-white font-bold text-base">
            <QrCode className="w-5 h-5 text-teal-300" />
            <span>{isAr ? 'الطريقة 1: مسح رمز QR بالكاميرا' : 'Method 1: Scan QR with Phone'}</span>
          </div>
          
          <p className="text-xs text-blue-200/60 font-medium max-w-xs">
            {isAr
              ? 'افتح كاميرا هاتف الآندرويد أو المتصفح وامسح الرمز للاتصال ونقل الملفات فوراً'
              : 'Open any phone camera or browser and scan to connect & transfer instantly.'}
          </p>

          <div className="p-3.5 bg-white rounded-3xl shadow-2xl border border-white/20">
            {qrDataUrl ? (
              <img src={qrDataUrl} alt="QuickDrop QR Code" className="w-48 h-48 rounded-2xl" />
            ) : (
              <div className="w-48 h-48 flex items-center justify-center text-slate-700 text-xs">
                {isAr ? 'جارٍ توليد الرمز...' : 'Generating QR...'}
              </div>
            )}
          </div>

          <div className="text-[11px] text-teal-300 font-semibold flex items-center gap-1.5 pt-2">
            <ShieldCheck className="w-4 h-4 text-teal-400" />
            <span>{isAr ? 'اتصال محلي مشفر ومباشر عبر الواي فاي' : 'Direct local encrypted Wi-Fi link'}</span>
          </div>
        </div>

        {/* Method 2: 6-Digit PIN & Direct IP */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-[32px] p-6 sm:p-8 flex flex-col justify-between space-y-6 shadow-2xl">
          
          <div className="space-y-4 text-center sm:text-right">
            <div className="flex items-center justify-center sm:justify-start gap-2 text-white font-bold text-base">
              <Smartphone className="w-5 h-5 text-blue-300" />
              <span>{isAr ? 'الطريقة 2: رمز PIN المباشر' : 'Method 2: 6-Digit PIN Code'}</span>
            </div>

            <p className="text-xs text-blue-200/60 font-medium">
              {isAr
                ? 'أعطِ هذا الرمز للمرسل لإدخاله في خانة PIN للاتصال بجهازك مباشرة:'
                : 'Give this 6-digit PIN to the sender to connect directly to your device:'}
            </p>

            {/* Huge PIN Display */}
            <div className="p-5 bg-black/30 backdrop-blur-md rounded-2xl border border-white/15 flex items-center justify-between">
              <div className="text-3xl sm:text-4xl font-mono font-black tracking-widest text-teal-300">
                {pinCode}
              </div>
              <button
                onClick={handleCopyPin}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-white transition-all border border-white/10 shadow-sm"
              >
                {copiedPin ? <Check className="w-4 h-4 text-teal-300" /> : <Copy className="w-4 h-4" />}
                <span>{copiedPin ? (isAr ? 'تم النسخ' : 'Copied') : (isAr ? 'نسخ' : 'Copy')}</span>
              </button>
            </div>
          </div>

          {/* Local Network Address */}
          <div className="space-y-2 pt-4 border-t border-white/10">
            <label className="text-xs font-semibold text-white/60">
              {isAr ? 'عنوان المتصفح المباشر على نفس الواي فاي:' : 'Direct Browser Address (Same Wi-Fi):'}
            </label>
            
            <div className="p-3.5 bg-black/30 backdrop-blur-md rounded-xl border border-white/15 flex items-center justify-between text-xs">
              <span className="font-mono text-blue-300 truncate">
                http://{networkInfo.localIp}:{networkInfo.port}
              </span>
              <button
                onClick={handleCopyIp}
                className="text-white/60 hover:text-white p-1 rounded hover:bg-white/10 transition-colors"
                title={isAr ? 'نسخ الرابط' : 'Copy Link'}
              >
                {copiedIp ? <Check className="w-4 h-4 text-teal-300" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
