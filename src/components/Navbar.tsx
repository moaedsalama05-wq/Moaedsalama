import React, { useState } from 'react';
import { 
  Wifi, Send, Download, QrCode, History, HelpCircle, 
  Volume2, VolumeX, Smartphone, Monitor, Globe, Check, Edit2, 
  ShieldCheck, Zap, Ban
} from 'lucide-react';
import { useTransfer } from '../context/TransferContext';

interface NavbarProps {
  activeTab: 'send' | 'receive' | 'webshare' | 'history' | 'guide';
  setActiveTab: (tab: 'send' | 'receive' | 'webshare' | 'history' | 'guide') => void;
  onOpenInstallModal?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab, onOpenInstallModal }) => {
  const { 
    currentDevice, 
    networkInfo, 
    isSoundEnabled, 
    toggleSound, 
    language, 
    setLanguage,
    turboMode,
    setTurboMode,
    setIsSecurityModalOpen
  } = useTransfer();
  const isAr = language === 'ar';

  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState(currentDevice.name);

  const handleSaveName = () => {
    if (tempName.trim()) {
      currentDevice.name = tempName.trim();
      localStorage.setItem('quickdrop_device_name', tempName.trim());
    }
    setIsEditingName(false);
  };

  return (
    <header className="bg-white/5 backdrop-blur-xl border-b border-white/10 sticky top-0 z-40 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          
          {/* Logo & Network Status */}
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="w-11 h-11 sm:w-12 sm:h-12 bg-gradient-to-br from-blue-600 via-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-600/30 text-white">
              <Wifi className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg sm:text-xl font-black tracking-tight text-white uppercase">
                  SHAREIT SPEED
                </h1>
                <span className="text-[10px] font-bold tracking-wider px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/30">
                  {isAr ? 'فائق السرعة' : 'Ultra Fast'}
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs text-blue-300/80 font-medium">
                <span className="w-2 h-2 rounded-full bg-green-400 shadow-[0_0_8px_rgba(74,222,128,0.6)]" />
                <span className="hidden sm:inline">{networkInfo.ssid}</span>
                <span className="text-white/30">•</span>
                <span className="font-mono text-[11px] text-white/70">{networkInfo.localIp}</span>
              </div>
            </div>
          </div>

          {/* Center Navigation Tabs */}
          <nav className="hidden md:flex items-center gap-1.5 bg-white/5 backdrop-blur-md p-1.5 rounded-2xl border border-white/10 shadow-inner">
            <button
              id="nav-tab-send"
              onClick={() => setActiveTab('send')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                activeTab === 'send'
                  ? 'bg-gradient-to-r from-blue-500 to-teal-500 text-white shadow-lg shadow-blue-500/30'
                  : 'text-white/70 hover:text-white hover:bg-white/10'
              }`}
            >
              <Send className="w-4 h-4" />
              <span>{isAr ? 'إرسال الملفات والتطبيقات' : 'Send APKs & Files'}</span>
            </button>

            <button
              id="nav-tab-receive"
              onClick={() => setActiveTab('receive')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                activeTab === 'receive'
                  ? 'bg-gradient-to-r from-blue-500 to-teal-500 text-white shadow-lg shadow-blue-500/30'
                  : 'text-white/70 hover:text-white hover:bg-white/10'
              }`}
            >
              <Download className="w-4 h-4" />
              <span>{isAr ? 'استقبال' : 'Receive'}</span>
            </button>

            <button
              id="nav-tab-webshare"
              onClick={() => setActiveTab('webshare')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                activeTab === 'webshare'
                  ? 'bg-gradient-to-r from-blue-500 to-teal-500 text-white shadow-lg shadow-blue-500/30'
                  : 'text-white/70 hover:text-white hover:bg-white/10'
              }`}
            >
              <QrCode className="w-4 h-4" />
              <span>{isAr ? 'مشاركة عبر QR' : 'QR Share'}</span>
            </button>

            <button
              id="nav-tab-history"
              onClick={() => setActiveTab('history')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                activeTab === 'history'
                  ? 'bg-gradient-to-r from-blue-500 to-teal-500 text-white shadow-lg shadow-blue-500/30'
                  : 'text-white/70 hover:text-white hover:bg-white/10'
              }`}
            >
              <History className="w-4 h-4" />
              <span>{isAr ? 'السجل والتخزين' : 'History'}</span>
            </button>

            <button
              id="nav-tab-guide"
              onClick={() => setActiveTab('guide')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                activeTab === 'guide'
                  ? 'bg-gradient-to-r from-blue-500 to-teal-500 text-white shadow-lg shadow-blue-500/30'
                  : 'text-white/70 hover:text-white hover:bg-white/10'
              }`}
            >
              <HelpCircle className="w-4 h-4" />
              <span>{isAr ? 'دليل السرعة' : 'Speed Guide'}</span>
            </button>
          </nav>

          {/* Right Controls: Download App, Turbo Mode, Security & Zero-Ads Guarantee, Device Name, Sound, Language */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            
            {/* Install / Download App Button */}
            {onOpenInstallModal && (
              <button
                id="install-app-btn"
                onClick={onOpenInstallModal}
                className="flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-full bg-gradient-to-r from-blue-500 to-teal-400 hover:from-blue-600 hover:to-teal-500 text-slate-950 font-black text-xs shadow-md shadow-teal-500/25 transition-all group"
                title={isAr ? 'تحميل وتثبيت التطبيق على جهازك' : 'Download & Install App'}
              >
                <Download className="w-3.5 h-3.5 text-slate-950 group-hover:-translate-y-0.5 transition-transform" />
                <span>{isAr ? 'تحميل التطبيق' : 'Install App'}</span>
              </button>
            )}

            {/* Turbo 5GHz Speed Mode Toggle */}
            <button
              id="turbo-mode-toggle"
              onClick={() => setTurboMode(!turboMode)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border backdrop-blur-md text-xs font-bold transition-all shadow-sm ${
                turboMode
                  ? 'bg-blue-500/25 border-blue-400/50 text-teal-300 shadow-blue-500/20'
                  : 'bg-white/5 border-white/10 text-white/50 hover:bg-white/10'
              }`}
              title={isAr ? 'وضع التوربو فائق السرعة 5GHz' : 'Turbo 5GHz Speed Accelerator'}
            >
              <Zap className={`w-3.5 h-3.5 ${turboMode ? 'text-teal-300 animate-pulse fill-teal-300' : 'text-white/40'}`} />
              <span className="hidden sm:inline">Turbo</span>
              <span className="text-[10px] opacity-75">{turboMode ? 'ON' : 'OFF'}</span>
            </button>

            {/* Security & Ad-Free Shield Badge Button */}
            <button
              id="security-shield-btn"
              onClick={() => setIsSecurityModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-teal-500/15 hover:bg-teal-500/25 border border-teal-400/40 text-teal-300 text-xs font-bold transition-all backdrop-blur-md group"
              title={isAr ? 'شهادة الأمان وخلو الإعلانات 100%' : '100% Secure & Ad-Free Certified'}
            >
              <ShieldCheck className="w-3.5 h-3.5 text-teal-400 group-hover:scale-110 transition-transform" />
              <span className="hidden md:inline">{isAr ? 'آمن وخالٍ من الإعلانات' : 'Ad-Free & Safe'}</span>
            </button>

            {/* Device Name Pill */}
            <div className="hidden xl:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/10 text-xs text-white/90">
              {currentDevice.type === 'android' ? (
                <Smartphone className="w-4 h-4 text-teal-400" />
              ) : (
                <Monitor className="w-4 h-4 text-blue-400" />
              )}
              {isEditingName ? (
                <div className="flex items-center gap-1">
                  <input
                    type="text"
                    value={tempName}
                    onChange={(e) => setTempName(e.target.value)}
                    className="bg-black/40 px-2 py-0.5 rounded text-xs border border-teal-400 text-white w-28 outline-none"
                    autoFocus
                    onKeyDown={(e) => e.key === 'Enter' && handleSaveName()}
                  />
                  <button onClick={handleSaveName} className="text-teal-400 hover:text-teal-300 p-0.5">
                    <Check className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 group cursor-pointer" onClick={() => setIsEditingName(true)}>
                  <span className="font-medium max-w-[130px] truncate">{currentDevice.name}</span>
                  <Edit2 className="w-3 h-3 text-white/40 group-hover:text-white transition-colors" />
                </div>
              )}
            </div>

            {/* Sound Toggle */}
            <button
              id="sound-toggle-btn"
              onClick={toggleSound}
              className={`p-2 sm:p-2 rounded-full border backdrop-blur-md transition-all ${
                isSoundEnabled
                  ? 'bg-white/10 border-white/15 text-white hover:bg-white/20'
                  : 'bg-white/5 border-white/5 text-white/40'
              }`}
              title={isSoundEnabled ? (isAr ? 'كتم الصوت' : 'Mute Sounds') : (isAr ? 'تفعيل الصوت' : 'Enable Sounds')}
            >
              {isSoundEnabled ? <Volume2 className="w-4 h-4 text-teal-300" /> : <VolumeX className="w-4 h-4" />}
            </button>

            {/* Language Switch */}
            <button
              id="lang-toggle-btn"
              onClick={() => setLanguage(isAr ? 'en' : 'ar')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/10 text-xs font-semibold text-white hover:bg-white/20 transition-all"
            >
              <Globe className="w-3.5 h-3.5 text-blue-300" />
              <span>{isAr ? 'English' : 'عربي'}</span>
            </button>
          </div>
        </div>

        {/* Mobile Bottom Tabs */}
        <div className="md:hidden flex items-center justify-around py-2 border-t border-white/10">
          <button
            onClick={() => setActiveTab('send')}
            className={`flex flex-col items-center gap-1 py-1 px-3 rounded-lg text-xs ${
              activeTab === 'send' ? 'text-teal-400 font-bold' : 'text-white/60'
            }`}
          >
            <Send className="w-4 h-4" />
            <span>{isAr ? 'إرسال' : 'Send'}</span>
          </button>
          <button
            onClick={() => setActiveTab('receive')}
            className={`flex flex-col items-center gap-1 py-1 px-3 rounded-lg text-xs ${
              activeTab === 'receive' ? 'text-teal-400 font-bold' : 'text-white/60'
            }`}
          >
            <Download className="w-4 h-4" />
            <span>{isAr ? 'استقبال' : 'Receive'}</span>
          </button>
          <button
            onClick={() => setActiveTab('webshare')}
            className={`flex flex-col items-center gap-1 py-1 px-3 rounded-lg text-xs ${
              activeTab === 'webshare' ? 'text-teal-400 font-bold' : 'text-white/60'
            }`}
          >
            <QrCode className="w-4 h-4" />
            <span>{isAr ? 'QR' : 'QR'}</span>
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`flex flex-col items-center gap-1 py-1 px-3 rounded-lg text-xs ${
              activeTab === 'history' ? 'text-teal-400 font-bold' : 'text-white/60'
            }`}
          >
            <History className="w-4 h-4" />
            <span>{isAr ? 'السجل' : 'History'}</span>
          </button>
          <button
            onClick={() => setActiveTab('guide')}
            className={`flex flex-col items-center gap-1 py-1 px-3 rounded-lg text-xs ${
              activeTab === 'guide' ? 'text-teal-400 font-bold' : 'text-white/60'
            }`}
          >
            <HelpCircle className="w-4 h-4" />
            <span>{isAr ? 'دليل' : 'Guide'}</span>
          </button>
        </div>

      </div>
    </header>
  );
};
