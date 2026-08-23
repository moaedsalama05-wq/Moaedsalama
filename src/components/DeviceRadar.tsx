import React, { useState } from 'react';
import { Smartphone, Monitor, Laptop, Tablet, Wifi, RefreshCw, KeyRound, Sparkles, Check, ArrowRight } from 'lucide-react';
import { Device } from '../types';
import { useTransfer } from '../context/TransferContext';

interface DeviceRadarProps {
  onSelectDevice?: (device: Device) => void;
  selectedDeviceId?: string;
  isCompact?: boolean;
}

export const DeviceRadar: React.FC<DeviceRadarProps> = ({ onSelectDevice, selectedDeviceId, isCompact = false }) => {
  const { onlineDevices, currentDevice, language, setSelectedDeviceForTransfer } = useTransfer();
  const isAr = language === 'ar';

  const [pinInput, setPinInput] = useState('');
  const [showPinModal, setShowPinModal] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Fallback demo/nearby devices if testing solo so user can test sending APKs & files right away
  const demoDevices: Device[] = [
    {
      id: 'demo_galaxy_s24',
      name: 'Samsung Galaxy S24 Ultra',
      type: 'android',
      avatar: '📱',
      color: '#3b82f6',
      ip: '192.168.1.112',
      signalStrength: 96,
      lastSeen: Date.now()
    },
    {
      id: 'demo_xiaomi_14',
      name: 'Xiaomi 14 Pro (Android 14)',
      type: 'android',
      avatar: '📱',
      color: '#10b981',
      ip: '192.168.1.118',
      signalStrength: 88,
      lastSeen: Date.now()
    },
    {
      id: 'demo_pixel_9',
      name: 'Google Pixel 9 Pro',
      type: 'android',
      avatar: '📱',
      color: '#8b5cf6',
      ip: '192.168.1.124',
      signalStrength: 92,
      lastSeen: Date.now()
    }
  ];

  // Combine real online devices with demo options if none connected
  const allDevices: Device[] = onlineDevices.length > 0 ? onlineDevices : demoDevices;

  const handleDeviceClick = (device: Device) => {
    if (onSelectDevice) {
      onSelectDevice(device);
    }
    setSelectedDeviceForTransfer(device);
  };

  const handleManualPinConnect = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.length >= 4) {
      const pinDevice: Device = {
        id: 'pin_' + pinInput,
        name: `${isAr ? 'جهاز برمز' : 'Device PIN'} #${pinInput}`,
        type: 'android',
        avatar: '📱',
        color: '#f59e0b',
        ip: '192.168.1.X',
        signalStrength: 90,
        lastSeen: Date.now()
      };
      handleDeviceClick(pinDevice);
      setShowPinModal(false);
      setPinInput('');
    }
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
    }, 800);
  };

  const getDeviceIcon = (type: string) => {
    switch (type) {
      case 'android': return <Smartphone className="w-5 h-5 text-teal-300" />;
      case 'desktop': return <Monitor className="w-5 h-5 text-blue-300" />;
      case 'ios': return <Smartphone className="w-5 h-5 text-indigo-300" />;
      default: return <Laptop className="w-5 h-5 text-teal-300" />;
    }
  };

  if (isCompact) {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-white/70 uppercase tracking-wider">
            {isAr ? 'اختر الجهاز المستلم (رادار الواي فاي):' : 'Select Recipient Device (Wi-Fi Radar):'}
          </label>
          <button
            onClick={handleRefresh}
            className="text-xs text-teal-300 hover:text-teal-200 flex items-center gap-1 font-semibold"
          >
            <RefreshCw className={`w-3 h-3 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>{isAr ? 'تحديث' : 'Scan'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {allDevices.map((dev) => {
            const isSelected = selectedDeviceId === dev.id;
            return (
              <button
                key={dev.id}
                type="button"
                onClick={() => handleDeviceClick(dev)}
                className={`flex items-center justify-between p-3.5 rounded-2xl border text-right transition-all backdrop-blur-md ${
                  isSelected
                    ? 'bg-blue-500/20 border-blue-400/70 ring-1 ring-blue-400/50 shadow-lg shadow-blue-500/20'
                    : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center border border-white/15 shadow-inner">
                    {getDeviceIcon(dev.type)}
                  </div>
                  <div>
                    <div className="text-sm font-bold text-white flex items-center gap-1.5">
                      <span className="truncate max-w-[150px]">{dev.name}</span>
                      {dev.type === 'android' && (
                        <span className="text-[10px] bg-teal-500/20 text-teal-300 px-1.5 py-0.5 rounded-full border border-teal-400/30 font-bold">
                          Android
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-white/50 flex items-center gap-1.5 mt-0.5">
                      <span className="font-mono text-[11px] text-white/70">{dev.ip || '192.168.1.X'}</span>
                      <span>•</span>
                      <span className="text-teal-300 font-semibold">{dev.signalStrength}% {isAr ? 'إشارة' : 'Signal'}</span>
                    </div>
                  </div>
                </div>
                {isSelected && (
                  <div className="w-6 h-6 rounded-full bg-gradient-to-r from-blue-400 to-teal-400 flex items-center justify-center text-slate-950 shadow-md">
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-[32px] p-6 sm:p-8 relative overflow-hidden shadow-2xl">
      
      {/* Background Radar Glow */}
      <div className="absolute inset-0 pointer-events-none opacity-30">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-teal-500/20 blur-3xl" />
      </div>

      {/* Header bar */}
      <div className="flex items-center justify-between mb-6 relative z-10">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-gradient-to-br from-blue-400/20 to-teal-400/20 border border-blue-400/30 text-blue-300">
            <Wifi className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white tracking-tight">
              {isAr ? 'الأجهزة المكتشفة في الشبكة' : 'Discovered Devices'}
            </h3>
            <p className="text-xs text-blue-200/60 font-medium">
              {isAr ? 'يكتشف هواتف الآندرويد والكمبيوتر لنقل فائق السرعة' : 'Detects Android phones & PCs for maximum Wi-Fi speeds'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowPinModal(true)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/10 text-xs font-semibold text-white transition-all shadow-sm"
          >
            <KeyRound className="w-3.5 h-3.5 text-teal-300" />
            <span>{isAr ? 'إدخال رمز PIN' : 'Enter PIN'}</span>
          </button>
          
          <button
            onClick={handleRefresh}
            className="p-2 rounded-full bg-white/10 hover:bg-white/15 border border-white/10 text-white transition-all shadow-sm"
            title={isAr ? 'إعادة مسح الشبكة' : 'Rescan Network'}
          >
            <RefreshCw className={`w-4 h-4 text-teal-300 ${isRefreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Interactive Radar Visual Canvas */}
      <div className="relative w-full aspect-[16/9] max-h-[320px] rounded-3xl bg-black/20 border border-white/10 flex items-center justify-center overflow-hidden my-4 backdrop-blur-md">
        
        {/* Concentric Radar Rings */}
        <div className="absolute w-[80%] aspect-square rounded-full border border-white/5" />
        <div className="absolute w-[60%] aspect-square rounded-full border border-white/10" />
        <div className="absolute w-[40%] aspect-square rounded-full border border-white/15" />
        <div className="absolute w-[20%] aspect-square rounded-full border border-blue-400/20 animate-pulse" />
        
        {/* Radar Crosshairs */}
        <div className="absolute inset-x-0 top-1/2 h-px bg-white/5" />
        <div className="absolute inset-y-0 left-1/2 w-px bg-white/5" />

        {/* Sweeping Radar Beam */}
        <div className="absolute inset-0 origin-center animate-spin pointer-events-none" style={{ animationDuration: '5s' }}>
          <div className="w-1/2 h-1/2 bg-gradient-to-br from-blue-500/15 via-teal-400/10 to-transparent rounded-tl-full origin-bottom-right" />
        </div>

        {/* Center: Current Device */}
        <div className="relative z-10 flex flex-col items-center">
          <div className="w-14 h-14 rounded-full bg-gradient-to-br from-blue-500 to-teal-400 p-0.5 shadow-xl shadow-blue-500/30 animate-pulse">
            <div className="w-full h-full rounded-full bg-[#0f172a]/90 flex items-center justify-center text-teal-300">
              {currentDevice.type === 'android' ? <Smartphone className="w-6 h-6" /> : <Monitor className="w-6 h-6" />}
            </div>
          </div>
          <span className="text-[11px] font-bold text-white mt-1.5 px-3 py-0.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 shadow">
            {isAr ? 'جهازك الحالي' : 'Your Device'}
          </span>
        </div>

        {/* Nearby Devices Placed on Radar */}
        {allDevices.map((device, index) => {
          const angles = [45, 135, 225, 315, 90, 270];
          const distances = [0.35, 0.42, 0.38, 0.45, 0.32, 0.4];
          const angle = (angles[index % angles.length] * Math.PI) / 180;
          const dist = distances[index % distances.length];
          const topPercent = 50 + Math.sin(angle) * dist * 100;
          const leftPercent = 50 + Math.cos(angle) * dist * 100;

          const isSelected = selectedDeviceId === device.id;

          return (
            <button
              key={device.id}
              onClick={() => handleDeviceClick(device)}
              style={{ top: `${topPercent}%`, left: `${leftPercent}%` }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 z-20 group flex flex-col items-center transition-transform hover:scale-110`}
            >
              <div
                className={`p-3 rounded-2xl border transition-all shadow-xl backdrop-blur-xl ${
                  isSelected
                    ? 'bg-blue-500/30 border-blue-400 text-white ring-4 ring-blue-400/30 scale-110 shadow-blue-500/30'
                    : 'bg-white/10 border-white/20 text-white hover:border-teal-400/50 hover:bg-white/15'
                }`}
              >
                {getDeviceIcon(device.type)}
              </div>
              <div className="mt-1 px-2.5 py-0.5 rounded-full bg-[#0f172a]/90 backdrop-blur-md border border-white/15 text-[10px] font-bold text-white max-w-[110px] truncate shadow">
                {device.name}
              </div>
            </button>
          );
        })}

      </div>

      {/* Device List Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 mt-4">
        {allDevices.map((dev) => {
          const isSelected = selectedDeviceId === dev.id;
          return (
            <div
              key={dev.id}
              onClick={() => handleDeviceClick(dev)}
              className={`p-3.5 rounded-2xl border cursor-pointer transition-all backdrop-blur-md ${
                isSelected
                  ? 'bg-blue-500/20 border-blue-400/70 ring-1 ring-blue-400/50 shadow-lg shadow-blue-500/20'
                  : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center border border-white/15 shadow-inner">
                    {getDeviceIcon(dev.type)}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white truncate max-w-[130px]">{dev.name}</h4>
                    <p className="text-[11px] text-white/50 font-mono">{dev.ip}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-bold text-teal-300 px-2 py-0.5 rounded-full bg-white/10 border border-white/15">
                    {dev.signalStrength}%
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Manual PIN Code Modal */}
      {showPinModal && (
        <div className="fixed inset-0 bg-[#0f172a]/80 backdrop-blur-2xl z-50 flex items-center justify-center p-4">
          <div className="bg-white/10 backdrop-blur-2xl border border-white/20 rounded-[32px] max-w-sm w-full p-6 sm:p-8 shadow-2xl">
            <h3 className="text-base font-bold text-white mb-2 flex items-center gap-2">
              <KeyRound className="w-5 h-5 text-teal-300" />
              <span>{isAr ? 'الاتصال برمز PIN السريع' : 'Connect via 6-Digit PIN'}</span>
            </h3>
            <p className="text-xs text-white/60 mb-5">
              {isAr
                ? 'أدخل رمز PIN الظاهر على شاشة الجهاز المستلم للاتصال المباشر فوراً'
                : 'Enter the 6-digit PIN shown on the receiver screen to connect directly.'}
            </p>

            <form onSubmit={handleManualPinConnect} className="space-y-4">
              <input
                type="text"
                maxLength={6}
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value.replace(/[^0-9]/g, ''))}
                placeholder="123456"
                className="w-full text-center text-2xl font-mono tracking-widest py-3.5 px-4 rounded-2xl bg-black/40 border border-white/20 text-teal-300 focus:outline-none focus:border-teal-400 placeholder-white/20 backdrop-blur-md"
                autoFocus
              />

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowPinModal(false)}
                  className="flex-1 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-white transition-colors border border-white/10"
                >
                  {isAr ? 'إلغاء' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  disabled={pinInput.length < 4}
                  className="flex-1 py-3 rounded-xl bg-gradient-to-r from-blue-500 to-teal-500 hover:from-blue-400 hover:to-teal-400 disabled:opacity-40 text-white text-xs font-bold transition-all shadow-lg shadow-blue-500/30 flex items-center justify-center gap-1.5"
                >
                  <span>{isAr ? 'اتصال ونقل' : 'Connect'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
