const express = require('express');
const https = require('https');
const db = require('../db');
const { demoDashboard, ensureFishInventoryTable, queueArduinoCommand } = require('../state/pondState');

const router = express.Router();

function postJsonHttps(urlStr, payloadObj, timeoutMs = 30000) {
  return new Promise((resolve, reject) => {
    const u = new URL(urlStr);
    const bodyStr = JSON.stringify(payloadObj);
    const req = https.request(
      {
        hostname: u.hostname,
        port: 443,
        path: `${u.pathname}${u.search}`,
        method: 'POST',
        timeout: timeoutMs,
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(bodyStr)
        }
      },
      res => {
        let data = '';
        res.on('data', chunk => {
          data += chunk;
        });
        res.on('end', () => {
          resolve({ status: res.statusCode || 500, body: data });
        });
      }
    );
    req.on('timeout', () => {
      req.destroy(new Error('Request timed out'));
    });
    req.on('error', err => reject(err));
    req.write(bodyStr);
    req.end();
  });
}

// ================= FISH INVENTORY CRUD ENDPOINTS =================
router.get('/fish-inventory', async (_req, res) => {
  try {
    await ensureFishInventoryTable();
    const [rows] = await db.query('SELECT * FROM fish_inventory ORDER BY id DESC');
    res.json(rows);
  } catch (_e) {
    res.json(demoDashboard.fishInventory);
  }
});

router.post('/fish-inventory', async (req, res) => {
  const {
    species,
    batch_code,
    quantity,
    mortality_count = 0,
    avg_weight_g = 25,
    stage = 'Juvenile',
    health_status = 'Healthy',
    notes = ''
  } = req.body || {};

  if (!species || !String(species).trim()) {
    return res.status(400).json({ error: 'Fish species name is required.' });
  }
  const qty = Math.max(0, Number(quantity) || 0);
  const mort = Math.max(0, Number(mortality_count) || 0);
  const weight = Math.max(0.1, Number(avg_weight_g) || 25);
  const code = String(batch_code || `BATCH-${Date.now().toString().slice(-4)}`).trim();

  const newItem = {
    id: Date.now(),
    pond_id: 1,
    species: String(species).trim(),
    batch_code: code,
    quantity: qty,
    mortality_count: mort,
    avg_weight_g: weight,
    stage: String(stage),
    health_status: String(health_status),
    notes: String(notes || '').trim(),
    stocked_at: new Date().toISOString()
  };
  demoDashboard.fishInventory = [newItem, ...demoDashboard.fishInventory];

  try {
    await ensureFishInventoryTable();
    const [result] = await db.query(
      `INSERT INTO fish_inventory (pond_id, species, batch_code, quantity, mortality_count, avg_weight_g, stage, health_status, notes)
       VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        newItem.species,
        newItem.batch_code,
        newItem.quantity,
        newItem.mortality_count,
        newItem.avg_weight_g,
        newItem.stage,
        newItem.health_status,
        newItem.notes
      ]
    );
    newItem.id = result.insertId || newItem.id;
    res.json({
      success: true,
      item: newItem,
      message: `Added ${qty} ${newItem.species} (${code}) to Fish Inventory.`
    });
  } catch (_e) {
    res.json({
      success: true,
      item: newItem,
      message: `Added ${qty} ${newItem.species} (${code}) to Fish Inventory.`
    });
  }
});

router.put('/fish-inventory/:id', async (req, res) => {
  const id = Number(req.params.id);
  const { species, batch_code, quantity, mortality_count, avg_weight_g, stage, health_status, notes } = req.body || {};

  demoDashboard.fishInventory = demoDashboard.fishInventory.map(item =>
    Number(item.id) === id
      ? {
          ...item,
          species: species !== undefined ? String(species).trim() : item.species,
          batch_code: batch_code !== undefined ? String(batch_code).trim() : item.batch_code,
          quantity: quantity !== undefined ? Math.max(0, Number(quantity)) : item.quantity,
          mortality_count:
            mortality_count !== undefined ? Math.max(0, Number(mortality_count)) : item.mortality_count,
          avg_weight_g: avg_weight_g !== undefined ? Math.max(0.1, Number(avg_weight_g)) : item.avg_weight_g,
          stage: stage !== undefined ? String(stage) : item.stage,
          health_status: health_status !== undefined ? String(health_status) : item.health_status,
          notes: notes !== undefined ? String(notes) : item.notes
        }
      : item
  );

  try {
    await ensureFishInventoryTable();
    await db.query(
      `UPDATE fish_inventory
       SET species=COALESCE(?, species),
           batch_code=COALESCE(?, batch_code),
           quantity=COALESCE(?, quantity),
           mortality_count=COALESCE(?, mortality_count),
           avg_weight_g=COALESCE(?, avg_weight_g),
           stage=COALESCE(?, stage),
           health_status=COALESCE(?, health_status),
           notes=COALESCE(?, notes)
       WHERE id=?`,
      [
        species !== undefined ? String(species).trim() : null,
        batch_code !== undefined ? String(batch_code).trim() : null,
        quantity !== undefined ? Math.max(0, Number(quantity)) : null,
        mortality_count !== undefined ? Math.max(0, Number(mortality_count)) : null,
        avg_weight_g !== undefined ? Math.max(0.1, Number(avg_weight_g)) : null,
        stage !== undefined ? String(stage) : null,
        health_status !== undefined ? String(health_status) : null,
        notes !== undefined ? String(notes) : null,
        id
      ]
    );
    res.json({ success: true, message: 'Fish inventory record updated.' });
  } catch (_e) {
    res.json({ success: true, message: 'Fish inventory record updated.' });
  }
});

router.delete('/fish-inventory/:id', async (req, res) => {
  const id = Number(req.params.id);
  demoDashboard.fishInventory = demoDashboard.fishInventory.filter(item => Number(item.id) !== id);
  try {
    await ensureFishInventoryTable();
    await db.query('DELETE FROM fish_inventory WHERE id=?', [id]);
    res.json({ success: true, message: 'Fish batch removed from inventory.' });
  } catch (_e) {
    res.json({ success: true, message: 'Fish batch removed from inventory.' });
  }
});

// ================= UNIVERSAL FISH SPECIES VISION AI ENDPOINT =================
// Uses Gemini Vision API if GEMINI_API_KEY is configured in backend/.env to identify ANY of 35,000+ fish species
router.post('/identify-fish', async (req, res) => {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    return res.json({ configured: false });
  }

  const imageBase64Raw = String(req.body?.imageBase64 || '');
  if (!imageBase64Raw) {
    return res.status(400).json({ error: 'imageBase64 is required.' });
  }

  const match = imageBase64Raw.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  const mimeType = match ? match[1] : 'image/jpeg';
  const base64Data = match ? match[2] : imageBase64Raw;

  try {
    const prompt =
      'You are an expert aquaculture computer-vision counter. Identify the fish species visible in this image ' +
      '(whether live fish in a glass aquarium/pond OR a fish photo displayed on a screen) and carefully COUNT ONLY the REAL physical fish. ' +
      'STRICT ANTI-REFLECTION COUNTING RULES (CRITICAL FOR GLASS TANKS): ' +
      '1) In side-view bare-bottom glass tanks, every fish near the bottom creates a fainter upside-down mirror reflection directly underneath it on the bottom glass, and fish near the waterline create a mirror reflection directly above them — NEVER count mirror reflections! ' +
      '2) In top-down tank views, fish inside the central bottom silicone rectangle create duplicate reflections on the 4 slanted side glass walls — ONLY count real fish inside the main water area, NEVER count side-wall reflections! ' +
      '3) Do NOT count shadows, air bubbles, water droplets on glass, plants, or background cloth. ' +
      '4) Fluorescent brightly colored neon orange, yellow, pink, green, or blue small aquarium fish are commonly GloFish Tetra (Gymnocorymbus ternetzi) or GloFish Danio (Danio rerio). ' +
      'Return ONLY valid JSON (no markdown fences) with keys: ' +
      '{"isFish": true/false, "fishCount": integer (exact count of REAL non-reflection fish, at least 1 if isFish is true), ' +
      '"imageQuality": "clear"|"slightly_blurry"|"blurry", ' +
      '"commonName": "e.g. GloFish Tetra", "scientificName": "e.g. Gymnocorymbus ternetzi", ' +
      '"wikiQuery": "Exact English Wikipedia article title like GloFish or Black_tetra", "confidencePct": 0-100, ' +
      '"estimatedWeightG": number (average weight in grams of ONE fish of this species/size), ' +
      '"stage": "Fingerling"|"Juvenile"|"Adult"|"Broodstock", ' +
      '"healthStatus": "Healthy"|"Under Observation"|"Stressed"}. ' +
      'Only set isFish to false if there are truly NO fish anywhere in the image.';

    const modelsToTry = [
      'gemini-flash-lite-latest',
      'gemini-flash-lite-latest',
      'gemini-3-flash-preview',
      'gemini-flash-latest'
    ];
    let lastError = 'Vision API temporarily busy';
    let json = null;

    for (let i = 0; i < modelsToTry.length; i++) {
      const modelName = modelsToTry[i];
      if (i > 0) {
        await new Promise(r => setTimeout(r, 600));
      }
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${encodeURIComponent(
          apiKey
        )}`;
        const payload = {
          contents: [
            {
              parts: [
                { text: prompt },
                {
                  inlineData: {
                    mimeType,
                    data: base64Data
                  }
                }
              ]
            }
          ],
          generationConfig: {
            responseMimeType: 'application/json'
          }
        };

        const response = await postJsonHttps(url, payload, 30000);
        if (response.status >= 200 && response.status < 300) {
          json = JSON.parse(response.body);
          console.log(`[Identify Fish] Success via ${modelName} (${Math.round(base64Data.length / 1024)} KB)`);
          break;
        }
        lastError = `Vision API HTTP ${response.status} (${modelName})`;
        console.warn(`[Identify Fish] ${lastError}`);
      } catch (e) {
        lastError = `${e.code || e.message || 'Network timeout'} (${modelName})`;
        console.warn(`[Identify Fish] ${lastError}`);
      }
    }

    if (!json) {
      return res.json({ configured: true, recognized: false, error: lastError });
    }

    const text = json?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    const parsed = JSON.parse(jsonMatch ? jsonMatch[0] : text.replace(/```json|```/gi, '').trim());

    if (!parsed || parsed.isFish === false || !parsed.commonName) {
      return res.json({ configured: true, recognized: false, message: 'No fish detected in this photo.' });
    }

    const countedFish = Math.max(1, Math.round(Number(parsed.fishCount) || 1));
    const health = ['Healthy', 'Under Observation', 'Stressed'].includes(parsed.healthStatus)
      ? parsed.healthStatus
      : 'Healthy';
    const imageQuality = ['clear', 'slightly_blurry', 'blurry'].includes(parsed.imageQuality)
      ? parsed.imageQuality
      : 'clear';

    return res.json({
      configured: true,
      recognized: true,
      fishCount: countedFish,
      imageQuality,
      detectedName: parsed.commonName,
      scientificName: parsed.scientificName || '',
      wikiQuery: parsed.wikiQuery || parsed.commonName,
      confidencePct: Math.min(99, Math.max(50, Number(parsed.confidencePct) || 90)),
      defaultWeightG: Math.max(1, Number(parsed.estimatedWeightG) || 25),
      defaultStage: ['Fingerling', 'Juvenile', 'Adult', 'Broodstock'].includes(parsed.stage)
        ? parsed.stage
        : 'Adult',
      healthStatus: health,
      sourceLabel: 'Gemini Vision AI (Species + Fish Counter)'
    });
  } catch (err) {
    return res.json({ configured: true, recognized: false, error: err.message });
  }
});

// ================= LIVE FISH CAMERA: SPECIES + STRESS BEHAVIOR ANALYZER =================
router.post('/analyze-fish-behavior', async (req, res) => {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    return res.json({ configured: false });
  }

  const imageBase64Raw = String(req.body?.imageBase64 || '');
  if (!imageBase64Raw) {
    return res.status(400).json({ error: 'imageBase64 is required.' });
  }

  const match = imageBase64Raw.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  const mimeType = match ? match[1] : 'image/jpeg';
  const base64Data = match ? match[2] : imageBase64Raw;
  const r = demoDashboard.readings;

  try {
    const prompt =
      'You are an aquaculture veterinarian and fish behavior AI monitoring a live glass aquarium camera feed ' +
      `(current tank sensors: Temp ${Number(r.temperature_c).toFixed(1)}C, pH ${Number(r.ph).toFixed(2)}, Turbidity ${Number(r.turbidity_ntu).toFixed(1)} NTU). ` +
      'STRICT RULE: First verify whether real fish are ACTUALLY visible in this image. If the image only shows a person, face, hand, room, furniture, empty water, cloth, or non-fish objects, you MUST set "hasFish": false, "surfaceGasping": false, and "stressScore": 0! ' +
      'Only if real fish ARE visible: ' +
      '1) Identify the exact fish species (note: bright fluorescent neon orange, yellow, pink, green, or blue small fish are typically GloFish Tetra or GloFish Danio) and count ONLY the REAL physical fish — NEVER double-count mirror reflections on the bare bottom glass, waterline, or side glass walls! ' +
      '2) Evaluate visible fish stress indicators: surface gasping/piping directly at the top waterline (hypoxia), clamped/frayed fins, pale/washed-out color, bottom lethargy/huddling, crowding/erratic clustering, or calm healthy swimming. ' +
      'Return ONLY valid JSON (no markdown fences) with keys: ' +
      '{"hasFish": true/false, "species": "e.g. GloFish Tetra", "scientificName": "e.g. Gymnocorymbus ternetzi", "fishCount": integer, ' +
      '"stressLevel": "NORMAL"|"MILD_STRESS"|"HIGH_STRESS"|"CRITICAL_STRESS", "stressScore": 0-100, ' +
      '"surfaceGasping": true/false, "surfaceClusteringPct": 0-100, ' +
      '"behavior": "Short behavior label like Calm Mid-Water Swimming or Surface Gasping / Piping (Hypoxia)", ' +
      '"observation": "Concise 1-sentence visual diagnosis of the fish species, real count, and stress signs."}';

    const modelsToTry = ['gemini-flash-lite-latest', 'gemini-3-flash-preview', 'gemini-flash-latest'];
    let json = null;
    let lastError = 'Vision API busy';

    for (let i = 0; i < modelsToTry.length; i++) {
      const modelName = modelsToTry[i];
      if (i > 0) await new Promise(resolve => setTimeout(resolve, 400));
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${encodeURIComponent(
          apiKey
        )}`;
        const response = await postJsonHttps(
          url,
          {
            contents: [
              {
                parts: [
                  { text: prompt },
                  { inlineData: { mimeType, data: base64Data } }
                ]
              }
            ],
            generationConfig: { responseMimeType: 'application/json' }
          },
          25000
        );
        if (response.status >= 200 && response.status < 300) {
          json = JSON.parse(response.body);
          console.log(`[Live Fish AI] Behavior + Species analyzed via ${modelName}`);
          break;
        }
        lastError = `HTTP ${response.status} (${modelName})`;
      } catch (e) {
        lastError = `${e.code || e.message} (${modelName})`;
      }
    }

    if (!json) {
      return res.json({ configured: true, hasFish: false, error: lastError });
    }

    const text = json?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    const parsed = JSON.parse(jsonMatch ? jsonMatch[0] : text.replace(/```json|```/gi, '').trim());

    if (!parsed || parsed.hasFish === false) {
      demoDashboard.fishStress = {
        status: 'NORMAL',
        behavior: 'No Fish in Camera View',
        stressScore: 0,
        activityIndexPct: 0,
        surfaceClusteringPct: 0,
        autoResponseEnabled: demoDashboard.fishStress?.autoResponseEnabled ?? true,
        lastAutoAction: 'Auto-Guard Standby (Waiting for fish in view)',
        updatedAt: new Date().toISOString()
      };
      return res.json({
        configured: true,
        hasFish: false,
        observation: parsed?.observation || 'No fish visible in the current camera frame.',
        fishStress: demoDashboard.fishStress
      });
    }

    const stressScore = Math.min(100, Math.max(5, Math.round(Number(parsed.stressScore) || 15)));
    const surfacePct = Math.min(100, Math.max(0, Math.round(Number(parsed.surfaceClusteringPct) || (parsed.surfaceGasping ? 78 : 15))));
    const stressLevel =
      ['NORMAL', 'MILD_STRESS', 'HIGH_STRESS', 'CRITICAL_STRESS'].includes(parsed.stressLevel)
        ? parsed.stressLevel
        : stressScore >= 70
        ? 'CRITICAL_STRESS'
        : stressScore >= 45
        ? 'HIGH_STRESS'
        : stressScore >= 30
        ? 'MILD_STRESS'
        : 'NORMAL';

    const autoOn = demoDashboard.fishStress?.autoResponseEnabled ?? true;
    let lastAutoAction = autoOn
      ? 'Auto-Guard Active (Fish species & behavior normal)'
      : 'Manual Mode (Auto-Response paused)';

    if (autoOn && (stressScore >= 45 || parsed.surfaceGasping)) {
      queueArduinoCommand('AERATOR_ON');
      demoDashboard.devices = demoDashboard.devices.map(d =>
        d.device_key === 'aerator' ? { ...d, is_enabled: true } : d
      );
      lastAutoAction = 'Auto-Guard: Oxygen Aerator turned ON';

      const newAlert = {
        id: Date.now(),
        severity: stressScore >= 70 ? 'critical' : 'warning',
        category: `AI Fish Stress (${parsed.species || 'Fish'})`,
        message: `${parsed.species || 'Fish'}: ${parsed.behavior || 'Stress detected'} (${stressScore}%). ${parsed.observation || ''} ${lastAutoAction}.`,
        created_at: new Date().toISOString()
      };
      demoDashboard.alerts = [
        newAlert,
        ...demoDashboard.alerts.filter(a => !String(a.category).startsWith('AI Fish Stress')).slice(0, 8)
      ];
      try {
        const [[pond]] = await db.query('SELECT id FROM ponds ORDER BY id LIMIT 1');
        const pondId = pond ? pond.id : 1;
        await db.query("UPDATE devices SET is_enabled=TRUE WHERE pond_id=? AND device_key='aerator'", [pondId]);
        await db.query('INSERT INTO alerts (pond_id, severity, category, message) VALUES (?, ?, ?, ?)', [
          pondId,
          newAlert.severity,
          newAlert.category,
          newAlert.message
        ]);
      } catch (_e) {
        // In-memory state already updated
      }
    }

    // Auto-sync Fish Inventory health_status from Gemini Vision AI Stress diagnosis
    const syncedHealth =
      stressScore >= 45 || parsed.surfaceGasping
        ? 'Stressed'
        : stressScore >= 30
        ? 'Under Observation'
        : 'Healthy';
    demoDashboard.fishInventory = (demoDashboard.fishInventory || []).map(item => ({
      ...item,
      health_status: syncedHealth
    }));
    try {
      await ensureFishInventoryTable();
      await db.query('UPDATE fish_inventory SET health_status = ?', [syncedHealth]);
    } catch (_e) {
      // Ignore if MySQL is offline
    }

    demoDashboard.fishStress = {
      status: stressLevel,
      behavior: parsed.behavior || (stressScore >= 45 ? 'Visual Fish Stress Detected' : 'Calm Mid-Water Swimming'),
      stressScore,
      activityIndexPct: demoDashboard.fishStress?.activityIndexPct ?? 45,
      surfaceClusteringPct: surfacePct,
      autoResponseEnabled: autoOn,
      lastAutoAction,
      updatedAt: new Date().toISOString()
    };

    return res.json({
      configured: true,
      hasFish: true,
      species: parsed.species || 'Fish',
      scientificName: parsed.scientificName || '',
      fishCount: Math.max(1, Math.round(Number(parsed.fishCount) || 1)),
      stressLevel,
      stressScore,
      surfaceGasping: Boolean(parsed.surfaceGasping),
      surfaceClusteringPct: surfacePct,
      syncedHealth,
      behavior: demoDashboard.fishStress.behavior,
      observation: parsed.observation || '',
      fishStress: demoDashboard.fishStress
    });
  } catch (err) {
    return res.json({ configured: true, hasFish: false, error: err.message });
  }
});

module.exports = router;
