export type DeviceType = 'android' | 'desktop' | 'ios' | 'other';

export interface Device {
  id: string;
  name: string;
  type: DeviceType;
  model?: string;
  ip?: string;
  avatar: string;
  color: string;
  isSelf?: boolean;
  signalStrength?: number; // 1-100
  lastSeen: number;
}

export type FileCategory = 'apk' | 'image' | 'video' | 'audio' | 'document' | 'archive' | 'text' | 'other';

export interface ApkMetadata {
  appName: string;
  packageName: string;
  versionName: string;
  versionCode?: number;
  minSdk?: number;
  targetSdk?: number;
  sizeFormatted: string;
  icon?: string;
  iconBgColor?: string;
  permissions: string[];
  category?: string;
}

export interface FileItem {
  id: string;
  name: string;
  size: number;
  category: FileCategory;
  mimeType: string;
  dataUrl?: string; // For previews/small files
  fileObject?: File; // Actual file reference if available
  downloadUrl?: string;
  apkMetadata?: ApkMetadata;
  createdAt: number;
}

export type TransferStatus = 'pending' | 'connecting' | 'transferring' | 'completed' | 'failed' | 'cancelled';

export interface SecurityVerification {
  isSecure: boolean;
  encryptionType: string;
  adFreeCertified: boolean;
  malwareClean: boolean;
  signatureVerified: boolean;
  integrityHash: string;
}

export interface ActiveTransfer {
  id: string;
  sender: Device;
  receiver: Device;
  items: FileItem[];
  totalSize: number;
  transferredBytes: number;
  currentFileIndex: number;
  currentFileName: string;
  currentFileTransferred: number;
  currentFileSize: number;
  speedBps: number; // bytes per second
  speedFormatted: string; // e.g. "95.2 MB/s"
  progressPercent: number;
  timeRemainingSeconds: number;
  status: TransferStatus;
  startedAt: number;
  completedAt?: number;
  errorMessage?: string;
  mode: 'p2p-webrtc' | 'wifi-stream' | 'qr-download';
  turboMode?: boolean;
  securityVerification?: SecurityVerification;
}

export interface TransferHistoryRecord {
  id: string;
  timestamp: number;
  direction: 'sent' | 'received';
  peerDeviceName: string;
  peerDeviceType: DeviceType;
  items: {
    id: string;
    name: string;
    size: number;
    category: FileCategory;
    downloadUrl?: string;
    dataUrl?: string;
    apkMetadata?: ApkMetadata;
  }[];
  totalSize: number;
  averageSpeed: string;
  durationSeconds: number;
  status: 'success' | 'failed';
}

export interface NetworkInfo {
  ssid: string;
  localIp: string;
  port: number;
  isOnline: boolean;
  type: 'wifi' | 'hotspot' | 'ethernet' | 'local';
}
