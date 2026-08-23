import React, { useState, useEffect } from 'react';
import { TransferProvider, useTransfer } from './context/TransferContext';
import { Navbar } from './components/Navbar';
import { SendTab } from './components/SendTab';
import { ReceiveTab } from './components/ReceiveTab';
import { WebShareTab } from './components/WebShareTab';
import { HistoryTab } from './components/HistoryTab';
import { WifiGuideTab } from './components/WifiGuideTab';
import { LiveTransferModal } from './components/LiveTransferModal';
import { ApkInspectorModal } from './components/ApkInspectorModal';
import { SecurityPrivacyModal } from './components/SecurityPrivacyModal';
import { InstallAppModal } from './components/InstallAppModal';
import { WebSharePage } from './components/WebSharePage';

function MainAppContent() {
  const { language, isSecurityModalOpen, setIsSecurityModalOpen } = useTransfer();
  const [activeTab, setActiveTab] = useState<'send' | 'receive' | 'webshare' | 'history' | 'guide'>('send');
  const [shareSessionId, setShareSessionId] = useState<string | null>(null);
  const [isInstallModalOpen, setIsInstallModalOpen] = useState(false);

  // Check URL pathname for /share/:id
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const match = window.location.pathname.match(/\/share\/([a-zA-Z0-9_-]+)/);
      if (match && match[1]) {
        setShareSessionId(match[1]);
      }
    }
  }, []);

  if (shareSessionId) {
    return (
      <WebSharePage
        sessionId={shareSessionId}
        onBackToApp={() => {
          setShareSessionId(null);
          if (typeof window !== 'undefined' && window.history) {
            window.history.pushState({}, '', '/');
          }
        }}
      />
    );
  }

  const isAr = language === 'ar';

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className="min-h-screen bg-[#070e22] text-white flex flex-col font-sans relative overflow-x-hidden selection:bg-blue-500 selection:text-white"
    >
      {/* Deep Blue Ambient Glowing Orbs */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-600/25 rounded-full blur-[140px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[55%] h-[55%] bg-blue-800/30 rounded-full blur-[160px]" />
        <div className="absolute top-[35%] right-[15%] w-[35%] h-[35%] bg-indigo-600/20 rounded-full blur-[150px]" />
        <div className="absolute bottom-[20%] left-[10%] w-[30%] h-[30%] bg-sky-500/15 rounded-full blur-[130px]" />
      </div>

      {/* Top Navigation */}
      <Navbar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        onOpenInstallModal={() => setIsInstallModalOpen(true)}
      />

      {/* Main Content Area */}
      <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {activeTab === 'send' && (
          <SendTab onNavigateToWebShare={() => setActiveTab('webshare')} />
        )}
        {activeTab === 'receive' && <ReceiveTab />}
        {activeTab === 'webshare' && <WebShareTab />}
        {activeTab === 'history' && <HistoryTab />}
        {activeTab === 'guide' && <WifiGuideTab />}
      </main>

      {/* Overlays & Modals */}
      <LiveTransferModal />
      <ApkInspectorModal />
      <SecurityPrivacyModal
        isOpen={isSecurityModalOpen}
        onClose={() => setIsSecurityModalOpen(false)}
      />
      <InstallAppModal
        isOpen={isInstallModalOpen}
        onClose={() => setIsInstallModalOpen(false)}
      />

      {/* Deep Blue Glass Footer */}
      <footer className="relative z-10 border-t border-blue-900/40 bg-blue-950/40 backdrop-blur-xl py-6 text-center text-xs text-blue-200/70">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-400 shadow-[0_0_10px_rgba(96,165,250,0.8)]" />
            <span className="font-bold text-white tracking-wide">
              {isAr ? 'SHAREIT SPEED — نقل تطبيقات الآندرويد والملفات بسرعة البرق' : 'SHAREIT SPEED — Ultra Fast Android APK & File Transfer'}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="bg-blue-900/40 backdrop-blur-md px-3.5 py-1 rounded-full border border-blue-500/20 text-[11px] font-mono text-blue-300 font-semibold">
              Wi-Fi Direct P2P • 0 MB Data • 100% Private
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <TransferProvider>
      <MainAppContent />
    </TransferProvider>
  );
}
