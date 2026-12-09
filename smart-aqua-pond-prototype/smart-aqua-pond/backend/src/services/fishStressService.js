const db = require('../db');
const { demoDashboard, queueArduinoCommand } = require('../state/pondState');

// Multi-Modal Fish Stress Detection & Automatic Actuation Engine (USB Webcam Vision + Sensor Fusion)
async function evaluateFishStressAndAutoRespond(visionInput = {}) {
  const r = demoDashboard.readings;
  const current = demoDashboard.fishStress;

  if (typeof visionInput.autoResponseEnabled === 'boolean') {
    current.autoResponseEnabled = visionInput.autoResponseEnabled;
  }

  let activity = Number.isFinite(Number(visionInput.activityIndexPct))
    ? Number(visionInput.activityIndexPct)
    : current.activityIndexPct;
  let surface = Number.isFinite(Number(visionInput.surfaceClusteringPct))
    ? Number(visionInput.surfaceClusteringPct)
    : current.surfaceClusteringPct;

  // Preset simulation / detection modes for live demonstration or camera triggers
  if (visionInput.scenario === 'HYPOXIA_GASPING') {
    activity = 78;
    surface = 84;
  } else if (visionInput.scenario === 'ERRATIC_WATER_STRESS') {
    activity = 92;
    surface = 62;
  } else if (visionInput.scenario === 'LETHARGY') {
    activity = 11;
    surface = 18;
  } else if (visionInput.scenario === 'NORMAL') {
    activity = 48;
    surface = 12;
  }

  // Compute composite Fish Stress Score (0 - 100) from Vision + Water Quality
  let score = 10;
  let behavior = 'Calm Mid-Water Swimming';
  let status = 'NORMAL';

  if (surface >= 55) {
    score += 48;
    behavior = 'Surface Gasping / Piping (Hypoxia Stress)';
  }
  if (activity >= 80) {
    score += 32;
    behavior = surface >= 55
      ? 'Surface Gasping & Erratic Swimming (Acute Hypoxia)'
      : 'Erratic Hyperactivity (Environmental Stress)';
  } else if (activity <= 16) {
    score += 35;
    behavior = 'Bottom Lethargy / Low Mobility Stress';
  }

  // Environmental stress correlation (ignore unplugged/floating sensor probes like pH = 0)
  const tempVal = Number(r.temperature_c);
  const phVal = Number(r.ph);
  const turbV = Number(r.turbidity_voltage);
  const tdsVal = Number(r.tds_ppm);
  const phConnected = Number.isFinite(phVal) && phVal >= 2.0 && phVal <= 12.5;
  const turbConnected = Number.isFinite(turbV) && turbV >= 0.8 && turbV <= 4.8;
  const tdsConnected = Number.isFinite(tdsVal) && tdsVal >= 10 && tdsVal <= 1500;

  if (Number.isFinite(tempVal) && tempVal >= 30.0 && tempVal < 60.0) score += 22;
  if (phConnected && (phVal < 6.8 || phVal > 8.2)) score += 18;
  if ((turbConnected && turbV < 2.5) || (tdsConnected && tdsVal > 650)) score += 20;

  const visionDetectedStress =
    surface >= 55 ||
    activity >= 80 ||
    Boolean(visionInput.scenario && visionInput.scenario !== 'NORMAL');

  score = Math.min(100, Math.max(5, Math.round(score)));

  if (score >= 70) {
    status = 'CRITICAL_STRESS';
  } else if (score >= 45) {
    status = 'HIGH_STRESS';
  } else if (score >= 30) {
    status = 'MILD_STRESS';
  } else {
    status = 'NORMAL';
    behavior = 'Calm Mid-Water Swimming';
  }

  let autoAction = current.autoResponseEnabled
    ? 'Auto-Guard Active (No intervention needed)'
    : 'Manual Mode (Auto-Response paused)';

  // AUTOMATIC HARDWARE ACTUATION ONLY ON CONFIRMED CRITICAL HYPOXIA (Surface Gasping >= 55% & Score >= 70)
  // OR explicit demo scenario buttons. Never auto-start Drain Pump or Aerator just because fish are calm (Motion 0%).
  const isExplicitTestScenario = Boolean(visionInput.scenario && visionInput.scenario !== 'NORMAL');
  if (current.autoResponseEnabled && ((surface >= 55 && score >= 70) || (isExplicitTestScenario && score >= 45))) {
    // 1. Activate Oxygen Aerator to boost dissolved oxygen
    queueArduinoCommand('AERATOR_ON');
    demoDashboard.devices = demoDashboard.devices.map(d =>
      d.device_key === 'aerator' ? { ...d, is_enabled: true } : d
    );
    autoAction = 'Auto-Guard: Oxygen Aerator turned ON';

    // 2. Only trigger Drain/Water Change on explicit ERRATIC_WATER_STRESS test button (never unexpectedly from camera!)
    if (visionInput.scenario === 'ERRATIC_WATER_STRESS') {
      queueArduinoCommand('WATER_CHANGE');
      demoDashboard.readings.system_state = 'DRAINING';
      demoDashboard.devices = demoDashboard.devices.map(d =>
        d.device_key === 'drain_pump' ? { ...d, is_enabled: true } : d
      );
      autoAction = 'Auto-Guard: Oxygen Aerator ON + Partial Water Refresh Started';
    }

    const alertMsg = `Fish Camera detected "${behavior}" (Stress Score: ${score}%). ${autoAction}.`;
    const newAlert = {
      id: Date.now(),
      severity: score >= 70 ? 'critical' : 'warning',
      category: 'Fish Behavior Auto-Guard',
      message: alertMsg,
      created_at: new Date().toISOString()
    };
    demoDashboard.alerts = [
      newAlert,
      ...demoDashboard.alerts.filter(a => !a.category.includes('Fish-Stress Auto-Response')).slice(0, 6)
    ];

    try {
      const [[pond]] = await db.query('SELECT id FROM ponds ORDER BY id LIMIT 1');
      const pondId = pond ? pond.id : 1;
      await db.query("UPDATE devices SET is_enabled=TRUE WHERE pond_id=? AND device_key='aerator'", [pondId]);
      await db.query(
        'INSERT INTO alerts (pond_id, severity, category, message) VALUES (?, ?, ?, ?)',
        [pondId, newAlert.severity, newAlert.category, newAlert.message]
      );
    } catch (_e) {
      // In-memory state already updated
    }
  } else if (current.autoResponseEnabled && status === 'NORMAL' && visionInput.scenario === 'NORMAL') {
    autoAction = 'Auto-Guard Active (Fish behavior calm & nominal)';
  }

  // Auto-sync Fish Inventory health_status from live Fish Stress detection
  const syncedHealth =
    score >= 45 ? 'Stressed' : score >= 30 ? 'Under Observation' : 'Healthy';
  demoDashboard.fishInventory = (demoDashboard.fishInventory || []).map(item => ({
    ...item,
    health_status: syncedHealth
  }));
  try {
    await db.query('UPDATE fish_inventory SET health_status = ?', [syncedHealth]);
  } catch (_e) {
    // Ignore if table not initialized yet
  }

  demoDashboard.fishStress = {
    status,
    behavior,
    stressScore: score,
    activityIndexPct: activity,
    surfaceClusteringPct: surface,
    autoResponseEnabled: current.autoResponseEnabled,
    lastAutoAction: autoAction,
    updatedAt: new Date().toISOString()
  };

  return demoDashboard.fishStress;
}

module.exports = {
  evaluateFishStressAndAutoRespond
};
