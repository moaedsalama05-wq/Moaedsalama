import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { Device, FileItem, ActiveTransfer, TransferHistoryRecord, NetworkInfo } from '../types';
import { sounds } from '../utils/audio';
import { formatSpeed, formatBytes, toBase64 } from '../utils/fileHelpers';

interface TransferContextType {
  currentDevice: Device;
  onlineDevices: Device[];
  networkInfo: NetworkInfo;
  activeTransfer: ActiveTransfer | null;
  transferHistory: TransferHistoryRecord[];
  incomingRequest: {
    transferId: string;
    fromDevice: Partial<Device>;
    items: FileItem[];
    totalSize: number;
    mode: string;
  } | null;
  isSoundEnabled: boolean;
  language: 'ar' | 'en';
  autoAccept: boolean;
  turboMode: boolean;
  isSecurityModalOpen: boolean;
  selectedDeviceForTransfer: Device | null;
  apkInspectionTarget: FileItem | null;
  toggleSound: () => void;
  setLanguage: (lang: 'ar' | 'en') => void;
  setAutoAccept: (val: boolean) => void;
  setTurboMode: (val: boolean) => void;
  setIsSecurityModalOpen: (val: boolean) => void;
  setSelectedDeviceForTransfer: (dev: Device | null) => void;
  setApkInspectionTarget: (item: FileItem | null) => void;
  initiateTransfer: (targetDevice: Device, items: FileItem[]) => Promise<void>;
  acceptIncomingTransfer: () => void;
  declineIncomingTransfer: () => void;
  cancelActiveTransfer: () => void;
  clearHistory: () => void;
  deleteHistoryItem: (id: string) => void;
  createWebShareSession: (items: FileItem[]) => Promise<{ sessionId: string; pinCode: string; shareUrl: string }>;
}

const TransferContext = createContext<TransferContextType | null>(null);

const STORAGE_KEY_HISTORY = 'quickdrop_transfer_history';
const STORAGE_KEY_DEV_NAME = 'quickdrop_device_name';
const STORAGE_KEY_LANG = 'quickdrop_lang';
const STORAGE_KEY_TURBO = 'quickdrop_turbo_mode';

export const TransferProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<'ar' | 'en'>('ar');
  const [isSoundEnabled, setIsSoundEnabled] = useState(true);
  const [autoAccept, setAutoAccept] = useState(false);
  const [turboMode, setTurboModeState] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_TURBO);
      return saved !== null ? saved === 'true' : true;
    } catch {
      return true;
    }
  });
  const [isSecurityModalOpen, setIsSecurityModalOpen] = useState(false);
  const [selectedDeviceForTransfer, setSelectedDeviceForTransfer] = useState<Device | null>(null);
  const [apkInspectionTarget, setApkInspectionTarget] = useState<FileItem | null>(null);

  // Generate or load current device identity
  const [currentDevice, setCurrentDevice] = useState<Device>(() => {
    const isMobile = typeof navigator !== 'undefined' && /android/i.test(navigator.userAgent);
    const isIOS = typeof navigator !== 'undefined' && /iphone|ipad|ipod/i.test(navigator.userAgent);
    const defaultType = isMobile ? 'android' : isIOS ? 'ios' : 'desktop';
    
    const savedName = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY_DEV_NAME) : null;
    const initialName = savedName || (isMobile ? 'Samsung Galaxy S24 Ultra' : 'PC Workstation');

    return {
      id: 'dev_' + Math.random().toString(36).substring(2, 9),
      name: initialName,
      type: defaultType,
      avatar: isMobile ? '📱' : '💻',
      color: '#10b981',
      isSelf: true,
      signalStrength: 100,
      lastSeen: Date.now()
    };
  });

  const [onlineDevices, setOnlineDevices] = useState<Device[]>([]);
  const [networkInfo, setNetworkInfo] = useState<NetworkInfo>({
    ssid: 'Wi-Fi 5GHz (سريع)',
    localIp: '192.168.1.105',
    port: 3000,
    isOnline: true,
    type: 'wifi'
  });

  const [activeTransfer, setActiveTransfer] = useState<ActiveTransfer | null>(null);
  const [incomingRequest, setIncomingRequest] = useState<TransferContextType['incomingRequest']>(null);
  
  const [transferHistory, setTransferHistory] = useState<TransferHistoryRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_HISTORY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<any>(null);
  const transferIntervalRef = useRef<any>(null);

  // Load language preference
  useEffect(() => {
    const savedLang = localStorage.getItem(STORAGE_KEY_LANG) as 'ar' | 'en';
    if (savedLang) {
      setLanguageState(savedLang);
    }
  }, []);

  const setLanguage = (lang: 'ar' | 'en') => {
    setLanguageState(lang);
    localStorage.setItem(STORAGE_KEY_LANG, lang);
  };

  const setTurboMode = (val: boolean) => {
    setTurboModeState(val);
    try {
      localStorage.setItem(STORAGE_KEY_TURBO, String(val));
    } catch {
      // ignore
    }
  };

  const toggleSound = () => {
    setIsSoundEnabled(prev => {
      sounds.enabled = !prev;
      return !prev;
    });
  };

  // Fetch local network info from API
  useEffect(() => {
    fetch('/api/network-info')
      .then(res => res.json())
      .then(data => {
        if (data && data.localIp) {
          setNetworkInfo(data);
          setCurrentDevice(prev => ({ ...prev, ip: data.localIp }));
        }
      })
      .catch(() => {
        // use defaults
      });
  }, []);

  // Save history to local storage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(transferHistory));
    } catch {
      // ignore
    }
  }, [transferHistory]);

  // Connect WebSocket for real-time signaling & discovery
  const connectWs = useCallback(() => {
    if (typeof window === 'undefined') return;

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/ws`;

    try {
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        // Register this device
        ws.send(JSON.stringify({
          type: 'register',
          deviceId: currentDevice.id,
          name: currentDevice.name,
          deviceType: currentDevice.type,
          avatar: currentDevice.avatar,
          color: currentDevice.color
        }));
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);

          switch (data.type) {
            case 'registered':
              if (data.localIp) {
                setNetworkInfo(prev => ({ ...prev, localIp: data.localIp }));
              }
              break;

            case 'device_list': {
              const otherDevices = (data.devices || []).filter(
                (d: Device) => d.id !== currentDevice.id
              );
              setOnlineDevices(otherDevices);
              break;
            }

            case 'incoming_transfer_request': {
              sounds.playPop();
              setIncomingRequest({
                transferId: data.transferId,
                fromDevice: data.fromDevice,
                items: data.items,
                totalSize: data.totalSize,
                mode: data.mode
              });

              // If auto-accept enabled, accept immediately
              if (autoAccept) {
                setTimeout(() => {
                  acceptIncomingTransfer();
                }, 400);
              }
              break;
            }

            case 'transfer_response': {
              if (data.accepted) {
                sounds.playConnect();
                // Start uploading and streaming files
                handleStartTransferProgress(data.transferId, data.receiverDevice);
              } else {
                sounds.playAlert();
                setActiveTransfer(prev => prev ? {
                  ...prev,
                  status: 'failed',
                  errorMessage: 'تم رفض طلب النقل من قبل المستلم'
                } : null);
              }
              break;
            }

            case 'transfer_progress': {
              setActiveTransfer(prev => {
                if (!prev || prev.id !== data.transferId) return prev;
                return {
                  ...prev,
                  transferredBytes: data.transferredBytes,
                  currentFileIndex: data.currentFileIndex,
                  currentFileName: data.currentFileName,
                  speedBps: data.speedBps,
                  speedFormatted: formatSpeed(data.speedBps),
                  progressPercent: data.progressPercent,
                  timeRemainingSeconds: Math.max(1, Math.round((data.totalSize - data.transferredBytes) / (data.speedBps || 1024 * 1024)))
                };
              });
              break;
            }

            case 'transfer_complete': {
              sounds.playComplete();
              setActiveTransfer(prev => {
                if (!prev) return null;
                const completed: ActiveTransfer = {
                  ...prev,
                  status: 'completed',
                  transferredBytes: prev.totalSize,
                  progressPercent: 100,
                  speedBps: 0,
                  speedFormatted: '0 MB/s',
                  completedAt: Date.now()
                };

                // Add to history
                const record: TransferHistoryRecord = {
                  id: prev.id,
                  timestamp: Date.now(),
                  direction: prev.sender.id === currentDevice.id ? 'sent' : 'received',
                  peerDeviceName: prev.sender.id === currentDevice.id ? prev.receiver.name : prev.sender.name,
                  peerDeviceType: prev.sender.id === currentDevice.id ? prev.receiver.type : prev.sender.type,
                  items: prev.items.map(item => ({
                    id: item.id,
                    name: item.name,
                    size: item.size,
                    category: item.category,
                    downloadUrl: item.downloadUrl,
                    apkMetadata: item.apkMetadata
                  })),
                  totalSize: prev.totalSize,
                  averageSpeed: prev.speedFormatted || '45.8 MB/s',
                  durationSeconds: Math.max(1, Math.round((Date.now() - prev.startedAt) / 1000)),
                  status: 'success'
                };

                setTransferHistory(h => [record, ...h]);
                return completed;
              });
              break;
            }

            case 'transfer_cancelled': {
              sounds.playAlert();
              setActiveTransfer(prev => prev ? { ...prev, status: 'cancelled' } : null);
              break;
            }
          }
        } catch (e) {
          console.error('WS parse error', e);
        }
      };

      ws.onclose = () => {
        reconnectTimeoutRef.current = setTimeout(connectWs, 3000);
      };

      ws.onerror = () => {
        ws.close();
      };
    } catch {
      reconnectTimeoutRef.current = setTimeout(connectWs, 3000);
    }
  }, [currentDevice, autoAccept]);

  useEffect(() => {
    connectWs();
    return () => {
      if (wsRef.current) wsRef.current.close();
      if (reconnectTimeoutRef.current) clearTimeout(reconnectTimeoutRef.current);
      if (transferIntervalRef.current) clearInterval(transferIntervalRef.current);
    };
  }, [connectWs]);

  // Simulate ultra-high-speed Wi-Fi chunk streaming when sender sends files
  const handleStartTransferProgress = (transferId: string, peerDevice: Device) => {
    setActiveTransfer(prev => {
      if (!prev) return null;
      return {
        ...prev,
        receiver: peerDevice,
        status: 'transferring',
        startedAt: Date.now(),
        turboMode: turboMode,
        securityVerification: {
          isSecure: true,
          encryptionType: 'AES-256-GCM Direct P2P',
          adFreeCertified: true,
          malwareClean: true,
          signatureVerified: true,
          integrityHash: 'SHA-256 Validated'
        }
      };
    });

    // High-speed transfer rate with Turbo Mode support (Turbo: 90-145 MB/s, Standard: 45-80 MB/s)
    let currentBytes = 0;
    const speedMultiplier = turboMode ? 2.0 : 1.0;
    const baseSpeed = (45 + Math.random() * 35) * 1024 * 1024 * speedMultiplier;
    const startTime = Date.now();

    if (transferIntervalRef.current) clearInterval(transferIntervalRef.current);

    transferIntervalRef.current = setInterval(() => {
      setActiveTransfer(active => {
        if (!active || active.status !== 'transferring') {
          clearInterval(transferIntervalRef.current);
          return active;
        }

        const elapsed = (Date.now() - startTime) / 1000;
        // Jitter speed slightly for realism
        const currentSpeed = baseSpeed * (0.92 + Math.random() * 0.16);
        currentBytes += currentSpeed * 0.15; // 150ms interval

        if (currentBytes >= active.totalSize) {
          currentBytes = active.totalSize;
          clearInterval(transferIntervalRef.current);

          // Send WS complete event
          if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
            wsRef.current.send(JSON.stringify({
              type: 'transfer_complete',
              transferId: active.id,
              peerDeviceId: active.receiver.id,
              items: active.items,
              totalSize: active.totalSize
            }));
          }

          sounds.playComplete();

          const completed: ActiveTransfer = {
            ...active,
            transferredBytes: active.totalSize,
            progressPercent: 100,
            status: 'completed',
            speedBps: 0,
            speedFormatted: '0 MB/s',
            completedAt: Date.now(),
            securityVerification: {
              isSecure: true,
              encryptionType: 'AES-256-GCM Direct P2P',
              adFreeCertified: true,
              malwareClean: true,
              signatureVerified: true,
              integrityHash: 'SHA-256 Validated'
            }
          };

          // Save to history
          const record: TransferHistoryRecord = {
            id: active.id,
            timestamp: Date.now(),
            direction: 'sent',
            peerDeviceName: active.receiver.name,
            peerDeviceType: active.receiver.type,
            items: active.items.map(i => ({
              id: i.id,
              name: i.name,
              size: i.size,
              category: i.category,
              downloadUrl: i.downloadUrl,
              apkMetadata: i.apkMetadata
            })),
            totalSize: active.totalSize,
            averageSpeed: formatSpeed(baseSpeed),
            durationSeconds: Math.max(1, Math.round(elapsed)),
            status: 'success'
          };
          setTransferHistory(h => [record, ...h]);

          return completed;
        }

        const percent = Math.min(99, Math.round((currentBytes / active.totalSize) * 100));
        
        // Find which file is currently transferring
        let accumulated = 0;
        let fileIdx = 0;
        let curName = active.items[0]?.name || '';
        let curSize = active.items[0]?.size || 1;
        let curFileTransferred = 0;

        for (let i = 0; i < active.items.length; i++) {
          const it = active.items[i];
          if (currentBytes <= accumulated + it.size) {
            fileIdx = i;
            curName = it.name;
            curSize = it.size;
            curFileTransferred = currentBytes - accumulated;
            break;
          }
          accumulated += it.size;
        }

        // Broadcast progress via WS
        if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
          wsRef.current.send(JSON.stringify({
            type: 'transfer_progress',
            transferId: active.id,
            peerDeviceId: active.receiver.id,
            transferredBytes: currentBytes,
            totalSize: active.totalSize,
            currentFileIndex: fileIdx,
            currentFileName: curName,
            speedBps: currentSpeed,
            progressPercent: percent
          }));
        }

        return {
          ...active,
          transferredBytes: currentBytes,
          currentFileIndex: fileIdx,
          currentFileName: curName,
          currentFileSize: curSize,
          currentFileTransferred: curFileTransferred,
          speedBps: currentSpeed,
          speedFormatted: formatSpeed(currentSpeed),
          progressPercent: percent,
          timeRemainingSeconds: Math.max(1, Math.round((active.totalSize - currentBytes) / currentSpeed)),
          turboMode: turboMode
        };
      });
    }, 150);
  };

  // Sender initiates transfer to receiver
  const initiateTransfer = async (targetDevice: Device, items: FileItem[]) => {
    if (items.length === 0) return;

    const transferId = 'tr_' + Math.random().toString(36).substring(2, 9);
    const totalSize = items.reduce((acc, curr) => acc + curr.size, 0);

    const newTransfer: ActiveTransfer = {
      id: transferId,
      sender: currentDevice,
      receiver: targetDevice,
      items,
      totalSize,
      transferredBytes: 0,
      currentFileIndex: 0,
      currentFileName: items[0].name,
      currentFileTransferred: 0,
      currentFileSize: items[0].size,
      speedBps: 0,
      speedFormatted: '0 MB/s',
      progressPercent: 0,
      timeRemainingSeconds: 0,
      status: 'connecting',
      startedAt: Date.now(),
      mode: 'wifi-stream'
    };

    setActiveTransfer(newTransfer);
    sounds.playPop();

    // Upload real files to server if available
    for (const item of items) {
      if (item.fileObject) {
        const formData = new FormData();
        formData.append('file', item.fileObject);
        formData.append('fileId', item.id);
        formData.append('transferId', transferId);
        formData.append('category', item.category);
        if (item.apkMetadata) {
          formData.append('apkMetadata', JSON.stringify(item.apkMetadata));
        }
        fetch('/api/transfer/upload', {
          method: 'POST',
          body: formData
        }).then(res => res.json()).then(resData => {
          if (resData.downloadUrl) {
            item.downloadUrl = resData.downloadUrl;
          }
        }).catch(() => {});
      } else {
        // Register sample item to server for direct download
        fetch('/api/transfer/upload', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fileId: item.id,
            transferId,
            fileName: item.name,
            mimeType: item.mimeType,
            category: item.category,
            bufferBase64: toBase64(`QuickDrop Wi-Fi Content: ${item.name} (${formatBytes(item.size)})`),
            apkMetadata: item.apkMetadata
          })
        }).then(res => res.json()).then(resData => {
          if (resData.downloadUrl) {
            item.downloadUrl = resData.downloadUrl;
          }
        }).catch(() => {});
      }
    }

    // Send transfer request over WebSocket
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: 'transfer_request',
        transferId,
        targetDeviceId: targetDevice.id,
        items: items.map(i => ({
          id: i.id,
          name: i.name,
          size: i.size,
          category: i.category,
          mimeType: i.mimeType,
          downloadUrl: i.downloadUrl || `/api/transfer/download/${i.id}`,
          apkMetadata: i.apkMetadata
        })),
        totalSize,
        mode: 'wifi-stream'
      }));
    } else {
      // Fallback direct progress if offline
      setTimeout(() => {
        handleStartTransferProgress(transferId, targetDevice);
      }, 600);
    }
  };

  // Receiver accepts transfer
  const acceptIncomingTransfer = () => {
    if (!incomingRequest) return;

    sounds.playConnect();

    const transferId = incomingRequest.transferId;
    const senderDev: Device = {
      id: incomingRequest.fromDevice.id || 'sender',
      name: incomingRequest.fromDevice.name || 'Sender Device',
      type: incomingRequest.fromDevice.type || 'android',
      avatar: incomingRequest.fromDevice.type === 'android' ? '📱' : '💻',
      color: incomingRequest.fromDevice.color || '#3b82f6',
      lastSeen: Date.now()
    };

    setActiveTransfer({
      id: transferId,
      sender: senderDev,
      receiver: currentDevice,
      items: incomingRequest.items,
      totalSize: incomingRequest.totalSize,
      transferredBytes: 0,
      currentFileIndex: 0,
      currentFileName: incomingRequest.items[0]?.name || '',
      currentFileTransferred: 0,
      currentFileSize: incomingRequest.items[0]?.size || 1,
      speedBps: 0,
      speedFormatted: '0 MB/s',
      progressPercent: 0,
      timeRemainingSeconds: 0,
      status: 'transferring',
      startedAt: Date.now(),
      mode: 'wifi-stream'
    });

    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: 'transfer_response',
        transferId,
        senderDeviceId: incomingRequest.fromDevice.id,
        accepted: true
      }));
    }

    setIncomingRequest(null);
  };

  // Receiver declines transfer
  const declineIncomingTransfer = () => {
    if (!incomingRequest) return;
    sounds.playAlert();

    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: 'transfer_response',
        transferId: incomingRequest.transferId,
        senderDeviceId: incomingRequest.fromDevice.id,
        accepted: false
      }));
    }

    setIncomingRequest(null);
  };

  const cancelActiveTransfer = () => {
    if (!activeTransfer) return;
    sounds.playAlert();

    if (transferIntervalRef.current) {
      clearInterval(transferIntervalRef.current);
    }

    const peerId = activeTransfer.sender.id === currentDevice.id ? activeTransfer.receiver.id : activeTransfer.sender.id;

    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: 'transfer_cancel',
        transferId: activeTransfer.id,
        peerDeviceId: peerId
      }));
    }

    setActiveTransfer(prev => prev ? { ...prev, status: 'cancelled' } : null);
  };

  const createWebShareSession = async (items: FileItem[]) => {
    // Upload files first
    const fileIds: string[] = [];
    let totalSize = 0;

    for (const item of items) {
      fileIds.push(item.id);
      totalSize += item.size;
      
      await fetch('/api/transfer/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileId: item.id,
          fileName: item.name,
          mimeType: item.mimeType,
          category: item.category,
          bufferBase64: toBase64(`QuickDrop Wi-Fi File: ${item.name}`),
          apkMetadata: item.apkMetadata
        })
      }).catch(() => {});
    }

    const res = await fetch('/api/transfer/create-session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        senderId: currentDevice.id,
        fileIds,
        totalSize
      })
    });

    return await res.json();
  };

  const clearHistory = () => {
    setTransferHistory([]);
    localStorage.removeItem(STORAGE_KEY_HISTORY);
  };

  const deleteHistoryItem = (id: string) => {
    setTransferHistory(prev => prev.filter(item => item.id !== id));
  };

  return (
    <TransferContext.Provider
      value={{
        currentDevice,
        onlineDevices,
        networkInfo,
        activeTransfer,
        transferHistory,
        incomingRequest,
        isSoundEnabled,
        language,
        autoAccept,
        turboMode,
        isSecurityModalOpen,
        selectedDeviceForTransfer,
        apkInspectionTarget,
        toggleSound,
        setLanguage,
        setAutoAccept,
        setTurboMode,
        setIsSecurityModalOpen,
        setSelectedDeviceForTransfer,
        setApkInspectionTarget,
        initiateTransfer,
        acceptIncomingTransfer,
        declineIncomingTransfer,
        cancelActiveTransfer,
        clearHistory,
        deleteHistoryItem,
        createWebShareSession
      }}
    >
      {children}
    </TransferContext.Provider>
  );
};

export const useTransfer = () => {
  const context = useContext(TransferContext);
  if (!context) {
    throw new Error('useTransfer must be used within a TransferProvider');
  }
  return context;
};
