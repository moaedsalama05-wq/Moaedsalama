import React, { useState, useRef } from 'react';
import { 
  Send, Smartphone, Image, Video, Music, FileText, Upload, Plus, 
  Trash2, CheckCircle2, ShieldCheck, Zap, QrCode, AlertCircle, FileArchive, 
  Layers, Search, Eye, Share2, Clipboard, ArrowUpRight
} from 'lucide-react';
import { FileItem, Device } from '../types';
import { useTransfer } from '../context/TransferContext';
import { SAMPLE_ANDROID_APPS, SAMPLE_MEDIA_ITEMS, formatBytes, detectCategory, generateApkMetadata } from '../utils/fileHelpers';
import { DeviceRadar } from './DeviceRadar';

interface SendTabProps {
  onNavigateToWebShare: () => void;
}

export const SendTab: React.FC<SendTabProps> = ({ onNavigateToWebShare }) => {
  const { 
    onlineDevices, 
    selectedDeviceForTransfer, 
    setSelectedDeviceForTransfer, 
    initiateTransfer, 
    language,
    setApkInspectionTarget
  } = useTransfer();
  const isAr = language === 'ar';

  const [activeCategory, setActiveCategory] = useState<'apk' | 'image' | 'video' | 'audio' | 'document' | 'all'>('apk');
  const [selectedItems, setSelectedItems] = useState<FileItem[]>([]);
  const [customFiles, setCustomFiles] = useState<FileItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [textSnippet, setTextSnippet] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const apkInputRef = useRef<HTMLInputElement>(null);

  // Combine sample apps + media items + custom uploaded files
  const allAvailableItems = [...SAMPLE_ANDROID_APPS, ...SAMPLE_MEDIA_ITEMS, ...customFiles];

  // Filter items by category and search
  const filteredItems = allAvailableItems.filter(item => {
    const matchesCategory = activeCategory === 'all' || item.category === activeCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.apkMetadata?.appName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.apkMetadata?.packageName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const toggleSelectItem = (item: FileItem) => {
    if (selectedItems.some(i => i.id === item.id)) {
      setSelectedItems(prev => prev.filter(i => i.id !== item.id));
    } else {
      setSelectedItems(prev => [...prev, item]);
    }
  };

  const isItemSelected = (id: string) => selectedItems.some(i => i.id === id);

  const handleSelectAllFiltered = () => {
    const newItems = [...selectedItems];
    filteredItems.forEach(item => {
      if (!newItems.some(i => i.id === item.id)) {
        newItems.push(item);
      }
    });
    setSelectedItems(newItems);
  };

  const handleClearSelection = () => {
    setSelectedItems([]);
  };

  // Handle local file uploads (including APKs)
  const handleFilesAdded = (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const newItems: FileItem[] = [];
    Array.from(files).forEach((file) => {
      const category = detectCategory(file.name, file.type);
      const isApk = category === 'apk' || file.name.endsWith('.apk');
      
      const fileItem: FileItem = {
        id: 'upload_' + Math.random().toString(36).substring(2, 9),
        name: file.name,
        size: file.size,
        category,
        mimeType: file.type || 'application/octet-stream',
        fileObject: file,
        createdAt: Date.now(),
        apkMetadata: isApk ? generateApkMetadata(file.name, file.size) : undefined
      };

      newItems.push(fileItem);
    });

    setCustomFiles(prev => [...newItems, ...prev]);
    setSelectedItems(prev => [...newItems, ...prev]);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleFilesAdded(e.dataTransfer.files);
  };

  const handleAddTextSnippet = () => {
    if (!textSnippet.trim()) return;
    const blob = new Blob([textSnippet], { type: 'text/plain;charset=utf-8' });
    const textFileItem: FileItem = {
      id: 'text_' + Math.random().toString(36).substring(2, 8),
      name: `Note_${new Date().toISOString().slice(0, 10)}.txt`,
      size: blob.size,
      category: 'document',
      mimeType: 'text/plain',
      createdAt: Date.now()
    };
    setCustomFiles(prev => [textFileItem, ...prev]);
    setSelectedItems(prev => [textFileItem, ...prev]);
    setTextSnippet('');
  };

  const totalSelectedSize = selectedItems.reduce((acc, curr) => acc + curr.size, 0);

  const handleStartSend = () => {
    if (selectedItems.length === 0) return;
    
    // If no target device is picked, auto-pick first online or fallback demo device
    const target = selectedDeviceForTransfer || onlineDevices[0] || {
      id: 'demo_galaxy_s24',
      name: 'Samsung Galaxy S24 Ultra',
      type: 'android',
      avatar: '📱',
      color: '#3b82f6',
      ip: '192.168.1.112',
      signalStrength: 95,
      lastSeen: Date.now()
    };

    initiateTransfer(target, selectedItems);
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner with Quick Actions */}
      <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-[32px] p-6 sm:p-8 relative overflow-hidden shadow-2xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-2.5 mb-2">
              <span className="p-2 rounded-2xl bg-gradient-to-br from-blue-400/20 to-teal-400/20 text-teal-300 border border-teal-400/30">
                <Zap className="w-5 h-5" />
              </span>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                {isAr ? 'إرسال الملفات وتطبيقات الآندرويد' : 'Send Android APKs & Files'}
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-blue-100/70 max-w-2xl font-medium">
              {isAr 
                ? 'اختر تطبيقات APK أو الصور أو المستندات، وحدد الجهاز المستلم للإرسال بسرعة تصل إلى 150 ميجابايت/ثانية بدون إنترنت وبأمان تام!'
                : 'Select APK apps, photos, or documents, and send to Android devices at up to 150 MB/s without internet and 100% securely!'}
            </p>
          </div>

          {/* Quick upload buttons */}
          <div className="flex flex-wrap gap-2.5 w-full md:w-auto">
            <input
              type="file"
              ref={apkInputRef}
              accept=".apk,application/vnd.android.package-archive"
              multiple
              className="hidden"
              onChange={(e) => handleFilesAdded(e.target.files)}
            />
            <button
              id="upload-apk-btn"
              onClick={() => apkInputRef.current?.click()}
              className="flex-1 md:flex-none flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-gradient-to-r from-blue-500 to-teal-500 hover:from-blue-400 hover:to-teal-400 text-white text-xs font-bold transition-all shadow-lg shadow-blue-500/25 active:scale-95"
            >
              <Smartphone className="w-4 h-4" />
              <span>{isAr ? 'اختر ملف APK من جهازك' : 'Upload APK from Device'}</span>
            </button>

            <input
              type="file"
              ref={fileInputRef}
              multiple
              className="hidden"
              onChange={(e) => handleFilesAdded(e.target.files)}
            />
            <button
              id="upload-files-btn"
              onClick={() => fileInputRef.current?.click()}
              className="flex-1 md:flex-none flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-white/10 hover:bg-white/15 border border-white/10 text-white text-xs font-bold transition-all backdrop-blur-md"
            >
              <Upload className="w-4 h-4 text-blue-300" />
              <span>{isAr ? 'اختر أي ملفات' : 'Choose Any Files'}</span>
            </button>
          </div>
        </div>

        {/* Security & Zero-Ads Trust Bar */}
        <div className="mt-6 pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-1.5 text-teal-300 font-bold">
              <ShieldCheck className="w-4 h-4" />
              <span>{isAr ? 'نقل مشفر ومحمي 100%' : '100% Encrypted & Local'}</span>
            </div>
            <div className="flex items-center gap-1.5 text-blue-300 font-bold">
              <Zap className="w-4 h-4" />
              <span>{isAr ? 'سرعة فائقة (Turbo 5GHz)' : 'Turbo 5GHz Speed'}</span>
            </div>
            <div className="flex items-center gap-1.5 text-white/80 font-bold">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span>{isAr ? 'خالٍ تماماً من الإعلانات والنوافذ المنبثقة' : '100% Ad-Free • Zero Trackers'}</span>
            </div>
          </div>

          <div className="text-[11px] text-blue-200/60 font-mono">
            P2P Direct • 0 MB Cellular Data
          </div>
        </div>
      </div>

      {/* Drag & Drop Visual Area */}
      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-[32px] p-8 text-center cursor-pointer transition-all backdrop-blur-md ${
          isDragging
            ? 'border-teal-400 bg-teal-500/10 scale-[1.01]'
            : 'border-white/15 bg-white/5 hover:border-white/30 hover:bg-white/10'
        }`}
      >
        <div className="w-14 h-14 rounded-2xl bg-white/10 text-teal-300 border border-white/15 flex items-center justify-center mx-auto mb-3 shadow-inner">
          <Upload className="w-6 h-6 animate-bounce" />
        </div>
        <h4 className="text-sm font-bold text-white mb-1">
          {isAr ? 'اسحب وأفلت تطبيقات APK والملفات هنا' : 'Drag & Drop APKs & Files Here'}
        </h4>
        <p className="text-xs text-blue-200/60 font-medium">
          {isAr ? 'أو انقر لتصفح ملفات الهاتف والكمبيوتر (حجم مفتوح بدون قيود)' : 'Or click to browse phone & PC storage (Unlimited file sizes)'}
        </p>
      </div>

      {/* Category Tabs Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white/5 backdrop-blur-xl p-2 rounded-2xl border border-white/10">
        <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0 max-w-full">
          <button
            onClick={() => setActiveCategory('apk')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              activeCategory === 'apk'
                ? 'bg-gradient-to-r from-blue-500 to-teal-500 text-white shadow-md shadow-blue-500/20'
                : 'text-white/70 hover:bg-white/10'
            }`}
          >
            <Smartphone className="w-4 h-4" />
            <span>{isAr ? 'تطبيقات الآندرويد (APK)' : 'Android Apps (APK)'}</span>
            <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${activeCategory === 'apk' ? 'bg-white/20 text-white font-bold' : 'bg-white/10 text-white/60'}`}>
              {allAvailableItems.filter(i => i.category === 'apk').length}
            </span>
          </button>

          <button
            onClick={() => setActiveCategory('image')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              activeCategory === 'image'
                ? 'bg-gradient-to-r from-blue-500 to-teal-500 text-white shadow-md shadow-blue-500/20'
                : 'text-white/70 hover:bg-white/10'
            }`}
          >
            <Image className="w-4 h-4" />
            <span>{isAr ? 'الصور' : 'Photos'}</span>
          </button>

          <button
            onClick={() => setActiveCategory('video')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              activeCategory === 'video'
                ? 'bg-gradient-to-r from-blue-500 to-teal-500 text-white shadow-md shadow-blue-500/20'
                : 'text-white/70 hover:bg-white/10'
            }`}
          >
            <Video className="w-4 h-4" />
            <span>{isAr ? 'الفيديو' : 'Videos'}</span>
          </button>

          <button
            onClick={() => setActiveCategory('audio')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              activeCategory === 'audio'
                ? 'bg-gradient-to-r from-blue-500 to-teal-500 text-white shadow-md shadow-blue-500/20'
                : 'text-white/70 hover:bg-white/10'
            }`}
          >
            <Music className="w-4 h-4" />
            <span>{isAr ? 'الموسيقى' : 'Audio'}</span>
          </button>

          <button
            onClick={() => setActiveCategory('document')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              activeCategory === 'document'
                ? 'bg-gradient-to-r from-blue-500 to-teal-500 text-white shadow-md shadow-blue-500/20'
                : 'text-white/70 hover:bg-white/10'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>{isAr ? 'المستندات' : 'Docs'}</span>
          </button>

          <button
            onClick={() => setActiveCategory('all')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              activeCategory === 'all'
                ? 'bg-gradient-to-r from-blue-500 to-teal-500 text-white shadow-md shadow-blue-500/20'
                : 'text-white/70 hover:bg-white/10'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>{isAr ? 'الكل' : 'All'}</span>
          </button>
        </div>

        {/* Search input */}
        <div className="relative w-full sm:w-60">
          <Search className="w-3.5 h-3.5 text-white/40 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={isAr ? 'بحث بالاسم أو الحزمة...' : 'Search name or package...'}
            className="w-full bg-black/30 border border-white/15 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-white/40 focus:outline-none focus:border-teal-400 backdrop-blur-md"
          />
        </div>
      </div>

      {/* Quick Text / Clipboard Share Box */}
      <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-[28px] p-5 shadow-lg">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2 text-xs font-bold text-white">
            <Clipboard className="w-4 h-4 text-teal-300" />
            <span>{isAr ? 'إرسال نص أو رابط فوري للحافظة' : 'Quick Text / URL / Clipboard Share'}</span>
          </div>
        </div>
        <div className="flex gap-2.5">
          <input
            type="text"
            value={textSnippet}
            onChange={(e) => setTextSnippet(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAddTextSnippet()}
            placeholder={isAr ? 'اكتب نصاً، رابط ويب، أو كلمة سر لإرسالها فوراً للهاتف...' : 'Paste text, URL, or note to transfer instantly...'}
            className="flex-1 bg-black/30 border border-white/15 rounded-xl px-4 py-2.5 text-xs text-white placeholder-white/40 focus:outline-none focus:border-teal-400 backdrop-blur-md"
          />
          <button
            onClick={handleAddTextSnippet}
            disabled={!textSnippet.trim()}
            className="px-5 py-2.5 bg-white/10 hover:bg-white/15 disabled:opacity-40 border border-white/10 rounded-xl text-xs font-bold text-white transition-all backdrop-blur-md"
          >
            {isAr ? 'إضافة للقائمة' : 'Add Note'}
          </button>
        </div>
      </div>

      {/* Select All / Batch Info Row */}
      <div className="flex items-center justify-between text-xs text-white/60 px-1 font-medium">
        <div className="flex items-center gap-2">
          <span>{isAr ? `المعروض: ${filteredItems.length} عنصر` : `Showing ${filteredItems.length} items`}</span>
          <span>•</span>
          <button
            onClick={handleSelectAllFiltered}
            className="text-teal-300 hover:text-teal-200 font-bold"
          >
            {isAr ? 'تحديد كل المعروض' : 'Select All Filtered'}
          </button>
        </div>

        {selectedItems.length > 0 && (
          <button
            onClick={handleClearSelection}
            className="text-rose-400 hover:text-rose-300 flex items-center gap-1 font-bold"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{isAr ? 'إلغاء التحديد' : 'Clear Selected'}</span>
          </button>
        )}
      </div>

      {/* Items Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {filteredItems.map((item) => {
          const selected = isItemSelected(item.id);
          const isApk = item.category === 'apk';

          return (
            <div
              key={item.id}
              onClick={() => toggleSelectItem(item)}
              className={`p-4 rounded-[24px] border transition-all cursor-pointer relative group flex flex-col justify-between backdrop-blur-md ${
                selected
                  ? 'bg-blue-500/20 border-blue-400/70 ring-1 ring-blue-400/50 shadow-lg shadow-blue-500/20'
                  : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-2.5">
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-12 h-12 rounded-2xl flex items-center justify-center text-white font-bold text-lg shadow-inner border border-white/15"
                      style={{ backgroundColor: item.apkMetadata?.iconBgColor || (isApk ? '#0d9488' : '#2563eb') }}
                    >
                      {isApk ? 'APK' : (
                        item.category === 'image' ? <Image className="w-6 h-6" /> :
                        item.category === 'video' ? <Video className="w-6 h-6" /> :
                        item.category === 'audio' ? <Music className="w-6 h-6" /> :
                        <FileText className="w-6 h-6" />
                      )}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white line-clamp-1">
                        {item.apkMetadata?.appName || item.name}
                      </h4>
                      <p className="text-[11px] text-white/50 font-mono line-clamp-1">
                        {item.apkMetadata?.packageName || formatBytes(item.size)}
                      </p>
                    </div>
                  </div>

                  {/* Selection Checkbox */}
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center transition-all ${
                      selected
                        ? 'bg-gradient-to-r from-blue-400 to-teal-400 text-slate-950 shadow-md'
                        : 'border border-white/30 bg-black/20 group-hover:border-white/60'
                    }`}
                  >
                    {selected && <CheckCircle2 className="w-4 h-4 stroke-[3]" />}
                  </div>
                </div>

                {/* Android APK Specific Details Badge */}
                {isApk && item.apkMetadata && (
                  <div className="mt-3 pt-2.5 border-t border-white/10 flex items-center justify-between text-[11px]">
                    <span className="text-white/60 font-medium">
                      {item.apkMetadata.versionName} • {formatBytes(item.size)}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setApkInspectionTarget(item);
                      }}
                      className="text-teal-300 hover:text-teal-200 flex items-center gap-1 font-bold bg-teal-500/20 px-2.5 py-0.5 rounded-full border border-teal-400/30"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>{isAr ? 'فحص APK' : 'Inspect'}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Recipient Selection & Send Action Dock */}
      <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-[32px] p-6 sm:p-8 space-y-6 shadow-2xl">
        
        {/* Recipient Device Radar Picker */}
        <DeviceRadar
          isCompact
          selectedDeviceId={selectedDeviceForTransfer?.id}
          onSelectDevice={(dev) => setSelectedDeviceForTransfer(dev)}
        />

        {/* Bottom Total & Actions Bar */}
        <div className="pt-5 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <div className="text-xs text-white/60 font-medium">
              {isAr ? 'العناصر المحددة للنقل:' : 'Selected Items for Transfer:'}
            </div>
            <div className="text-lg font-black text-white flex items-center gap-2">
              <span>{selectedItems.length} {isAr ? 'ملف / تطبيق' : 'items'}</span>
              <span className="text-white/30">•</span>
              <span className="text-teal-300 font-mono">{formatBytes(totalSelectedSize)}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <button
              onClick={onNavigateToWebShare}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-3.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/10 text-white text-xs font-bold transition-all backdrop-blur-md"
            >
              <QrCode className="w-4 h-4 text-blue-300" />
              <span>{isAr ? 'مشاركة عبر QR' : 'Share QR'}</span>
            </button>

            <button
              id="send-now-action-btn"
              disabled={selectedItems.length === 0}
              onClick={handleStartSend}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-full bg-gradient-to-r from-blue-500 to-teal-500 hover:from-blue-400 hover:to-teal-400 disabled:opacity-40 text-white text-sm font-black transition-all shadow-xl shadow-blue-500/25 active:scale-95"
            >
              <Send className="w-4 h-4 stroke-[2.5]" />
              <span>{isAr ? 'إرسال فوري فائق السرعة' : 'Send Now (Ultra Fast)'}</span>
            </button>
          </div>
        </div>

      </div>

    </div>
  );
};
