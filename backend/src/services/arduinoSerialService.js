const db = require('../db');
const { demoDashboard, runtimeState, voltageToNtu, ensureFishInventoryTable } = require('../state/pondState');
const { evaluateFishStressAndAutoRespond } = require('./fishStressService');

const SUMMARY_INTERVAL_MS = 30 * 60 * 1000; // Summarize & persist to MySQL every 30 minutes
let summaryWindowStartMs = Date.now();
let summaryWindowSamples = [];
let lastSummaryFlushMs = Date.now();

function build30MinSummary(samples, startMs, endMs) {
  const n = samples.length;
  if (!n) return null;

  let sumTemp = 0, minTemp = Infinity, maxTemp = -Infinity;
  let sumResTemp = 0;
  let sumPh = 0, minPh = Infinity, maxPh = -Infinity;
  let sumTds = 0, maxTds = -Infinity;
  let sumTurbNtu = 0, maxTurbNtu = -Infinity, sumTurbV = 0;
  let sumDepth = 0, sumFill = 0;
  let highTempEvents = 0, phOutOfRangeEvents = 0, highTdsEvents = 0, cloudyEvents = 0, waterChangeEvents = 0;

  for (const s of samples) {
    sumTemp += s.tempTank;
    if (s.tempTank < minTemp) minTemp = s.tempTank;
    if (s.tempTank > maxTemp) maxTemp = s.tempTank;
    sumResTemp += s.tempRes;

    sumPh += s.ph;
    if (s.ph < minPh) minPh = s.ph;
    if (s.ph > maxPh) maxPh = s.ph;

    sumTds += s.tdsPpm;
    if (s.tdsPpm > maxTds) maxTds = s.tdsPpm;

    sumTurbNtu += s.turbNtu;
    if (s.turbNtu > maxTurbNtu) maxTurbNtu = s.turbNtu;
    sumTurbV += s.turbV;

    sumDepth += s.waterDepthCm;
    sumFill += s.tankFillPct;

    if (s.tempTank > 30.0) highTempEvents++;
    if (s.ph < 6.5 || s.ph > 8.5) phOutOfRangeEvents++;
    if (s.tdsPpm > 600) highTdsEvents++;
    if (s.turbNtu > 25) cloudyEvents++;
    if (s.systemState === 'DRAINING' || s.systemState === 'REFILLING') waterChangeEvents++;
  }

  const avgTemp = Number((sumTemp / n).toFixed(2));
  const avgResTemp = Number((sumResTemp / n).toFixed(2));
  const avgPh = Number((sumPh / n).toFixed(2));
  const avgTds = Number((sumTds / n).toFixed(1));
  const avgTurbNtu = Number((sumTurbNtu / n).toFixed(1));
  const avgTurbV = Number((sumTurbV / n).toFixed(2));
  const avgDepth = Number((sumDepth / n).toFixed(1));
  const avgFill = Number((sumFill / n).toFixed(1));

  const notes = [];
  if (highTempEvents > 0) notes.push(`temperature exceeded 30°C (peak ${maxTemp.toFixed(1)}°C)`);
  if (phOutOfRangeEvents > 0) notes.push(`pH drifted outside safe range (${minPh.toFixed(2)}–${maxPh.toFixed(2)})`);
  if (highTdsEvents > 0) notes.push(`elevated dissolved solids (peak ${Math.round(maxTds)} ppm)`);
  if (cloudyEvents > 0) notes.push(`water clarity became cloudy (peak ${maxTurbNtu.toFixed(1)} NTU)`);
  if (waterChangeEvents > 0) notes.push(`partial water refresh cycle ran`);

  const overallStatus =
    highTempEvents > 0 || phOutOfRangeEvents > 0
      ? 'CRITICAL'
      : highTdsEvents > 0 || cloudyEvents > 0 || waterChangeEvents > 0
      ? 'WARNING'
      : 'NORMAL';

  const summaryText =
    notes.length === 0
      ? `Stable 30-min window (${n} readings): Temp ${minTemp.toFixed(1)}–${maxTemp.toFixed(1)}°C (avg ${avgTemp.toFixed(1)}°C), pH ${minPh.toFixed(2)}–${maxPh.toFixed(2)}, TDS avg ${Math.round(avgTds)} ppm, clarity ${avgTurbNtu.toFixed(1)} NTU, depth ${avgDepth.toFixed(1)} cm.`
      : `30-min summary (${n} readings): ${notes.join('; ')}. Averages: ${avgTemp.toFixed(1)}°C, pH ${avgPh.toFixed(2)}, TDS ${Math.round(avgTds)} ppm, ${avgTurbNtu.toFixed(1)} NTU, depth ${avgDepth.toFixed(1)} cm.`;

  return {
    windowStart: new Date(startMs),
    windowEnd: new Date(endMs),
    sampleCount: n,
    avgTemp,
    minTemp: Number(minTemp.toFixed(2)),
    maxTemp: Number(maxTemp.toFixed(2)),
    avgResTemp,
    avgPh,
    minPh: Number(minPh.toFixed(2)),
    maxPh: Number(maxPh.toFixed(2)),
    avgTds,
    avgTurbNtu,
    avgTurbV,
    avgDepth,
    avgFill,
    overallStatus,
    summaryText
  };
}

async function flush30MinSummaryToDb(forceCurrentReading = false) {
  const nowMs = Date.now();
  let samplesToSummarize = summaryWindowSamples;

  if (samplesToSummarize.length === 0) {
    if (!forceCurrentReading) return null;
    const r = demoDashboard.readings;
    samplesToSummarize = [
      {
        tempTank: Number(r.temperature_c ?? 27.0),
        tempRes: Number(r.reservoir_temp_c ?? r.temperature_c ?? 27.0),
        ph: Number(r.ph ?? 7.2),
        tdsPpm: Number(r.tds_ppm ?? 240),
        turbNtu: Number(r.turbidity_ntu ?? 12),
        turbV: Number(r.turbidity_voltage ?? 3.8),
        waterDepthCm: Number(r.water_level_cm ?? 20),
        tankFillPct: Number(r.water_level_pct ?? 100),
        systemState: r.system_state || 'NORMAL'
      }
    ];
  }

  const summary = build30MinSummary(samplesToSummarize, summaryWindowStartMs, nowMs);
  summaryWindowSamples = [];
  summaryWindowStartMs = nowMs;
  lastSummaryFlushMs = nowMs;
  if (!summary) return null;

  try {
    await ensureFishInventoryTable();
    const [[pond]] = await db.query('SELECT id FROM ponds ORDER BY id LIMIT 1');
    const pondId = pond ? pond.id : 1;

    // 1. Insert the 30-minute averaged snapshot into sensor_readings
    await db.query(
      `INSERT INTO sensor_readings (
        pond_id, temperature_c, reservoir_temp_c, ph, tds_ppm,
        turbidity_ntu, turbidity_voltage, water_level_cm, water_level_pct, system_state
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        pondId,
        summary.avgTemp,
        summary.avgResTemp,
        summary.avgPh,
        summary.avgTds,
        summary.avgTurbNtu,
        summary.avgTurbV,
        summary.avgDepth,
        summary.avgFill,
        summary.overallStatus
      ]
    );

    // 2. Insert the full 30-minute narrative summary into sensor_summaries_30m
    await db.query(
      `INSERT INTO sensor_summaries_30m (
        pond_id, window_start, window_end, sample_count,
        avg_temp_c, min_temp_c, max_temp_c,
        avg_ph, min_ph, max_ph,
        avg_tds_ppm, avg_turbidity_ntu, avg_water_level_cm,
        overall_status, summary_text
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        pondId,
        summary.windowStart,
        summary.windowEnd,
        summary.sampleCount,
        summary.avgTemp,
        summary.minTemp,
        summary.maxTemp,
        summary.avgPh,
        summary.minPh,
        summary.maxPh,
        summary.avgTds,
        summary.avgTurbNtu,
        summary.avgDepth,
        summary.overallStatus,
        summary.summaryText
      ]
    );

    runtimeState.lastDbError = null;
    console.log(`[30-Min Summary Saved] ${summary.summaryText}`);
  } catch (err) {
    runtimeState.lastDbError = err.message || 'MySQL 30-min summary insert error';
    console.error('[30-Min Summary DB Error]', runtimeState.lastDbError);
  }

  return summary;
}

function getSummaryWindowProgress() {
  const elapsedMs = Date.now() - lastSummaryFlushMs;
  const remainingSec = Math.max(0, Math.round((SUMMARY_INTERVAL_MS - elapsedMs) / 1000));
  return {
    sampleCount: summaryWindowSamples.length,
    intervalMinutes: 30,
    remainingMinutes: Math.ceil(remainingSec / 60),
    windowStartedAt: new Date(summaryWindowStartMs).toISOString()
  };
}

// Process incoming JSON telemetry from Arduino Uno R4 WiFi (every 1 second via USB Serial COM5 or HTTP POST)
async function handleArduinoTelemetry(payload) {
  runtimeState.lastArduinoSeenAt = new Date().toISOString();

  const tempTank = Number(payload.tank_temp ?? payload.temperature_c ?? 27.4);
  const tempRes = Number(payload.res_temp ?? payload.reservoir_temp_c ?? tempTank);
  // Fine-tune PH-4502C trimpot end-stop offset (-0.54 pH) so 7.40 in pH 6.86 buffer calibrates to exact 6.86 pH
  const rawPh = Number(payload.ph ?? 7.40);
  const ph = Math.max(0, Math.min(14, Number((rawPh - 0.54).toFixed(2))));
  const tdsPpm = Number(payload.tds_ppm ?? 240);
  const turbV = Number(payload.turbidity_v ?? payload.turbidity_voltage ?? 4.1);
  const turbNtu = Number(payload.turbidity_ntu ?? voltageToNtu(turbV));
  const waterDepthCm = Number(payload.water_depth_cm ?? payload.water_level_cm ?? 20.0);
  const tankFillPct = Number(payload.tank_fill_pct ?? payload.water_level_pct ?? 95.0);
  const systemState = String(payload.state ?? payload.system_state ?? 'NORMAL');

  // 1. Update live in-memory readings EVERY 1 SECOND for real-time website display
  demoDashboard.readings = {
    ...demoDashboard.readings,
    temperature_c: tempTank,
    reservoir_temp_c: tempRes,
    ph,
    tds_ppm: tdsPpm,
    turbidity_ntu: turbNtu,
    turbidity_voltage: turbV,
    water_level_cm: waterDepthCm,
    water_level_pct: tankFillPct,
    system_state: systemState,
    recorded_at: runtimeState.lastArduinoSeenAt
  };

  // 2. Buffer every 1-second reading for the 30-minute summary window (cap at 2400 samples max in RAM)
  summaryWindowSamples.push({
    tempTank,
    tempRes,
    ph,
    tdsPpm,
    turbNtu,
    turbV,
    waterDepthCm,
    tankFillPct,
    systemState
  });
  if (summaryWindowSamples.length > 2400) {
    summaryWindowSamples.shift();
  }

  // 3. Every 30 minutes, summarize all buffered readings and save to MySQL
  if (Date.now() - lastSummaryFlushMs >= SUMMARY_INTERVAL_MS) {
    await flush30MinSummaryToDb(false);
  }

  try {
    const [[pond]] = await db.query('SELECT id FROM ponds ORDER BY id LIMIT 1');
    const pondId = pond ? pond.id : 1;

    // Sync relay states if reported by Arduino
    if (typeof payload.drain === 'boolean') {
      await db.query("UPDATE devices SET is_enabled=? WHERE pond_id=? AND device_key='drain_pump'", [payload.drain, pondId]);
    }
    if (typeof payload.refill === 'boolean') {
      await db.query("UPDATE devices SET is_enabled=? WHERE pond_id=? AND device_key='refill_pump'", [payload.refill, pondId]);
    }
    if (typeof payload.aerator === 'boolean') {
      await db.query("UPDATE devices SET is_enabled=? WHERE pond_id=? AND device_key='aerator'", [payload.aerator, pondId]);
    }

    if (tempTank > 30.0) {
      await db.query(
        `INSERT INTO alerts (pond_id, severity, category, message)
         SELECT ?, 'critical', 'High Water Temperature (>30°C)', ?
         FROM DUAL WHERE NOT EXISTS (
           SELECT 1 FROM alerts WHERE pond_id=? AND category='High Water Temperature (>30°C)' AND is_resolved=FALSE
         )`,
        [pondId, `Main tank reached ${tempTank.toFixed(1)}°C. Emergency aerator activated.`, pondId]
      );
    }
  } catch (err) {
    runtimeState.lastDbError = err.message || 'MySQL sync error';
  }

  // Re-evaluate multi-modal fish stress & automatic actuation whenever new telemetry arrives
  await evaluateFishStressAndAutoRespond(payload.fish_stress || {});
}

// Robust USB Serial Auto-Listener with auto-reconnect (COM5 @ 115200 baud)
async function initOptionalSerialBridge() {
  const portName = process.env.ARDUINO_PORT;
  if (!portName) {
    runtimeState.serialState = 'disabled';
    runtimeState.serialMessage = 'ARDUINO_PORT is not set in backend/.env';
    return;
  }

  let SerialPort, ReadlineParser;
  try {
    const sp = require('serialport');
    SerialPort = sp.SerialPort;
    ReadlineParser = require('@serialport/parser-readline').ReadlineParser;
  } catch (_e) {
    runtimeState.serialState = 'missing_package';
    runtimeState.serialMessage = 'serialport package not available';
    console.log('[Arduino Serial] serialport package not available, using HTTP telemetry.');
    return;
  }

  let isConnecting = false;
  let lastLoggedMsg = '';

  const logOnce = (state, msg) => {
    runtimeState.serialState = state;
    runtimeState.serialMessage = msg;
    if (msg !== lastLoggedMsg) {
      lastLoggedMsg = msg;
      console.log(`[Arduino Serial] ${msg}`);
    }
  };

  const tryConnect = () => {
    if (isConnecting || (runtimeState.serialPortInstance && runtimeState.serialPortInstance.isOpen)) return;
    isConnecting = true;

    try {
      const port = new SerialPort({ path: portName, baudRate: 115200, autoOpen: false });
      const parser = port.pipe(new ReadlineParser({ delimiter: '\n' }));

      port.on('error', (err) => {
        runtimeState.serialPortInstance = null;
        isConnecting = false;
        logOnce('error', `${portName} error: ${err.message}`);
        try { port.destroy(); } catch (_) {}
      });

      port.on('close', () => {
        runtimeState.serialPortInstance = null;
        isConnecting = false;
        logOnce('disconnected', `${portName} closed. Retrying every 3s...`);
      });

      parser.on('data', (line) => {
        const trimmed = line.trim();
        if (!trimmed) return;
        runtimeState.lastRawLine = trimmed.slice(0, 160);

        if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
          try {
            const json = JSON.parse(trimmed);
            if (json.tank_temp !== undefined || json.ph !== undefined) {
              logOnce('streaming', `Streaming live sensor JSON on ${portName}`);
              handleArduinoTelemetry(json);
            } else if (json.error) {
              console.warn(`[Arduino Diagnostic] ${trimmed}`);
            }
          } catch (_err) {
            // Ignore malformed serial fragment
          }
        } else {
          logOnce(
            'non_json',
            `${portName} open, but receiving non-JSON output ("${trimmed.slice(0, 60)}"). Upload main_controller.ino.`
          );
        }
      });

      port.open((err) => {
        isConnecting = false;
        if (err) {
          runtimeState.serialPortInstance = null;
          const msg = err.message || '';
          if (/access denied/i.test(msg)) {
            logOnce('port_busy', `${portName} is busy (Access denied) — close Arduino IDE Serial Monitor so backend can read it.`);
          } else {
            logOnce('waiting', `Waiting for ${portName}: ${msg}`);
          }
          try { port.destroy(); } catch (_) {}
          return;
        }

        runtimeState.serialPortInstance = port;
        logOnce('connected', `Connected to ${portName} at 115200 baud (waiting for sensor JSON...)`);

        if (runtimeState.pendingArduinoCommands.length > 0) {
          const cmds = [...runtimeState.pendingArduinoCommands];
          runtimeState.pendingArduinoCommands = [];
          cmds.forEach(cmd => port.write(`${cmd}\n`));
        }
      });
    } catch (err) {
      isConnecting = false;
      runtimeState.serialPortInstance = null;
      logOnce('error', `Failed to initialize ${portName}: ${err.message}`);
    }
  };

  tryConnect();
  setInterval(tryConnect, 3000);
}

module.exports = {
  handleArduinoTelemetry,
  initOptionalSerialBridge,
  flush30MinSummaryToDb,
  getSummaryWindowProgress
};
