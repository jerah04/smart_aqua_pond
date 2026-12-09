require('dotenv').config();
const express = require('express');
const cors = require('cors');

const dashboardRoutes = require('./routes/dashboardRoutes');
const controlRoutes = require('./routes/controlRoutes');
const fishInventoryRoutes = require('./routes/fishInventoryRoutes');
const cameraRoutes = require('./routes/cameraRoutes');
const { initOptionalSerialBridge } = require('./services/arduinoSerialService');

const app = express();
<<<<<<< HEAD
const allowedOrigins = new Set([
  process.env.FRONTEND_ORIGIN,
  'http://localhost:3000',
  'http://localhost:3001'
].filter(Boolean));
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.has(origin)) return callback(null, true);
    return callback(new Error('Frontend origin is not allowed.'));
  }
}));
app.use(express.json());
=======
app.use(cors());
app.use(express.json({ limit: '10mb' }));
>>>>>>> fba691920556ced29c454e5610624b23e7858d6d

<<<<<<< HEAD:backend/src/server.js
const demoDashboard = {
  pond: { id: 1, name: 'Pond Alpha', species: 'Nile Tilapia', volume_liters: 12000, status: 'healthy' },
  readings: { temperature_c: 27.4, ph: 7.3, turbidity_ntu: 18.5, tds_mg_l: 320, water_level_percent: 72, recorded_at: new Date().toISOString() },
  devices: [{ device_key: 'aerator', label: 'Pond aerator', is_enabled: true }, { device_key: 'pump', label: 'Water circulation pump', is_enabled: false }],
  alerts: [{ id: 1, severity: 'warning', category: 'Fish health', message: 'Camera review recommended: unusual surface activity detected.', created_at: new Date().toISOString() }]
};

app.get('/api/health', async (_req, res) => {
  try { await db.query('SELECT 1'); res.json({ status: 'ok', database: 'connected' }); }
  catch (e) { res.status(503).json({ status: 'degraded', database: 'disconnected', message: 'Check backend .env and MySQL service.' }); }
=======
// Root endpoint to inform users to open the frontend on port 3000
app.get('/', (_req, res) => {
  res.send(`
    <html>
      <head><title>SMART Aqua Pond API</title></head>
      <body style="font-family: system-ui, sans-serif; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; background: #0f172a; color: #f8fafc;">
        <div style="text-align: center; max-width: 500px; padding: 2rem; background: #1e293b; border-radius: 12px; border: 1px solid #334155;">
          <h1 style="color: #38bdf8; margin-top: 0;">SMART Aqua Pond API</h1>
          <p style="color: #94a3b8; line-height: 1.6;">The backend server is running on port 4000.</p>
          <p style="margin: 1.5rem 0;">To view the <strong>Dashboard & Control Interface</strong>, open port 3000:</p>
          <a href="http://localhost:3000" style="display: inline-block; background: #0284c7; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold;">Open Dashboard (http://localhost:3000)</a>
        </div>
      </body>
    </html>
  `);
>>>>>>> arduino-prototype:smart-aqua-pond-prototype/smart-aqua-pond/backend/src/server.js
});

<<<<<<< HEAD
app.get('/api/dashboard', async (_req, res) => {
  try {
    const [[pond]] = await db.query('SELECT * FROM ponds ORDER BY id LIMIT 1');
    if (!pond) return res.json(demoDashboard);
    const [[reading]] = await db.query('SELECT * FROM sensor_readings WHERE pond_id=? ORDER BY recorded_at DESC LIMIT 1', [pond.id]);
    const [devices] = await db.query('SELECT device_key, label, is_enabled FROM devices WHERE pond_id=?', [pond.id]);
    const [alerts] = await db.query('SELECT id, severity, category, message, created_at FROM alerts WHERE pond_id=? AND is_resolved=FALSE ORDER BY created_at DESC LIMIT 8', [pond.id]);
    const readings = reading ? {
      temperature_c: reading.temperature_c ?? demoDashboard.readings.temperature_c,
      ph: reading.ph ?? demoDashboard.readings.ph,
      turbidity_ntu: reading.turbidity_ntu ?? demoDashboard.readings.turbidity_ntu,
      tds_mg_l: reading.tds_mg_l ?? demoDashboard.readings.tds_mg_l,
      water_level_percent: reading.water_level_percent ?? demoDashboard.readings.water_level_percent,
      recorded_at: reading.recorded_at
    } : demoDashboard.readings;
    res.json({ pond, readings, devices, alerts });
  } catch (e) { console.error(e.message); res.status(500).json({ error: 'Unable to load dashboard data.' }); }
});

app.get('/api/ponds', async (_req, res) => {
  try { const [rows] = await db.query('SELECT * FROM ponds ORDER BY id'); res.json(rows); }
  catch (e) { res.status(500).json({ error: 'Unable to load ponds.' }); }
});

app.get('/api/ponds/:id/readings', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM sensor_readings WHERE pond_id=? ORDER BY recorded_at DESC LIMIT 24', [req.params.id]);
    res.json(rows);
  } catch (e) { res.status(500).json({ error: 'Unable to load readings.' }); }
});

app.get('/api/alerts', async (_req, res) => {
  try { const [rows] = await db.query('SELECT a.*, p.name AS pond_name FROM alerts a JOIN ponds p ON p.id=a.pond_id WHERE a.is_resolved=FALSE ORDER BY a.created_at DESC'); res.json(rows); }
  catch (e) { res.status(500).json({ error: 'Unable to load alerts.' }); }
});

app.post('/api/controls', async (req, res) => {
  const { device, enabled } = req.body || {};
  if (!['aerator', 'pump'].includes(device) || typeof enabled !== 'boolean') return res.status(400).json({ error: 'device must be aerator or pump and enabled must be boolean.' });
  try {
    const [result] = await db.query('UPDATE devices SET is_enabled=? WHERE device_key=? AND pond_id=(SELECT id FROM ponds ORDER BY id LIMIT 1)', [enabled, device]);
    if (!result.affectedRows) return res.status(404).json({ error: 'Device not found. Run database/schema.sql first.' });
    res.json({ success: true, device, enabled, message: `${device} set ${enabled ? 'on' : 'off'} in prototype database.` });
  } catch (e) { res.status(500).json({ error: 'Unable to update device state.' }); }
});

app.post('/api/feeder', async (req, res) => {
  const amountGrams = Number(req.body?.amountGrams);
  if (!Number.isFinite(amountGrams) || amountGrams < 1 || amountGrams > 1000) return res.status(400).json({ error: 'amountGrams must be between 1 and 1000.' });
  try {
    await db.query("INSERT INTO feeding_events (pond_id, amount_grams, mode) VALUES ((SELECT id FROM ponds ORDER BY id LIMIT 1), ?, 'manual')", [amountGrams]);
    res.json({ success: true, amountGrams, message: `Recorded a ${amountGrams} g feeding event.` });
  } catch (e) { res.status(500).json({ error: 'Unable to record feeding event.' }); }
});
=======
// Mount modular API route groups under /api
app.use('/api', dashboardRoutes);
app.use('/api', controlRoutes);
app.use('/api', fishInventoryRoutes);
app.use('/api', cameraRoutes);
>>>>>>> fba691920556ced29c454e5610624b23e7858d6d

const port = Number(process.env.PORT || 4000);
app.listen(port, () => {
  console.log(`SMART Aqua Pond API running at http://localhost:${port}`);
  initOptionalSerialBridge();
});
