import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import { QrCode, Smartphone, Share2, Copy, Check, Download, Archive, Plus, Layers, Upload, ArrowRight, ShieldCheck } from 'lucide-react';
import { useTransfer } from '../context/TransferContext';
import { FileItem } from '../types';
import { SAMPLE_ANDROID_APPS, SAMPLE_MEDIA_ITEMS, formatBytes, detectCategory, generateApkMetadata } from '../utils/fileHelpers';

export const WebShareTab: React.FC = () => {
  const { language, createWebShareSession } = useTransfer();
  const isAr = language === 'ar';

  const [selectedItems, setSelectedItems] = useState<FileItem[]>([SAMPLE_ANDROID_APPS[0], SAMPLE_MEDIA_ITEMS[0]]);
  const [createdSession, setCreatedSession] = useState<{ sessionId: string; pinCode: string; shareUrl: string } | null>(null);
  const [qrCodeUrl, setQrCodeUrl] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const availableItems = [...SAMPLE_ANDROID_APPS, ...SAMPLE_MEDIA_ITEMS];

  const toggleItem = (item: FileItem) => {
    if (selectedItems.some(i => i.id === item.id)) {
      setSelectedItems(prev => prev.filter(i => i.id !== item.id));
    } else {
      setSelectedItems(prev => [...prev, item]);
    }
  };

  const handleGenerateShare = async () => {
    if (selectedItems.length === 0) return;
    setIsGenerating(true);
    try {
      const session = await createWebShareSession(selectedItems);
      setCreatedSession(session);

      const host = typeof window !== 'undefined' ? window.location.origin : 'http://192.168.1.105:3000';
      const fullUrl = `${host}${session.shareUrl}`;

      const qr = await QRCode.toDataURL(fullUrl, {
        width: 260,
        margin: 1.5,
        color: { dark: '#0f172a', light: '#ffffff' }
      });
      setQrCodeUrl(qr);
    } catch (e) {
      console.error('Session error', e);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = () => {
    if (!createdSession) return;
    const host = typeof window !== 'undefined' ? window.location.origin : 'http://192.168.1.105:3000';
    navigator.clipboard?.writeText(`${host}${createdSession.shareUrl}`);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-3">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
            <QrCode className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-white">
              {isAr ? 'المشاركة الفورية عبر متصفح الويب ورمز QR' : 'Instant Web & QR Code Sharing'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              {isAr
                ? 'شارك تطبيقات APK والملفات مع أي هاتف بدون أن يحتاج الطرف الآخر لتثبيت أي تطبيق! فقط يمسح رمز QR بالمتصفح ويحمّل فوراً.'
                : 'Share APKs and files with any phone without needing the receiver to install any app. Just scan QR to download!'}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Left: Select Files to Share */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-emerald-400" />
              <span>{isAr ? 'اختر الملفات والتطبيقات للمشاركة:' : 'Select Files to Share:'}</span>
            </h3>
            <span className="text-xs text-emerald-400 font-mono">
              {selectedItems.length} {isAr ? 'محدد' : 'selected'}
            </span>
          </div>

          <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
            {availableItems.map((item) => {
              const selected = selectedItems.some(i => i.id === item.id);
              const isApk = item.category === 'apk';

              return (
                <div
                  key={item.id}
                  onClick={() => toggleItem(item)}
                  className={`p-3 rounded-2xl border cursor-pointer flex items-center justify-between transition-all ${
                    selected
                      ? 'bg-emerald-500/15 border-emerald-500 ring-1 ring-emerald-500 shadow-sm'
                      : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-xs font-bold"
                      style={{ backgroundColor: item.apkMetadata?.iconBgColor || (isApk ? '#10b981' : '#3b82f6') }}
                    >
                      {isApk ? 'APK' : 'FILE'}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-white truncate max-w-[170px]">
                        {item.apkMetadata?.appName || item.name}
                      </h4>
                      <p className="text-[10px] text-slate-400 font-mono">
                        {formatBytes(item.size)}
                      </p>
                    </div>
                  </div>

                  <div className={`w-5 h-5 rounded-full flex items-center justify-center ${
                    selected ? 'bg-emerald-500 text-slate-950' : 'border border-slate-700'
                  }`}>
                    {selected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </div>
                </div>
              );
            })}
          </div>

          <button
            onClick={handleGenerateShare}
            disabled={selectedItems.length === 0 || isGenerating}
            className="w-full py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-slate-950 text-xs font-black transition-all shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2"
          >
            <QrCode className="w-4 h-4" />
            <span>{isGenerating ? (isAr ? 'جارٍ إنشاء الرابط...' : 'Creating Session...') : (isAr ? 'توليد رمز QR ورابط التحميل' : 'Generate QR & Share Link')}</span>
          </button>
        </div>

        {/* Right: Generated QR Code & Link */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 flex flex-col items-center justify-center text-center space-y-4">
          {createdSession && qrCodeUrl ? (
            <div className="space-y-4 animate-in fade-in zoom-in duration-300 w-full flex flex-col items-center">
              
              <div className="p-3 bg-white rounded-2xl shadow-2xl border border-slate-700">
                <img src={qrCodeUrl} alt="Share QR" className="w-48 h-48 rounded-lg" />
              </div>

              <div className="space-y-1">
                <span className="text-xs text-slate-400 font-medium">
                  {isAr ? 'امسح الرمز أو شارك الرابط المباشر:' : 'Scan QR or share direct link:'}
                </span>
                <div className="p-2.5 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-between text-xs max-w-sm mx-auto">
                  <span className="font-mono text-emerald-400 truncate max-w-[200px]">
                    {typeof window !== 'undefined' ? window.location.origin : ''}{createdSession.shareUrl}
                  </span>
                  <button
                    onClick={handleCopy}
                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white transition-colors"
                  >
                    {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>{isAr ? 'نقل مباشر وسريع بدون وسيط سحابي' : 'Direct ultra-fast local Wi-Fi link'}</span>
              </div>

            </div>
          ) : (
            <div className="py-12 text-slate-400 space-y-3">
              <div className="w-16 h-16 rounded-3xl bg-slate-800/80 border border-slate-700 flex items-center justify-center mx-auto text-slate-500">
                <QrCode className="w-8 h-8" />
              </div>
              <p className="text-xs max-w-xs">
                {isAr
                  ? 'اختر الملفات من القائمة واضغط "توليد رمز QR" لعرض رمز الاستجابة السريعة فوراً'
                  : 'Select files from the left and click "Generate QR" to create instant download code'}
              </p>
            </div>
          )}
        </div>

      </div>

    </div>
  );
};
