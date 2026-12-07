const express = require('express');
const db = require('../db');
const { demoDashboard, runtimeState, ensureFishInventoryTable } = require('../state/pondState');
const {
  handleArduinoTelemetry,
  flush30MinSummaryToDb,
  getSummaryWindowProgress
} = require('../services/arduinoSerialService');

const router = express.Router();

router.get('/health', async (_req, res) => {
  const arduinoOnline = Boolean(
    runtimeState.lastArduinoSeenAt && Date.now() - new Date(runtimeState.lastArduinoSeenAt).getTime() < 15000
  );
  try {
    await db.query('SELECT 1');
    res.json({
      status: 'ok',
      database: 'connected',
      arduino: arduinoOnline ? 'connected' : 'standby',
      serialState: runtimeState.serialState,
      serialMessage: runtimeState.serialMessage,
      lastRawLine: runtimeState.lastRawLine,
      lastDbError: runtimeState.lastDbError,
      lastArduinoSeenAt: runtimeState.lastArduinoSeenAt
    });
  } catch (_e) {
    res.status(503).json({
      status: 'degraded',
      database: 'disconnected',
      arduino: arduinoOnline ? 'connected' : 'standby',
      serialState: runtimeState.serialState,
      serialMessage: runtimeState.serialMessage,
      message: 'Check backend .env and MySQL service.'
    });
  }
});

router.get('/dashboard', async (_req, res) => {
  const arduinoOnline = Boolean(
    runtimeState.lastArduinoSeenAt && Date.now() - new Date(runtimeState.lastArduinoSeenAt).getTime() < 15000
  );
  const arduinoStatus = {
    connected: arduinoOnline,
    lastSeenAt: runtimeState.lastArduinoSeenAt,
    port: process.env.ARDUINO_PORT || 'Wi-Fi / Serial',
    serialState: runtimeState.serialState,
    serialMessage: runtimeState.serialMessage,
    lastDbError: runtimeState.lastDbError
  };

  try {
    await ensureFishInventoryTable();
    const [[pond]] = await db.query('SELECT * FROM ponds ORDER BY id LIMIT 1');
    if (!pond) return res.json({ ...demoDashboard, arduinoStatus });

    const [[reading]] = await db.query(
      'SELECT * FROM sensor_readings WHERE pond_id=? ORDER BY recorded_at DESC LIMIT 1',
      [pond.id]
    );
    const [devices] = await db.query(
      'SELECT device_key, pin_assignment, label, description, is_enabled FROM devices WHERE pond_id=? ORDER BY id',
      [pond.id]
    );
    const [alerts] = await db.query(
      'SELECT id, severity, category, message, created_at FROM alerts WHERE pond_id=? AND is_resolved=FALSE ORDER BY created_at DESC LIMIT 30',
      [pond.id]
    );
    const [feedingEvents] = await db.query(
      'SELECT id, amount_grams, servo_pin, mode, created_at FROM feeding_events WHERE pond_id=? ORDER BY created_at DESC LIMIT 30',
      [pond.id]
    );
    const [readingsHistory] = await db.query(
      'SELECT id, temperature_c, ph, tds_ppm, turbidity_ntu, turbidity_voltage, water_level_cm, water_level_pct, ammonia_mg_l, nitrite_mg_l, nitrate_mg_l, system_state, recorded_at FROM sensor_readings WHERE pond_id=? ORDER BY recorded_at DESC LIMIT 120',
      [pond.id]
    );
    const [fishInventory] = await db.query(
      'SELECT * FROM fish_inventory ORDER BY id DESC'
    );
    let summaries30m = [];
    try {
      const [sumRows] = await db.query(
        'SELECT * FROM sensor_summaries_30m WHERE pond_id=? ORDER BY window_end DESC LIMIT 24',
        [pond.id]
      );
      summaries30m = sumRows;
    } catch (_err) {
      summaries30m = [];
    }
    demoDashboard.fishInventory = fishInventory;

    res.json({
      pond,
      readings: arduinoOnline ? demoDashboard.readings : (reading || demoDashboard.readings),
      devices: devices.length ? devices : demoDashboard.devices,
      alerts,
      feedingEvents,
      readingsHistory: readingsHistory.length ? readingsHistory : demoDashboard.readingsHistory,
      summaries30m,
      summaryProgress: getSummaryWindowProgress(),
      fishInventory,
      arduinoStatus,
      fishStress: demoDashboard.fishStress
    });
  } catch (e) {
    console.error('Database query error (falling back to live/demo state):', e.message);
    res.json({ ...demoDashboard, arduinoStatus });
  }
});

router.get('/ponds', async (_req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM ponds ORDER BY id');
    res.json(rows);
  } catch (_e) {
    res.status(500).json({ error: 'Unable to load ponds.' });
  }
});

router.get('/ponds/:id/readings', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM sensor_readings WHERE pond_id=? ORDER BY recorded_at DESC LIMIT 24',
      [req.params.id]
    );
    res.json(rows);
  } catch (_e) {
    res.status(500).json({ error: 'Unable to load readings.' });
  }
});

router.get('/alerts', async (_req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT a.*, p.name AS pond_name FROM alerts a JOIN ponds p ON p.id=a.pond_id WHERE a.is_resolved=FALSE ORDER BY a.created_at DESC'
    );
    res.json(rows);
  } catch (_e) {
    res.status(500).json({ error: 'Unable to load alerts.' });
  }
});

// Endpoint for Arduino Uno R4 WiFi to push sensor JSON over Wi-Fi or local bridge
router.post('/telemetry', async (req, res) => {
  try {
    await handleArduinoTelemetry(req.body || {});
    const commandsToRun = [...runtimeState.pendingArduinoCommands];
    runtimeState.pendingArduinoCommands = [];
    res.json({ status: 'ok', commands: commandsToRun });
  } catch (_e) {
    res.status(500).json({ error: 'Failed to ingest Arduino telemetry.' });
  }
});

router.post('/summaries/flush', async (_req, res) => {
  try {
    const summary = await flush30MinSummaryToDb(true);
    res.json({
      success: true,
      summary,
      message: summary ? '30-minute sensor summary saved to MySQL.' : 'No sensor data to summarize yet.'
    });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Unable to save summary.' });
  }
});

module.exports = router;
