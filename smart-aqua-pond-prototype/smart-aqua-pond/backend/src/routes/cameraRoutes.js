const express = require('express');

const router = express.Router();

// In-memory live webcam relay state (laptop USB webcam -> cellphone viewer)
let latestFrameBuffer = null;
let latestMeta = {
  updatedAt: 0,
  fishCount: 0,
  species: '',
  stressStatus: 'NORMAL'
};

const LIVE_TIMEOUT_MS = 5000;
let remoteCommand = {
  action: null, // 'START' | 'STOP' | null
  seq: 0,
  updatedAt: 0
};

function isCameraLive() {
  return Boolean(latestFrameBuffer && Date.now() - latestMeta.updatedAt < LIVE_TIMEOUT_MS);
}

// Laptop pushes compressed JPEG frame (~2 fps) while USB webcam is active
router.post('/camera/frame', (req, res) => {
  try {
    const { imageDataUrl, fishCount, species, stressStatus } = req.body || {};
    if (!imageDataUrl || typeof imageDataUrl !== 'string') {
      return res.status(400).json({ error: 'imageDataUrl is required' });
    }
    const base64 = imageDataUrl.includes(',') ? imageDataUrl.split(',')[1] : imageDataUrl;
    const buf = Buffer.from(base64, 'base64');
    if (buf.length < 100 || buf.length > 2 * 1024 * 1024) {
      return res.status(400).json({ error: 'Invalid frame size' });
    }
    latestFrameBuffer = buf;
    latestMeta = {
      updatedAt: Date.now(),
      fishCount: Number.isFinite(Number(fishCount)) ? Number(fishCount) : 0,
      species: typeof species === 'string' ? species : '',
      stressStatus: typeof stressStatus === 'string' ? stressStatus : 'NORMAL'
    };
    return res.json({ ok: true, updatedAt: latestMeta.updatedAt });
  } catch (_e) {
    return res.status(500).json({ error: 'Failed to store camera frame' });
  }
});

// Laptop notifies backend immediately when USB webcam is turned off
router.post('/camera/stop', (_req, res) => {
  latestFrameBuffer = null;
  latestMeta.updatedAt = 0;
  return res.json({ ok: true, live: false });
});

// Remote cellphone requests Laptop to turn USB webcam ON or OFF
router.post('/camera/command', (req, res) => {
  const action = String(req.body?.action || '').toUpperCase();
  if (action !== 'START' && action !== 'STOP') {
    return res.status(400).json({ error: 'action must be START or STOP' });
  }
  remoteCommand = {
    action,
    seq: remoteCommand.seq + 1,
    updatedAt: Date.now()
  };
  if (action === 'STOP') {
    latestFrameBuffer = null;
    latestMeta.updatedAt = 0;
  }
  return res.json({ ok: true, command: remoteCommand });
});

// Cellphone & Laptop poll this to know whether laptop webcam is ON/OFF and check remote commands
router.get('/camera/status', (_req, res) => {
  const live = isCameraLive();
  return res.json({
    live,
    updatedAt: live ? new Date(latestMeta.updatedAt).toISOString() : null,
    fishCount: live ? latestMeta.fishCount : 0,
    species: live ? latestMeta.species : '',
    stressStatus: live ? latestMeta.stressStatus : 'OFFLINE',
    command: remoteCommand
  });
});

// Cellphone loads the latest live JPEG frame (works over plain HTTP & Next.js rewrites)
router.get('/camera/latest.jpg', (_req, res) => {
  if (!isCameraLive() || !latestFrameBuffer) {
    return res.status(404).json({ error: 'Laptop webcam is offline' });
  }
  res.setHeader('Content-Type', 'image/jpeg');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  return res.send(latestFrameBuffer);
});

module.exports = router;
