const express = require('express');
const db = require('../db');
const { demoDashboard, queueArduinoCommand } = require('../state/pondState');
const { evaluateFishStressAndAutoRespond } = require('../services/fishStressService');

const router = express.Router();

// Endpoint for USB Webcam Vision Analyzer or Operator to report fish behavior & trigger automatic actuation
router.post('/fish-stress', async (req, res) => {
  try {
    const result = await evaluateFishStressAndAutoRespond(req.body || {});
    res.json({
      success: true,
      fishStress: result,
      message: `${result.behavior} (Score: ${result.stressScore}%). ${result.lastAutoAction}`
    });
  } catch (_e) {
    res.status(500).json({ error: 'Unable to evaluate fish stress.' });
  }
});

// Control Relay Channels (Drain Pump CH1/D4, Refill Pump CH2/D5, Aerator CH3/D6) or System Actions
router.post('/controls', async (req, res) => {
  const { device, enabled, action } = req.body || {};

  if (action && ['WATER_CHANGE', 'STOP', 'RESUME'].includes(action)) {
    queueArduinoCommand(action);
    demoDashboard.readings.system_state =
      action === 'WATER_CHANGE' ? 'DRAINING' : action === 'STOP' ? 'EMERGENCY_STOP' : 'NORMAL';
    return res.json({
      success: true,
      action,
      message: `Command "${action}" sent to Arduino Uno R4 WiFi controller.`
    });
  }

  if (!['drain_pump', 'refill_pump', 'aerator'].includes(device) || typeof enabled !== 'boolean') {
    return res.status(400).json({
      error: 'device must be drain_pump, refill_pump, or aerator and enabled must be boolean.'
    });
  }

  const commandMap = {
    drain_pump: enabled ? 'DRAIN_ON' : 'DRAIN_OFF',
    refill_pump: enabled ? 'REFILL_ON' : 'REFILL_OFF',
    aerator: enabled ? 'AERATOR_ON' : 'AERATOR_OFF'
  };
  queueArduinoCommand(commandMap[device]);

  demoDashboard.devices = demoDashboard.devices.map(d =>
    d.device_key === device ? { ...d, is_enabled: enabled } : d
  );

  try {
    const [result] = await db.query(
      'UPDATE devices SET is_enabled=? WHERE device_key=? AND pond_id=(SELECT id FROM ponds ORDER BY id LIMIT 1)',
      [enabled, device]
    );
    if (!result.affectedRows) {
      return res.json({
        success: true,
        device,
        enabled,
        message: `${device} command (${commandMap[device]}) queued for Arduino (run schema.sql to persist in MySQL).`
      });
    }
    res.json({
      success: true,
      device,
      enabled,
      message: `${device} set ${enabled ? 'ON' : 'OFF'} (Arduino command: ${commandMap[device]}).`
    });
  } catch (_e) {
    res.json({
      success: true,
      device,
      enabled,
      message: `${device} command (${commandMap[device]}) queued for Arduino.`
    });
  }
});

// Trigger Automated Fish Feeder (scales servo spin duration with amountGrams)
router.post('/feeder', async (req, res) => {
  const amountGrams = Number(req.body?.amountGrams);
  const feedMode = req.body?.mode === 'scheduled' ? 'scheduled' : 'manual';
  if (!Number.isFinite(amountGrams) || amountGrams < 1 || amountGrams > 1000) {
    return res.status(400).json({ error: 'amountGrams must be between 1 and 1000.' });
  }

  // Send FEED:<grams> so Arduino scales the servo spin time proportionally (~24ms per gram, e.g. 50g = 1.2s, 100g = 2.4s)
  queueArduinoCommand(`FEED:${Math.round(amountGrams)}`);

  const newEvent = {
    id: Date.now(),
    amount_grams: amountGrams,
    servo_pin: 'Automated Feeder',
    mode: feedMode,
    created_at: new Date().toISOString()
  };
  demoDashboard.feedingEvents = [newEvent, ...demoDashboard.feedingEvents.slice(0, 4)];

  try {
    await db.query(
      "INSERT INTO feeding_events (pond_id, amount_grams, servo_pin, mode) VALUES ((SELECT id FROM ponds ORDER BY id LIMIT 1), ?, 'Automated Feeder', ?)",
      [amountGrams, feedMode]
    );
    res.json({
      success: true,
      amountGrams,
      mode: feedMode,
      message:
        feedMode === 'scheduled'
          ? `Auto-Schedule dispensed ${amountGrams} g of fish feed.`
          : `Dispensed ${amountGrams} g of fish feed.`
    });
  } catch (_e) {
    res.json({
      success: true,
      amountGrams,
      mode: feedMode,
      message:
        feedMode === 'scheduled'
          ? `Auto-Schedule dispensed ${amountGrams} g of fish feed.`
          : `Dispensed ${amountGrams} g of fish feed.`
    });
  }
});

// Record Ammonia, Nitrite, and Nitrate manual chemical test kit measurements
router.post('/chemical-test', async (req, res) => {
  const ammonia =
    req.body?.ammonia_mg_l !== undefined && req.body?.ammonia_mg_l !== '' ? Number(req.body.ammonia_mg_l) : null;
  const nitrite =
    req.body?.nitrite_mg_l !== undefined && req.body?.nitrite_mg_l !== '' ? Number(req.body.nitrite_mg_l) : null;
  const nitrate =
    req.body?.nitrate_mg_l !== undefined && req.body?.nitrate_mg_l !== '' ? Number(req.body.nitrate_mg_l) : null;

  demoDashboard.readings.ammonia_mg_l = ammonia;
  demoDashboard.readings.nitrite_mg_l = nitrite;
  demoDashboard.readings.nitrate_mg_l = nitrate;

  try {
    const [[latest]] = await db.query('SELECT id FROM sensor_readings ORDER BY recorded_at DESC LIMIT 1');
    if (latest) {
      await db.query('UPDATE sensor_readings SET ammonia_mg_l=?, nitrite_mg_l=?, nitrate_mg_l=? WHERE id=?', [
        ammonia,
        nitrite,
        nitrate,
        latest.id
      ]);
    }
    res.json({
      success: true,
      message: 'Manual chemical test kit parameters (Ammonia, Nitrite, Nitrate) recorded.'
    });
  } catch (_e) {
    res.json({
      success: true,
      message: 'Chemical test parameters updated in active session.'
    });
  }
});

// Clear Alerts History
router.delete('/alerts', async (_req, res) => {
  demoDashboard.alerts = [];
  try {
    await db.query('DELETE FROM alerts');
    res.json({ success: true, message: 'All system and fish behavior alerts cleared.' });
  } catch (_e) {
    res.json({ success: true, message: 'All alerts cleared.' });
  }
});

// Clear Feeding Events History
router.delete('/feeding-events', async (_req, res) => {
  demoDashboard.feedingEvents = [];
  try {
    await db.query('DELETE FROM feeding_events');
    res.json({ success: true, message: 'Feeding history logs cleared.' });
  } catch (_e) {
    res.json({ success: true, message: 'Feeding history logs cleared.' });
  }
});

module.exports = router;
