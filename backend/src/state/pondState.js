const db = require('../db');

// Default fallback & live in-memory state matching SMART Aqua Pond specifications
const demoDashboard = {
  pond: {
    id: 1,
    name: 'SMART Aqua Pond (Main Tank)',
    species: 'Marine / Aquatic Habitat',
    volume_liters: 23,
    reservoir_liters: 20,
    status: 'healthy'
  },
  readings: {
    temperature_c: 27.4,
    reservoir_temp_c: 27.1,
    ph: 7.25,
    tds_ppm: 245.0,
    turbidity_ntu: 14.5,
    turbidity_voltage: 4.12,
    water_level_cm: 32.0,
    water_level_pct: 91.4,
    ammonia_mg_l: null,
    nitrite_mg_l: null,
    nitrate_mg_l: null,
    system_state: 'NORMAL',
    recorded_at: new Date().toISOString()
  },
  devices: [
    {
      device_key: 'drain_pump',
      pin_assignment: 'Relay CH1 · Pin D4',
      label: '12V Submersible Drain Pump',
      description: 'Drains 10–25% dirty tank water into wastewater catch bucket (#2)',
      is_enabled: false
    },
    {
      device_key: 'refill_pump',
      pin_assignment: 'Relay CH2 · Pin D5',
      label: '12V Submersible Refill Pump',
      description: 'Pumps temperature-matched clean water from reservoir bucket (#1)',
      is_enabled: false
    },
    {
      device_key: 'aerator',
      pin_assignment: 'Relay CH3 · Pin D6',
      label: '12V Mini Diaphragm Aerator',
      description: 'Emergency oxygen supply for thermal (>30°C) or hypoxia events',
      is_enabled: true
    }
  ],
  feedingEvents: [],
  alerts: [
    {
      id: 1,
      severity: 'info',
      category: 'Water Quality Monitoring Active',
      message: 'All 5 pond water quality sensors are online and streaming real-time habitat readings.',
      created_at: new Date().toISOString()
    },
    {
      id: 2,
      severity: 'info',
      category: 'Fish Behavior Monitor',
      message: 'Start the Fish Camera to monitor swimming activity and top 28% surface oxygen gasping.',
      created_at: new Date().toISOString()
    }
  ],
  arduinoStatus: {
    connected: false,
    lastSeenAt: null,
    port: process.env.ARDUINO_PORT || 'Wi-Fi / Serial'
  },
  fishStress: {
    status: 'NORMAL',
    behavior: 'Calm Mid-Water Swimming',
    stressScore: 14,
    activityIndexPct: 48,
    surfaceClusteringPct: 12,
    autoResponseEnabled: true,
    lastAutoAction: 'Auto-Guard Active (All parameters nominal)',
    updatedAt: new Date().toISOString()
  },
  fishInventory: [
    {
      id: 1,
      species: 'Nile Tilapia (Oreochromis niloticus)',
      batch_code: 'BATCH-2026-T1',
      quantity: 20,
      mortality_count: 0,
      avg_weight_g: 45.0,
      stage: 'Juvenile',
      health_status: 'Healthy',
      notes: 'Primary monitored pond stock — fed 2x daily',
      stocked_at: '2026-11-01T08:00:00.000Z'
    },
    {
      id: 2,
      species: 'Zebra Danio & Neon Tetra School',
      batch_code: 'BATCH-2026-D2',
      quantity: 12,
      mortality_count: 0,
      avg_weight_g: 3.5,
      stage: 'Adult',
      health_status: 'Healthy',
      notes: 'Surface & mid-water behavioral indicator stock',
      stocked_at: '2026-11-10T09:30:00.000Z'
    }
  ],
  readingsHistory: [
    {
      id: 101,
      temperature_c: 26.8,
      ph: 7.35,
      tds_ppm: 235,
      turbidity_ntu: 11.5,
      turbidity_voltage: 3.74,
      water_level_cm: 33.2,
      water_level_pct: 94.8,
      system_state: 'NORMAL',
      recorded_at: new Date(Date.now() - 3600 * 1000 * 6).toISOString()
    },
    {
      id: 102,
      temperature_c: 27.4,
      ph: 7.28,
      tds_ppm: 260,
      turbidity_ntu: 14.0,
      turbidity_voltage: 3.68,
      water_level_cm: 32.8,
      water_level_pct: 93.7,
      system_state: 'NORMAL',
      recorded_at: new Date(Date.now() - 3600 * 1000 * 2).toISOString()
    }
  ]
};

const runtimeState = {
  pendingArduinoCommands: [],
  lastArduinoSeenAt: null,
  serialPortInstance: null,
  serialState: 'initializing',
  serialMessage: 'Starting serial bridge...',
  lastRawLine: null,
  lastDbError: null,
  inventoryTableReady: false
};

// Convert TS-300B 0-5V turbidity voltage into approximate NTU (calibrated for 3.60V-3.85V clean baseline)
function voltageToNtu(voltage) {
  const v = Number(voltage);
  if (!Number.isFinite(v)) return 12.0;
  if (v >= 3.85) return 5.0;
  if (v >= 3.60) return Number((5.0 + (3.85 - v) * 40).toFixed(1));
  if (v <= 2.0) return 850.0;
  const ntu = 15.0 + (3.60 - v) * 450;
  return Number(ntu.toFixed(1));
}

function queueArduinoCommand(cmd) {
  runtimeState.pendingArduinoCommands.push(cmd);
  if (runtimeState.pendingArduinoCommands.length > 25) {
    runtimeState.pendingArduinoCommands.shift();
  }

  if (runtimeState.serialPortInstance && runtimeState.serialPortInstance.isOpen) {
    runtimeState.serialPortInstance.write(`${cmd}\n`, (err) => {
      if (err) console.error('Serial write error:', err.message);
    });
  }
}

async function ensureFishInventoryTable() {
  if (runtimeState.inventoryTableReady) return;
  try {
    await db.query(`
      CREATE TABLE IF NOT EXISTS fish_inventory (
        id INT AUTO_INCREMENT PRIMARY KEY,
        pond_id INT NOT NULL DEFAULT 1,
        species VARCHAR(120) NOT NULL,
        batch_code VARCHAR(50) NOT NULL,
        quantity INT NOT NULL DEFAULT 0,
        mortality_count INT NOT NULL DEFAULT 0,
        avg_weight_g DECIMAL(8,2) NOT NULL DEFAULT 25.00,
        stage VARCHAR(40) NOT NULL DEFAULT 'Juvenile',
        health_status VARCHAR(40) NOT NULL DEFAULT 'Healthy',
        notes VARCHAR(255) DEFAULT '',
        stocked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // 1. Clean up any duplicate batch_code rows in fish_inventory (keep only the highest id per batch_code)
    await db.query(`
      DELETE f1 FROM fish_inventory f1
      INNER JOIN fish_inventory f2
        ON f1.batch_code = f2.batch_code AND f1.id < f2.id
    `);

    // 2. Clean up any garbled UTF-8 characters in devices descriptions & feeding_events labels
    try {
      await db.query(`
        UPDATE devices
        SET description = 'Drains 10-25% dirty tank water into wastewater catch bucket',
            pin_assignment = 'Drain Pump'
        WHERE device_key = 'drain_pump'
      `);
      await db.query(`
        UPDATE devices
        SET description = 'Pumps temperature-matched clean water from reservoir bucket',
            pin_assignment = 'Refill Pump'
        WHERE device_key = 'refill_pump'
      `);
      await db.query(`
        UPDATE devices
        SET description = 'Emergency oxygen supply for high temperature (>30°C) or low oxygen events',
            pin_assignment = 'Oxygen Aerator'
        WHERE device_key = 'aerator'
      `);
      await db.query(`
        UPDATE feeding_events
        SET servo_pin = 'Automated Feeder'
        WHERE servo_pin LIKE '%Pin D9%'
      `);
      await db.query(`
        DELETE FROM alerts
        WHERE category LIKE '%Chemical Testing%'
      `);
      await db.query(`
        UPDATE ponds
        SET volume_liters = 23
        WHERE id = 1
      `);
      await db.query(`
        CREATE TABLE IF NOT EXISTS sensor_summaries_30m (
          id INT AUTO_INCREMENT PRIMARY KEY,
          pond_id INT NOT NULL DEFAULT 1,
          window_start TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
          window_end TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
          sample_count INT NOT NULL DEFAULT 0,
          avg_temp_c DECIMAL(5,2) NOT NULL,
          min_temp_c DECIMAL(5,2) NOT NULL,
          max_temp_c DECIMAL(5,2) NOT NULL,
          avg_ph DECIMAL(4,2) NOT NULL,
          min_ph DECIMAL(4,2) NOT NULL,
          max_ph DECIMAL(4,2) NOT NULL,
          avg_tds_ppm DECIMAL(7,1) NOT NULL,
          avg_turbidity_ntu DECIMAL(6,1) NOT NULL,
          avg_water_level_cm DECIMAL(5,1) NOT NULL,
          overall_status VARCHAR(24) NOT NULL DEFAULT 'NORMAL',
          summary_text VARCHAR(500) NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `);
    } catch (_err) {
      // Ignore if devices table doesn't exist
    }

    runtimeState.inventoryTableReady = true;
  } catch (_e) {
    // Fallback to in-memory inventory if MySQL is offline
  }
}

module.exports = {
  demoDashboard,
  runtimeState,
  voltageToNtu,
  queueArduinoCommand,
  ensureFishInventoryTable
};
