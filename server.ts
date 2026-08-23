import express from 'express';
import http from 'http';
import path from 'path';
import { WebSocketServer, WebSocket } from 'ws';
import multer from 'multer';
import JSZip from 'jszip';
import os from 'os';
import { createServer as createViteServer } from 'vite';

const app = express();
const server = http.createServer(app);
const PORT = 3000;

// Enable JSON body parsing
app.use(express.json({ limit: '100mb' }));
app.use(express.urlencoded({ extended: true, limit: '100mb' }));

// In-memory File Storage for uploaded transfer files
interface StoredFile {
  id: string;
  name: string;
  size: number;
  mimeType: string;
  buffer: Buffer;
  category: string;
  uploadedAt: number;
  transferId: string;
  apkMetadata?: any;
}

const fileStore = new Map<string, StoredFile>();
const transferSessions = new Map<string, {
  id: string;
  senderId: string;
  receiverId?: string;
  pinCode: string;
  fileIds: string[];
  totalSize: number;
  createdAt: number;
  status: 'waiting' | 'in-progress' | 'completed';
}>();

// Setup Multer memory storage for ultra-fast Wi-Fi memory streaming
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 250 * 1024 * 1024 } // 250MB per file in memory
});

// Periodic cleanup of files older than 2 hours
setInterval(() => {
  const twoHoursAgo = Date.now() - 2 * 60 * 60 * 1000;
  for (const [id, file] of fileStore.entries()) {
    if (file.uploadedAt < twoHoursAgo) {
      fileStore.delete(id);
    }
  }
  for (const [id, session] of transferSessions.entries()) {
    if (session.createdAt < twoHoursAgo) {
      transferSessions.delete(id);
    }
  }
}, 15 * 60 * 1000);

// Get primary local network IP
function getLocalNetworkIp(): string {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    const netIf = interfaces[name];
    if (netIf) {
      for (const iface of netIf) {
        if (iface.family === 'IPv4' && !iface.internal) {
          return iface.address;
        }
      }
    }
  }
  return '192.168.1.105'; // Fallback
}

// -------------------------------------------------------------
// REST API ENDPOINTS
// -------------------------------------------------------------

// Network Info endpoint
app.get('/api/network-info', (req, res) => {
  const ip = getLocalNetworkIp();
  res.json({
    ssid: 'Wi-Fi_HighSpeed_5G',
    localIp: ip,
    port: PORT,
    isOnline: true,
    type: 'wifi'
  });
});

// Upload file to transfer session
app.post('/api/transfer/upload', upload.single('file'), (req, res) => {
  try {
    const file = req.file;
    const { transferId, fileId, category, apkMetadata } = req.body;

    if (!file && !req.body.bufferBase64) {
      return res.status(400).json({ error: 'No file provided' });
    }

    const id = fileId || 'file_' + Math.random().toString(36).substring(2, 9);
    const fileName = file?.originalname || req.body.fileName || 'file.bin';
    const buffer = file?.buffer || Buffer.from(req.body.bufferBase64 || '', 'base64');
    const size = file?.size || buffer.length;
    const mimeType = file?.mimetype || req.body.mimeType || 'application/octet-stream';
    
    let parsedApkMeta = undefined;
    if (apkMetadata) {
      try {
        parsedApkMeta = typeof apkMetadata === 'string' ? JSON.parse(apkMetadata) : apkMetadata;
      } catch {
        // ignore
      }
    }

    const storedFile: StoredFile = {
      id,
      name: fileName,
      size,
      mimeType,
      buffer,
      category: category || 'other',
      uploadedAt: Date.now(),
      transferId: transferId || 'default',
      apkMetadata: parsedApkMeta
    };

    fileStore.set(id, storedFile);

    // Update transfer session if present
    if (transferId && transferSessions.has(transferId)) {
      const session = transferSessions.get(transferId)!;
      if (!session.fileIds.includes(id)) {
        session.fileIds.push(id);
        session.totalSize += size;
      }
    }

    res.json({
      success: true,
      fileId: id,
      name: fileName,
      size,
      downloadUrl: `/api/transfer/download/${id}`
    });
  } catch (err: any) {
    console.error('Upload error:', err);
    res.status(500).json({ error: err.message || 'Upload failed' });
  }
});

// Create transfer session for QR Code sharing
app.post('/api/transfer/create-session', (req, res) => {
  const { senderId, fileIds, totalSize } = req.body;
  const sessionId = 'drop_' + Math.random().toString(36).substring(2, 8);
  const pinCode = Math.floor(100000 + Math.random() * 900000).toString();

  transferSessions.set(sessionId, {
    id: sessionId,
    senderId: senderId || 'sender',
    pinCode,
    fileIds: fileIds || [],
    totalSize: totalSize || 0,
    createdAt: Date.now(),
    status: 'waiting'
  });

  res.json({
    sessionId,
    pinCode,
    shareUrl: `/share/${sessionId}`
  });
});

// Get session files metadata
app.get('/api/transfer/session/:sessionId', (req, res) => {
  const { sessionId } = req.params;
  const session = transferSessions.get(sessionId);

  if (!session) {
    return res.status(404).json({ error: 'Transfer session not found or expired' });
  }

  const files = session.fileIds.map(fid => {
    const f = fileStore.get(fid);
    if (!f) return null;
    return {
      id: f.id,
      name: f.name,
      size: f.size,
      mimeType: f.mimeType,
      category: f.category,
      downloadUrl: `/api/transfer/download/${f.id}`,
      apkMetadata: f.apkMetadata
    };
  }).filter(Boolean);

  res.json({
    session: {
      id: session.id,
      pinCode: session.pinCode,
      createdAt: session.createdAt,
      totalSize: session.totalSize,
      status: session.status
    },
    files
  });
});

// Direct single file download (High-Speed Local Wi-Fi stream)
app.get('/api/transfer/download/:fileId', (req, res) => {
  const { fileId } = req.params;
  const file = fileStore.get(fileId);

  if (!file) {
    return res.status(404).send('File not found or expired');
  }

  res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(file.name)}"`);
  res.setHeader('Content-Type', file.mimeType || 'application/octet-stream');
  res.setHeader('Content-Length', file.size);
  res.setHeader('Cache-Control', 'public, max-age=3600');

  res.send(file.buffer);
});

// Batch Download all session files as ZIP
app.get('/api/transfer/zip/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;
    const session = transferSessions.get(sessionId);

    if (!session) {
      return res.status(404).send('Session not found');
    }

    const zip = new JSZip();
    let hasFiles = false;

    for (const fid of session.fileIds) {
      const f = fileStore.get(fid);
      if (f) {
        zip.file(f.name, f.buffer);
        hasFiles = true;
      }
    }

    if (!hasFiles) {
      return res.status(404).send('No active files in this session');
    }

    const zipBuffer = await zip.generateAsync({
      type: 'nodebuffer',
      compression: 'DEFLATE',
      compressionOptions: { level: 4 } // fast compression for high speed Wi-Fi
    });

    res.setHeader('Content-Disposition', `attachment; filename="QuickDrop_Files_${sessionId}.zip"`);
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Length', zipBuffer.length);

    res.send(zipBuffer);
  } catch (err: any) {
    console.error('ZIP generation error:', err);
    res.status(500).send('Error packaging zip file');
  }
});

// -------------------------------------------------------------
// WEBSOCKET REAL-TIME DISCOVERY & SIGNALING ENGINE
// -------------------------------------------------------------

interface ConnectedClient {
  ws: WebSocket;
  deviceId: string;
  name: string;
  type: 'android' | 'desktop' | 'ios' | 'other';
  ip: string;
  avatar: string;
  color: string;
  pinCode?: string;
  lastSeen: number;
}

const clients = new Map<string, ConnectedClient>();

const wss = new WebSocketServer({ noServer: true });

server.on('upgrade', (request, socket, head) => {
  const pathname = request.url ? new URL(request.url, `http://${request.headers.host}`).pathname : '';
  if (pathname === '/ws' || pathname === '/ws/') {
    wss.handleUpgrade(request, socket, head, (ws) => {
      wss.emit('connection', ws, request);
    });
  }
});

function broadcastDeviceList() {
  const deviceList = Array.from(clients.values()).map(c => ({
    id: c.deviceId,
    name: c.name,
    type: c.type,
    ip: c.ip,
    avatar: c.avatar,
    color: c.color,
    signalStrength: Math.floor(85 + Math.random() * 15),
    lastSeen: c.lastSeen
  }));

  const msg = JSON.stringify({
    type: 'device_list',
    devices: deviceList
  });

  for (const client of clients.values()) {
    if (client.ws.readyState === WebSocket.OPEN) {
      client.ws.send(msg);
    }
  }
}

wss.on('connection', (ws: WebSocket, req: http.IncomingMessage) => {
  let currentDeviceId = '';
  const clientIp = (req.headers['x-forwarded-for'] as string)?.split(',')[0] || req.socket.remoteAddress || '192.168.1.100';

  ws.on('message', (raw) => {
    try {
      const data = JSON.parse(raw.toString());
      
      switch (data.type) {
        case 'register': {
          currentDeviceId = data.deviceId || 'dev_' + Math.random().toString(36).substring(2, 9);
          const clientInfo: ConnectedClient = {
            ws,
            deviceId: currentDeviceId,
            name: data.name || 'Android Device',
            type: data.deviceType || 'android',
            ip: clientIp,
            avatar: data.avatar || '📱',
            color: data.color || '#3b82f6',
            pinCode: data.pinCode,
            lastSeen: Date.now()
          };
          clients.set(currentDeviceId, clientInfo);
          
          ws.send(JSON.stringify({
            type: 'registered',
            deviceId: currentDeviceId,
            localIp: getLocalNetworkIp()
          }));

          broadcastDeviceList();
          break;
        }

        case 'heartbeat': {
          if (currentDeviceId && clients.has(currentDeviceId)) {
            const c = clients.get(currentDeviceId)!;
            c.lastSeen = Date.now();
          }
          break;
        }

        // WebRTC Signaling: relay offer/answer/candidate
        case 'signal': {
          const target = clients.get(data.targetDeviceId);
          if (target && target.ws.readyState === WebSocket.OPEN) {
            target.ws.send(JSON.stringify({
              type: 'signal',
              fromDeviceId: currentDeviceId,
              signalData: data.signalData
            }));
          }
          break;
        }

        // Transfer Request from Sender to Receiver
        case 'transfer_request': {
          const target = clients.get(data.targetDeviceId);
          if (target && target.ws.readyState === WebSocket.OPEN) {
            target.ws.send(JSON.stringify({
              type: 'incoming_transfer_request',
              transferId: data.transferId,
              fromDevice: {
                id: currentDeviceId,
                name: clients.get(currentDeviceId)?.name || 'Unknown Sender',
                type: clients.get(currentDeviceId)?.type || 'android',
                color: clients.get(currentDeviceId)?.color || '#3b82f6'
              },
              items: data.items,
              totalSize: data.totalSize,
              mode: data.mode || 'wifi-stream'
            }));
          } else {
            // Target not online via WS, return error to sender
            ws.send(JSON.stringify({
              type: 'transfer_error',
              transferId: data.transferId,
              message: 'الجهاز المستلم غير متصل حالياً'
            }));
          }
          break;
        }

        // Receiver response (accept or decline)
        case 'transfer_response': {
          const sender = clients.get(data.senderDeviceId);
          if (sender && sender.ws.readyState === WebSocket.OPEN) {
            sender.ws.send(JSON.stringify({
              type: 'transfer_response',
              transferId: data.transferId,
              accepted: data.accepted,
              receiverDevice: {
                id: currentDeviceId,
                name: clients.get(currentDeviceId)?.name || 'Receiver',
                type: clients.get(currentDeviceId)?.type || 'android'
              }
            }));
          }
          break;
        }

        // Transfer Progress Broadcast
        case 'transfer_progress': {
          const peerId = data.peerDeviceId;
          const peer = clients.get(peerId);
          if (peer && peer.ws.readyState === WebSocket.OPEN) {
            peer.ws.send(JSON.stringify({
              type: 'transfer_progress',
              transferId: data.transferId,
              transferredBytes: data.transferredBytes,
              totalSize: data.totalSize,
              currentFileIndex: data.currentFileIndex,
              currentFileName: data.currentFileName,
              speedBps: data.speedBps,
              progressPercent: data.progressPercent
            }));
          }
          break;
        }

        // Transfer Completed
        case 'transfer_complete': {
          const peer = clients.get(data.peerDeviceId);
          if (peer && peer.ws.readyState === WebSocket.OPEN) {
            peer.ws.send(JSON.stringify({
              type: 'transfer_complete',
              transferId: data.transferId,
              items: data.items,
              totalSize: data.totalSize
            }));
          }
          break;
        }

        // Transfer Cancelled
        case 'transfer_cancel': {
          const peer = clients.get(data.peerDeviceId);
          if (peer && peer.ws.readyState === WebSocket.OPEN) {
            peer.ws.send(JSON.stringify({
              type: 'transfer_cancelled',
              transferId: data.transferId
            }));
          }
          break;
        }
      }
    } catch (e) {
      console.error('WebSocket message parsing error:', e);
    }
  });

  ws.on('close', () => {
    if (currentDeviceId) {
      clients.delete(currentDeviceId);
      broadcastDeviceList();
    }
  });
});

// -------------------------------------------------------------
// VITE OR STATIC SERVING
// -------------------------------------------------------------

async function start() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`⚡ QuickDrop Wi-Fi Server running on http://0.0.0.0:${PORT}`);
  });
}

start();
