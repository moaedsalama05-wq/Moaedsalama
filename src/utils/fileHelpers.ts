import { FileCategory, ApkMetadata, FileItem } from '../types';

export function formatBytes(bytes: number, decimals: number = 2): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

export function formatSpeed(bytesPerSec: number): string {
  if (bytesPerSec === 0) return '0 KB/s';
  const mb = bytesPerSec / (1024 * 1024);
  if (mb >= 1) {
    return `${mb.toFixed(1)} MB/s`;
  }
  const kb = bytesPerSec / 1024;
  return `${kb.toFixed(1)} KB/s`;
}

export function toBase64(str: string): string {
  try {
    const bytes = new TextEncoder().encode(str);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  } catch {
    return btoa(unescape(encodeURIComponent(str)));
  }
}

export function detectCategory(fileName: string, mimeType?: string): FileCategory {
  const ext = fileName.split('.').pop()?.toLowerCase() || '';
  
  if (ext === 'apk' || mimeType === 'application/vnd.android.package-archive') {
    return 'apk';
  }
  if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'bmp', 'heic'].includes(ext) || mimeType?.startsWith('image/')) {
    return 'image';
  }
  if (['mp4', 'mkv', 'webm', 'mov', 'avi', '3gp', 'flv'].includes(ext) || mimeType?.startsWith('video/')) {
    return 'video';
  }
  if (['mp3', 'wav', 'ogg', 'm4a', 'flac', 'aac', 'opus'].includes(ext) || mimeType?.startsWith('audio/')) {
    return 'audio';
  }
  if (['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt', 'rtf', 'csv', 'md'].includes(ext) || mimeType?.startsWith('text/') || mimeType?.includes('pdf') || mimeType?.includes('document') || mimeType?.includes('spreadsheet')) {
    return 'document';
  }
  if (['zip', 'rar', '7z', 'tar', 'gz', 'bz2'].includes(ext) || mimeType?.includes('zip') || mimeType?.includes('tar') || mimeType?.includes('compressed')) {
    return 'archive';
  }
  return 'other';
}

export function generateApkMetadata(fileName: string, size: number): ApkMetadata {
  const cleanName = fileName.replace(/\.apk$/i, '').replace(/[-_]/g, ' ');
  const titleCase = cleanName.charAt(0).toUpperCase() + cleanName.slice(1);
  const pkgName = 'com.android.' + fileName.toLowerCase().replace(/[^a-z0-9]/g, '');

  return {
    appName: titleCase,
    packageName: pkgName || 'com.example.androidapp',
    versionName: 'v2.4.0',
    versionCode: 24,
    minSdk: 26, // Android 8.0+
    targetSdk: 34, // Android 14
    sizeFormatted: formatBytes(size),
    iconBgColor: '#10b981',
    permissions: [
      'android.permission.INTERNET',
      'android.permission.ACCESS_NETWORK_STATE',
      'android.permission.READ_EXTERNAL_STORAGE',
      'android.permission.WRITE_EXTERNAL_STORAGE',
      'android.permission.VIBRATE',
    ],
    category: 'الأدوات والإنتاجية (Tools)'
  };
}

// Preset Library of Popular Android Apps ready to share/extract
export const SAMPLE_ANDROID_APPS: FileItem[] = [
  {
    id: 'apk-quickshare-pro',
    name: 'QuickDrop_Transfer_v3.2.apk',
    size: 18 * 1024 * 1024,
    category: 'apk',
    mimeType: 'application/vnd.android.package-archive',
    createdAt: Date.now() - 3600000,
    apkMetadata: {
      appName: 'QuickDrop Wi-Fi Transfer',
      packageName: 'com.quickdrop.wifi.transfer',
      versionName: 'v3.2.1',
      versionCode: 321,
      minSdk: 24,
      targetSdk: 34,
      sizeFormatted: '18.4 MB',
      iconBgColor: '#3b82f6',
      permissions: [
        'android.permission.NEARBY_WIFI_DEVICES',
        'android.permission.ACCESS_FINE_LOCATION',
        'android.permission.CHANGE_WIFI_STATE',
        'android.permission.INTERNET',
        'android.permission.READ_MEDIA_IMAGES',
        'android.permission.READ_MEDIA_VIDEO',
      ],
      category: 'نقل الملفات والواي فاي (File Transfer)'
    }
  },
  {
    id: 'apk-media-player',
    name: 'VLC_Player_Android_v3.5.apk',
    size: 42 * 1024 * 1024,
    category: 'apk',
    mimeType: 'application/vnd.android.package-archive',
    createdAt: Date.now() - 7200000,
    apkMetadata: {
      appName: 'VLC Media Player Pro',
      packageName: 'org.videolan.vlc',
      versionName: 'v3.5.4',
      versionCode: 354,
      minSdk: 21,
      targetSdk: 34,
      sizeFormatted: '42.0 MB',
      iconBgColor: '#f97316',
      permissions: [
        'android.permission.READ_EXTERNAL_STORAGE',
        'android.permission.WAKE_LOCK',
        'android.permission.MODIFY_AUDIO_SETTINGS',
        'android.permission.FOREGROUND_SERVICE',
      ],
      category: 'مشغل الوسائط والفيديو (Video & Music)'
    }
  },
  {
    id: 'apk-file-manager',
    name: 'Solid_Explorer_Manager_v2.8.apk',
    size: 26 * 1024 * 1024,
    category: 'apk',
    mimeType: 'application/vnd.android.package-archive',
    createdAt: Date.now() - 10800000,
    apkMetadata: {
      appName: 'Solid File Explorer Pro',
      packageName: 'pl.solidexplorer2',
      versionName: 'v2.8.31',
      versionCode: 2831,
      minSdk: 23,
      targetSdk: 34,
      sizeFormatted: '26.8 MB',
      iconBgColor: '#10b981',
      permissions: [
        'android.permission.MANAGE_EXTERNAL_STORAGE',
        'android.permission.REQUEST_INSTALL_PACKAGES',
        'android.permission.INTERNET',
        'android.permission.ACCESS_NETWORK_STATE',
      ],
      category: 'إدارة الملفات وحزم APK (File Manager)'
    }
  },
  {
    id: 'apk-camera-hd',
    name: 'Open_Camera_HD_v1.51.apk',
    size: 12 * 1024 * 1024,
    category: 'apk',
    mimeType: 'application/vnd.android.package-archive',
    createdAt: Date.now() - 14400000,
    apkMetadata: {
      appName: 'Open Camera HD Ultra',
      packageName: 'net.sourceforge.opencamera',
      versionName: 'v1.51.1',
      versionCode: 1511,
      minSdk: 21,
      targetSdk: 34,
      sizeFormatted: '12.2 MB',
      iconBgColor: '#8b5cf6',
      permissions: [
        'android.permission.CAMERA',
        'android.permission.RECORD_AUDIO',
        'android.permission.WRITE_EXTERNAL_STORAGE',
        'android.permission.ACCESS_FINE_LOCATION',
      ],
      category: 'التصوير والكاميرا (Photography)'
    }
  },
  {
    id: 'apk-calculator-math',
    name: 'Scientific_Calculator_Plus_v4.0.apk',
    size: 8 * 1024 * 1024,
    category: 'apk',
    mimeType: 'application/vnd.android.package-archive',
    createdAt: Date.now() - 18000000,
    apkMetadata: {
      appName: 'Scientific Calc & Grapher',
      packageName: 'com.scientific.calc.pro',
      versionName: 'v4.0.2',
      versionCode: 402,
      minSdk: 21,
      targetSdk: 34,
      sizeFormatted: '8.1 MB',
      iconBgColor: '#ec4899',
      permissions: [
        'android.permission.VIBRATE',
      ],
      category: 'أدوات وحاسبة علمية (Education & Tools)'
    }
  }
];

// Preset library of sample media for quick demo testing
export const SAMPLE_MEDIA_ITEMS: FileItem[] = [
  {
    id: 'sample-img-1',
    name: 'Desert_Sunset_4K_Android.jpg',
    size: 4.8 * 1024 * 1024,
    category: 'image',
    mimeType: 'image/jpeg',
    createdAt: Date.now() - 500000,
  },
  {
    id: 'sample-img-2',
    name: 'Nature_Mountains_Wallpaper.png',
    size: 7.2 * 1024 * 1024,
    category: 'image',
    mimeType: 'image/png',
    createdAt: Date.now() - 1200000,
  },
  {
    id: 'sample-vid-1',
    name: 'Android_14_Feature_Walkthrough.mp4',
    size: 48.5 * 1024 * 1024,
    category: 'video',
    mimeType: 'video/mp4',
    createdAt: Date.now() - 3600000,
  },
  {
    id: 'sample-doc-1',
    name: 'Android_App_Development_Guide_2026.pdf',
    size: 15.3 * 1024 * 1024,
    category: 'document',
    mimeType: 'application/pdf',
    createdAt: Date.now() - 7200000,
  },
  {
    id: 'sample-aud-1',
    name: 'Ambient_Chill_Beats_320kbps.mp3',
    size: 9.8 * 1024 * 1024,
    category: 'audio',
    mimeType: 'audio/mpeg',
    createdAt: Date.now() - 9000000,
  }
];
