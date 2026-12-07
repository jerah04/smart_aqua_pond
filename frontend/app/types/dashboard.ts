export const API = process.env.NEXT_PUBLIC_API_URL || "/api";
export const DEFAULT_CAM_URL = process.env.NEXT_PUBLIC_ESP32_CAM_URL || "";

export type Reading = {
  id?: number;
  temperature_c: number;
  reservoir_temp_c: number;
  ph: number;
  tds_ppm: number;
  turbidity_ntu: number;
  turbidity_voltage: number;
  water_level_cm: number;
  water_level_pct: number;
  ammonia_mg_l: number | null;
  nitrite_mg_l: number | null;
  nitrate_mg_l: number | null;
  system_state: string;
  recorded_at: string;
};

export type DeviceKey = "drain_pump" | "refill_pump" | "aerator";

export type Device = {
  device_key: DeviceKey;
  pin_assignment: string;
  label: string;
  description: string;
  is_enabled: boolean;
};

export type AlertItem = {
  id: number;
  severity: string;
  category: string;
  message: string;
  created_at: string;
};

export type FeedingEvent = {
  id: number;
  amount_grams: number;
  servo_pin: string;
  mode: string;
  created_at: string;
};

export type FishStress = {
  status: string;
  behavior: string;
  stressScore: number;
  activityIndexPct: number;
  surfaceClusteringPct: number;
  autoResponseEnabled: boolean;
  lastAutoAction: string;
  updatedAt?: string;
};

export type FishInventoryItem = {
  id: number;
  species: string;
  batch_code: string;
  quantity: number;
  mortality_count: number;
  avg_weight_g: number;
  stage: string;
  health_status: string;
  notes: string;
  stocked_at: string;
};

export type SensorSummary30m = {
  id: number;
  window_start: string;
  window_end: string;
  sample_count: number;
  avg_temp_c: number;
  min_temp_c: number;
  max_temp_c: number;
  avg_ph: number;
  min_ph: number;
  max_ph: number;
  avg_tds_ppm: number;
  avg_turbidity_ntu: number;
  avg_water_level_cm: number;
  overall_status: string;
  summary_text: string;
};

export type Dashboard = {
  pond: {
    id: number;
    name: string;
    species: string;
    volume_liters: number;
    reservoir_liters?: number;
    status: string;
  };
  readings: Reading;
  devices: Device[];
  alerts: AlertItem[];
  feedingEvents?: FeedingEvent[];
  readingsHistory?: Array<Reading & { id?: number }>;
  summaries30m?: SensorSummary30m[];
  summaryProgress?: {
    sampleCount: number;
    intervalMinutes: number;
    remainingMinutes: number;
    windowStartedAt: string;
  };
  fishInventory?: FishInventoryItem[];
  arduinoStatus?: {
    connected: boolean;
    lastSeenAt: string | null;
    port: string;
  };
  fishStress?: FishStress;
};

export const demo: Dashboard = {
  pond: {
    id: 1,
    name: "SMART Aqua Pond (Main Tank)",
    species: "Marine / Aquatic Habitat",
    volume_liters: 23,
    reservoir_liters: 20,
    status: "healthy"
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
    system_state: "NORMAL",
    recorded_at: "2026-01-01T00:00:00.000Z"
  },
  devices: [
    {
      device_key: "drain_pump",
      pin_assignment: "Relay CH1 · Pin D4",
      label: "12V Submersible Drain Pump",
      description: "Drains 10–25% dirty tank water into wastewater catch bucket (#2)",
      is_enabled: false
    },
    {
      device_key: "refill_pump",
      pin_assignment: "Relay CH2 · Pin D5",
      label: "12V Submersible Refill Pump",
      description: "Pumps temperature-matched clean water from reservoir bucket (#1)",
      is_enabled: false
    },
    {
      device_key: "aerator",
      pin_assignment: "Relay CH3 · Pin D6",
      label: "12V Mini Diaphragm Aerator",
      description: "Emergency oxygen supply for thermal (>30°C) or hypoxia events",
      is_enabled: true
    }
  ],
  feedingEvents: [],
  alerts: [
    {
      id: 1,
      severity: "info",
      category: "Water Quality Monitoring Active",
      message: "All 5 pond water quality sensors are online and streaming real-time habitat readings.",
      created_at: "2026-01-01T00:00:00.000Z"
    },
    {
      id: 2,
      severity: "info",
      category: "Fish Behavior Monitor",
      message: "Start the Fish Camera to monitor swimming activity and top 28% surface oxygen gasping.",
      created_at: "2026-01-01T00:00:00.000Z"
    }
  ],
  arduinoStatus: {
    connected: false,
    lastSeenAt: null,
    port: "USB Serial / Wi-Fi"
  },
  fishStress: {
    status: "NORMAL",
    behavior: "Calm Mid-Water Swimming",
    stressScore: 14,
    activityIndexPct: 48,
    surfaceClusteringPct: 12,
    autoResponseEnabled: true,
    lastAutoAction: "Auto-Guard Active (All parameters nominal)"
  },
  fishInventory: [
    {
      id: 1,
      species: "Nile Tilapia (Oreochromis niloticus)",
      batch_code: "BATCH-2026-T1",
      quantity: 20,
      mortality_count: 0,
      avg_weight_g: 45.0,
      stage: "Juvenile",
      health_status: "Healthy",
      notes: "Primary monitored pond stock — fed 2x daily",
      stocked_at: "2026-11-01T08:00:00.000Z"
    },
    {
      id: 2,
      species: "Zebra Danio & Neon Tetra School",
      batch_code: "BATCH-2026-D2",
      quantity: 12,
      mortality_count: 0,
      avg_weight_g: 3.5,
      stage: "Adult",
      health_status: "Healthy",
      notes: "Surface & mid-water behavioral indicator stock",
      stocked_at: "2026-11-10T09:30:00.000Z"
    }
  ],
  readingsHistory: [
    {
      id: 101,
      temperature_c: 26.8,
      reservoir_temp_c: 26.8,
      ph: 7.35,
      tds_ppm: 235,
      turbidity_ntu: 11.5,
      turbidity_voltage: 3.74,
      water_level_cm: 33.2,
      water_level_pct: 94.8,
      ammonia_mg_l: 0.01,
      nitrite_mg_l: 0.02,
      nitrate_mg_l: 10.5,
      system_state: "NORMAL",
      recorded_at: "2026-11-24T01:00:00.000Z"
    },
    {
      id: 102,
      temperature_c: 27.4,
      reservoir_temp_c: 27.4,
      ph: 7.28,
      tds_ppm: 260,
      turbidity_ntu: 14.0,
      turbidity_voltage: 3.68,
      water_level_cm: 32.8,
      water_level_pct: 93.7,
      ammonia_mg_l: null,
      nitrite_mg_l: null,
      nitrate_mg_l: null,
      system_state: "NORMAL",
      recorded_at: "2026-11-24T05:00:00.000Z"
    }
  ]
};
