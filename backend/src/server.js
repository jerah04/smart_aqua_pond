require('dotenv').config();
const express = require('express');
const cors = require('cors');

const dashboardRoutes = require('./routes/dashboardRoutes');
const controlRoutes = require('./routes/controlRoutes');
const fishInventoryRoutes = require('./routes/fishInventoryRoutes');
const cameraRoutes = require('./routes/cameraRoutes');
const { initOptionalSerialBridge } = require('./services/arduinoSerialService');

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

<<<<<<< HEAD:backend/src/server.js
const demoDashboard = {
  pond: { id: 1, name: 'Pond Alpha', species: 'Nile Tilapia', volume_liters: 12000, status: 'healthy' },
  readings: { temperature_c: 27.4, ph: 7.3, ammonia_mg_l: 0.12, turbidity_ntu: 18.5, recorded_at: new Date().toISOString() },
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

// Mount modular API route groups under /api
app.use('/api', dashboardRoutes);
app.use('/api', controlRoutes);
app.use('/api', fishInventoryRoutes);
app.use('/api', cameraRoutes);

const port = Number(process.env.PORT || 4000);
app.listen(port, () => {
  console.log(`SMART Aqua Pond API running at http://localhost:${port}`);
  initOptionalSerialBridge();
});
