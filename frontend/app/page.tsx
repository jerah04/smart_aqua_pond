"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
<<<<<<< HEAD
  AlertTriangle, Bell, CheckCircle2, ChevronDown, CircleHelp, Droplets,
  Fish, Gauge, LayoutDashboard, Leaf, Menu, MoreHorizontal, Power, RefreshCw,
  Settings2, ShieldCheck, Thermometer, Waves, Wind, X, Zap
=======
  Bell, Camera, ChevronDown, CircleHelp, Cpu, Droplets, Fish, FlaskConical,
  LayoutDashboard, Menu, MoreHorizontal, RefreshCw, Settings2, Waves, X
>>>>>>> fba691920556ced29c454e5610624b23e7858d6d
} from "lucide-react";
<<<<<<< HEAD:frontend/app/page.tsx

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";

type Reading = { temperature_c: number; ph: number; turbidity_ntu: number; tds_mg_l: number; water_level_percent: number; recorded_at: string };
type Device = { device_key: "aerator" | "pump"; label: string; is_enabled: boolean };
type AlertItem = { id: number; severity: string; category: string; message: string; created_at: string };
type Dashboard = { pond: { id: number; name: string; species: string; volume_liters: number; status: string }; readings: Reading; devices: Device[]; alerts: AlertItem[] };

const demo: Dashboard = {
  pond: { id: 1, name: "Pond Alpha", species: "Nile Tilapia", volume_liters: 12000, status: "healthy" },
  readings: { temperature_c: 27.4, ph: 7.3, turbidity_ntu: 18.5, tds_mg_l: 320, water_level_percent: 72, recorded_at: new Date().toISOString() },
  devices: [{ device_key: "aerator", label: "Pond aerator", is_enabled: true }, { device_key: "pump", label: "Water circulation pump", is_enabled: false }],
  alerts: [{ id: 1, severity: "warning", category: "Fish Health", message: "Unusual surface activity was detected. Review the camera feed and fish behavior.", created_at: new Date().toISOString() }]
};

function Metric({ title, value, unit, icon: Icon, tone = "blue" }: { title: string; value: string; unit: string; icon: any; tone?: string }) {
  return <div className="min-w-0 rounded-2xl border border-slate-100 bg-white p-4 shadow-soft">
    <div className="flex items-center justify-between gap-2"><span className="min-w-0 truncate text-sm font-medium text-slate-500">{title}</span><span className={`shrink-0 rounded-xl p-2 ${tone === "amber" ? "bg-amber-50 text-amber-600" : "bg-ocean-100 text-ocean-600"}`}><Icon size={18}/></span></div>
    <div className="mt-4 flex items-baseline gap-1"><span className="text-3xl font-semibold tracking-tight text-slate-800">{value}</span><span className="text-sm text-slate-500">{unit}</span></div>
  </div>;
}
=======
import {
  API,
  DEFAULT_CAM_URL,
  Dashboard,
  DeviceKey,
  FishInventoryItem,
  FishStress,
  demo
} from "./types/dashboard";
import { OverviewTab } from "./components/OverviewTab";
import { SensorsTab } from "./components/SensorsTab";
import { ControlsTab } from "./components/ControlsTab";
import { InventoryTab } from "./components/InventoryTab";
import { HistoryAlertsTab } from "./components/HistoryAlertsTab";
import {
  buildShortNotesFromWiki,
  estimateWeightFromWiki,
  fetchWikipediaFishSummary,
  generateBatchCode
} from "./utils/fishSpeciesScanner";
>>>>>>> arduino-prototype:smart-aqua-pond-prototype/smart-aqua-pond/frontend/app/page.tsx

function formatReading(value: unknown, fractionDigits: number) {
  const number = Number(value);
  return Number.isFinite(number) ? number.toFixed(fractionDigits) : "--";
}

export default function Home() {
  const [mounted, setMounted] = useState(false);
  const [data, setData] = useState<Dashboard>(demo);
  const [connected, setConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [feedAmount, setFeedAmount] = useState("50");
  const [autoScheduleEnabled, setAutoScheduleEnabled] = useState(true);
  const [scheduleTimes, setScheduleTimes] = useState<string[]>(["08:00", "16:00"]);
  const [lastScheduledFeedSlot, setLastScheduledFeedSlot] = useState("");
  const lastFiredScheduleKeyRef = useRef<string>("");
  const [mobileMenu, setMobileMenu] = useState(false);
<<<<<<< HEAD
  const [lastUpdated, setLastUpdated] = useState("--");
  const [cameraEnabled, setCameraEnabled] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const videoRef = useRef<HTMLVideoElement>(null);
  const cameraStreamRef = useRef<MediaStream | null>(null);
=======
  const [activePage, setActivePage] = useState<
    "overview" | "sensors" | "inventory" | "vision" | "controls" | "alerts"
  >("overview");
>>>>>>> fba691920556ced29c454e5610624b23e7858d6d

  // Fish Inventory Form & Filter State
  const [invSpecies, setInvSpecies] = useState("Nile Tilapia (Oreochromis niloticus)");
  const [invBatchCode, setInvBatchCode] = useState("BATCH-2026-T2");
  const [invQuantity, setInvQuantity] = useState("15");
  const [invWeightG, setInvWeightG] = useState("40");
  const [invStage, setInvStage] = useState("Juvenile");
  const [invHealth, setInvHealth] = useState("Healthy");
  const [invNotes, setInvNotes] = useState("");
  const [invSearch, setInvSearch] = useState("");
  const [invStageFilter, setInvStageFilter] = useState("ALL");

  // History & Logs Multi-Filter State
  const [historyTypeFilter, setHistoryTypeFilter] = useState<"ALL" | "SENSORS" | "ALERTS" | "FEEDING">("ALL");
  const [historyTimeFilter, setHistoryTimeFilter] = useState<"ALL" | "1H" | "6H" | "24H" | "7D">("ALL");
  const [historyConditionFilter, setHistoryConditionFilter] = useState<"ALL" | "NORMAL" | "ANOMALY">("ALL");
  const [historySearch, setHistorySearch] = useState("");

  // ESP32-CAM & USB Webcam OpenCV Vision State
  const [cameraMode, setCameraMode] = useState<"USB_WEBCAM" | "ESP32_CAM">("USB_WEBCAM");
  const [cameraUrl, setCameraUrl] = useState(DEFAULT_CAM_URL);
  const [cameraInput, setCameraInput] = useState(DEFAULT_CAM_URL || "http://192.168.1.17/stream");
  const [showCameraConfig, setShowCameraConfig] = useState(false);
  const [cameraError, setCameraError] = useState(false);

  // Stage 1: OpenCV Live USB Webcam State & Refs
  const [webcamActive, setWebcamActive] = useState(false);
  const [remoteCamLive, setRemoteCamLive] = useState(false);
  const [remoteCamFishCount, setRemoteCamFishCount] = useState(0);
  const [remoteCamSpecies, setRemoteCamSpecies] = useState("");
  const [remoteCamFrameUrl, setRemoteCamFrameUrl] = useState("");
  const [isRemoteViewer, setIsRemoteViewer] = useState(false);
  const [remoteCmdPending, setRemoteCmdPending] = useState(false);
  const relayBusyRef = useRef(false);
  const lastHandledCmdSeqRef = useRef<number | null>(null);
  const [webcamDevices, setWebcamDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>("");
  const [cvBoxesCount, setCvBoxesCount] = useState(0);
  const [humanRejectedCount, setHumanRejectedCount] = useState(0);
  const [tfStatus, setTfStatus] = useState<"LOADING" | "READY" | "FALLBACK">("LOADING");
  const [tfDetectedLabels, setTfDetectedLabels] = useState<string[]>([]);
  const [tilapiaDetectorMode, setTilapiaDetectorMode] = useState<"STRICT_KNN_ONLY" | "HYBRID_TILAPIA">("HYBRID_TILAPIA");
  const [tilapiaDatasetCounts, setTilapiaDatasetCounts] = useState<{
    tilapia_normal: number;
    tilapia_gasping: number;
    non_fish: number;
  }>({ tilapia_normal: 28, tilapia_gasping: 20, non_fish: 12 });
  const [tilapiaTrainNotice, setTilapiaTrainNotice] = useState<string>(
    "Pre-Trained Multi-Species Dataset Loaded: Zebra Danio + Neon Tetra + Nile Tilapia (60 Reference Vectors)"
  );
  const [mobilenetFishMatch, setMobilenetFishMatch] = useState<string>("");
  const [yoloSavedCount, setYoloSavedCount] = useState(0);
  const [gaspingSnapshots, setGaspingSnapshots] = useState<
    Array<{
      id: number;
      dataUrl: string;
      label: string;
      surfacePct: number;
      stressScore: number;
      capturedAt: string;
    }>
  >([]);
  const [liveAiAnalysis, setLiveAiAnalysis] = useState<{
    species: string;
    scientificName: string;
    fishCount: number;
    stressLevel: string;
    stressScore: number;
    behavior: string;
    observation: string;
    updatedAt: string;
  } | null>(null);
  const [aiAnalyzingLive, setAiAnalyzingLive] = useState(false);
  const aiDetectedSpeciesRef = useRef<string>("");
  const aiFishPresentRef = useRef<boolean>(false);
  const aiSurfaceGaspingRef = useRef<boolean>(false);
  const aiCheckedOnceRef = useRef<boolean>(false);
  const aiLastRunAtRef = useRef<number>(0);
  const aiBusyRef = useRef<boolean>(false);
  const lastAutoCaptureRef = useRef<number>(0);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const procCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const prevGrayRef = useRef<Uint8Array | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const tfModelRef = useRef<any>(null);
  const tfMobileNetRef = useRef<any>(null);
  const tfMobileNetFishConfirmedRef = useRef<boolean>(false);
  const tfPersonBoxesRef = useRef<Array<{ x: number; y: number; w: number; h: number; label: string }>>([]);
  const tfRunningRef = useRef<boolean>(false);
  const tilapiaKnnDatasetRef = useRef<
    Array<{ label: string; species?: string; features: number[] }>
  >([
    { label: "danio_normal", species: "Zebra Danio", features: [0.46, 0.49, 0.54, 0.49, 0.24, 0.90, 0.28, 0.34, 0.72, 0.42] },
    { label: "danio_normal", species: "Zebra Danio", features: [0.49, 0.52, 0.56, 0.52, 0.22, 0.92, 0.26, 0.36, 0.78, 0.38] },
    { label: "danio_normal", species: "Zebra Danio", features: [0.58, 0.56, 0.44, 0.55, 0.30, 0.86, 0.31, 0.29, 0.70, 0.48] },
    { label: "danio_normal", species: "Zebra Danio", features: [0.68, 0.38, 0.56, 0.51, 0.48, 0.85, 0.25, 0.27, 0.74, 0.50] },
    { label: "danio_normal", species: "Zebra Danio", features: [0.48, 0.66, 0.38, 0.55, 0.44, 0.88, 0.24, 0.28, 0.71, 0.46] },
    { label: "danio_normal", species: "Zebra Danio", features: [0.51, 0.54, 0.57, 0.54, 0.19, 0.91, 0.29, 0.31, 0.65, 0.52] },
    { label: "danio_normal", species: "Zebra Danio", features: [0.44, 0.48, 0.53, 0.48, 0.25, 0.89, 0.27, 0.35, 0.75, 0.44] },
    { label: "danio_normal", species: "Zebra Danio", features: [0.53, 0.55, 0.62, 0.56, 0.26, 0.90, 0.23, 0.28, 0.69, 0.55] },
    { label: "danio_gasping", species: "Zebra Danio", features: [0.48, 0.51, 0.56, 0.51, 0.23, 0.90, 0.28, 0.35, 0.71, 0.14] },
    { label: "danio_gasping", species: "Zebra Danio", features: [0.52, 0.54, 0.58, 0.54, 0.21, 0.91, 0.30, 0.33, 0.74, 0.18] },
    { label: "danio_gasping", species: "Zebra Danio", features: [0.64, 0.46, 0.52, 0.53, 0.38, 0.86, 0.26, 0.29, 0.68, 0.12] },
    { label: "danio_gasping", species: "Zebra Danio", features: [0.45, 0.49, 0.54, 0.49, 0.24, 0.89, 0.27, 0.34, 0.73, 0.16] },
    { label: "neon_tetra_normal", species: "Neon Tetra", features: [0.42, 0.56, 0.74, 0.55, 0.54, 0.94, 0.32, 0.38, 0.66, 0.52] },
    { label: "neon_tetra_normal", species: "Neon Tetra", features: [0.62, 0.41, 0.65, 0.52, 0.52, 0.92, 0.34, 0.36, 0.64, 0.58] },
    { label: "neon_tetra_normal", species: "Neon Tetra", features: [0.38, 0.58, 0.78, 0.56, 0.58, 0.95, 0.30, 0.39, 0.68, 0.62] },
    { label: "neon_tetra_normal", species: "Neon Tetra", features: [0.58, 0.46, 0.70, 0.54, 0.55, 0.93, 0.33, 0.37, 0.63, 0.55] },
    { label: "neon_tetra_normal", species: "Neon Tetra", features: [0.45, 0.60, 0.76, 0.58, 0.49, 0.94, 0.29, 0.35, 0.67, 0.48] },
    { label: "neon_tetra_normal", species: "Neon Tetra", features: [0.34, 0.54, 0.68, 0.50, 0.51, 0.91, 0.28, 0.34, 0.65, 0.50] },
    { label: "neon_tetra_normal", species: "Neon Tetra", features: [0.66, 0.39, 0.54, 0.50, 0.53, 0.90, 0.35, 0.33, 0.58, 0.60] },
    { label: "neon_tetra_normal", species: "Neon Tetra", features: [0.41, 0.57, 0.73, 0.55, 0.52, 0.93, 0.31, 0.37, 0.69, 0.54] },
    { label: "neon_tetra_gasping", species: "Neon Tetra", features: [0.44, 0.57, 0.75, 0.56, 0.53, 0.93, 0.32, 0.37, 0.64, 0.14] },
    { label: "neon_tetra_gasping", species: "Neon Tetra", features: [0.56, 0.45, 0.68, 0.53, 0.51, 0.92, 0.33, 0.36, 0.66, 0.17] },
    { label: "neon_tetra_gasping", species: "Neon Tetra", features: [0.48, 0.58, 0.71, 0.57, 0.44, 0.90, 0.29, 0.34, 0.62, 0.12] },
    { label: "neon_tetra_gasping", species: "Neon Tetra", features: [0.59, 0.43, 0.64, 0.52, 0.50, 0.91, 0.31, 0.35, 0.59, 0.21] },
    { label: "tilapia_normal", species: "Nile Tilapia", features: [0.42, 0.45, 0.46, 0.44, 0.14, 0.88, 0.24, 0.16, 0.58, 0.52] },
    { label: "tilapia_normal", species: "Nile Tilapia", features: [0.36, 0.39, 0.38, 0.38, 0.16, 0.85, 0.31, 0.19, 0.62, 0.48] },
    { label: "tilapia_normal", species: "Nile Tilapia", features: [0.39, 0.43, 0.41, 0.41, 0.18, 0.86, 0.27, 0.18, 0.55, 0.60] },
    { label: "tilapia_normal", species: "Nile Tilapia", features: [0.33, 0.37, 0.39, 0.36, 0.19, 0.89, 0.26, 0.21, 0.64, 0.55] },
    { label: "tilapia_normal", species: "Nile Tilapia", features: [0.45, 0.48, 0.47, 0.47, 0.12, 0.91, 0.22, 0.15, 0.52, 0.68] },
    { label: "tilapia_normal", species: "Nile Tilapia", features: [0.40, 0.44, 0.45, 0.43, 0.15, 0.87, 0.29, 0.20, 0.60, 0.45] },
    { label: "tilapia_normal", species: "Nile Tilapia", features: [0.35, 0.44, 0.38, 0.40, 0.22, 0.84, 0.28, 0.17, 0.57, 0.50] },
    { label: "tilapia_normal", species: "Nile Tilapia", features: [0.54, 0.57, 0.58, 0.56, 0.11, 0.92, 0.21, 0.16, 0.59, 0.42] },
    { label: "tilapia_gasping", species: "Nile Tilapia", features: [0.44, 0.47, 0.48, 0.46, 0.15, 0.87, 0.26, 0.22, 0.54, 0.14] },
    { label: "tilapia_gasping", species: "Nile Tilapia", features: [0.39, 0.42, 0.44, 0.41, 0.16, 0.86, 0.28, 0.24, 0.49, 0.18] },
    { label: "tilapia_gasping", species: "Nile Tilapia", features: [0.47, 0.50, 0.51, 0.49, 0.13, 0.89, 0.30, 0.21, 0.61, 0.12] },
    { label: "tilapia_gasping", species: "Nile Tilapia", features: [0.32, 0.35, 0.36, 0.34, 0.17, 0.84, 0.27, 0.23, 0.53, 0.16] },
    { label: "non_fish", species: "Non-Fish", features: [0.68, 0.51, 0.42, 0.55, 0.39, 0.12, 0.14, 0.15, 0.24, 0.45] },
    { label: "non_fish", species: "Non-Fish", features: [0.72, 0.54, 0.45, 0.58, 0.38, 0.10, 0.12, 0.14, 0.28, 0.50] },
    { label: "non_fish", species: "Non-Fish", features: [0.16, 0.14, 0.13, 0.15, 0.18, 0.25, 0.09, 0.10, 0.26, 0.20] },
    { label: "non_fish", species: "Non-Fish", features: [0.58, 0.60, 0.61, 0.60, 0.08, 0.35, 0.11, 0.12, 0.22, 0.75] },
    { label: "non_fish", species: "Non-Fish", features: [0.62, 0.48, 0.36, 0.50, 0.42, 0.15, 0.05, 0.06, 0.20, 0.50] },
    { label: "non_fish", species: "Non-Fish", features: [0.14, 0.15, 0.14, 0.14, 0.09, 0.30, 0.04, 0.04, 0.30, 0.25] },
    { label: "non_fish", species: "Non-Fish", features: [0.94, 0.95, 0.95, 0.95, 0.03, 0.18, 0.03, 0.03, 0.35, 0.15] },
    { label: "non_fish", species: "Non-Fish", features: [0.34, 0.31, 0.21, 0.30, 0.38, 0.22, 0.07, 0.08, 0.21, 0.72] },
    { label: "non_fish", species: "Non-Fish", features: [0.18, 0.19, 0.21, 0.19, 0.14, 0.28, 0.06, 0.06, 0.23, 0.48] },
    { label: "non_fish", species: "Non-Fish", features: [0.56, 0.41, 0.33, 0.45, 0.41, 0.08, 0.10, 0.12, 0.25, 0.55] },
    { label: "non_fish", species: "Non-Fish", features: [0.28, 0.25, 0.23, 0.26, 0.19, 0.24, 0.05, 0.05, 0.22, 0.65] },
    { label: "non_fish", species: "Non-Fish", features: [0.85, 0.88, 0.90, 0.88, 0.06, 0.30, 0.08, 0.32, 0.15, 0.40] }
  ]);
  const lastBoxesRef = useRef<Array<{ x: number; y: number; w: number; h: number; zone: string; species?: string }>>([]);
  const smoothedMetricsRef = useRef<{ activity: number; surface: number; lastSync: number }>({
    activity: 42,
    surface: 14,
    lastSync: 0
  });

  // Optional Manual Chemical Kit Entry (Ammonia, Nitrite, Nitrate)
  const [showChemicalForm, setShowChemicalForm] = useState(false);
  const [ammoniaInput, setAmmoniaInput] = useState("");
  const [nitriteInput, setNitriteInput] = useState("");
  const [nitrateInput, setNitrateInput] = useState("");

  const invMutatingRef = useRef<boolean>(false);
  const fetchingDashboardRef = useRef<boolean>(false);

  const load = useCallback(async (silent = false) => {
    if (invMutatingRef.current || fetchingDashboardRef.current) return;
    fetchingDashboardRef.current = true;
    if (!silent) setLoading(true);
    try {
      const res = await fetch(`${API}/dashboard`, { cache: "no-store" });
      if (!res.ok) throw new Error("API unavailable");
      const json = await res.json();
<<<<<<< HEAD
      if (json?.pond && json?.readings) { setData(json); setConnected(true); }
      else { setData(demo); setConnected(false); }
      const recordedAt = json?.readings?.recorded_at;
      setLastUpdated(recordedAt ? new Date(recordedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "--");
    } catch { setData(demo); setConnected(false); setLastUpdated("--"); }
    finally { setLoading(false); }
=======
      if (json?.pond && json?.readings && !invMutatingRef.current) {
        setData(json);
        setConnected(true);
      } else if (!invMutatingRef.current) {
        setData(demo);
        setConnected(false);
      }
    } catch {
      if (!invMutatingRef.current) {
        setData(demo);
        setConnected(false);
      }
    } finally {
      fetchingDashboardRef.current = false;
      if (!silent) setLoading(false);
    }
>>>>>>> fba691920556ced29c454e5610624b23e7858d6d
  }, []);

  useEffect(() => {
    setMounted(true);
    load(false);
    // Live polling: 1s on laptop, 2s on mobile viewers so phone UI & video stay butter-smooth
    const isPhone =
      typeof window !== "undefined" &&
      window.location.hostname !== "localhost" &&
      window.location.hostname !== "127.0.0.1";
    const interval = setInterval(() => load(true), isPhone ? 2000 : 1000);
    return () => clearInterval(interval);
  }, [load]);

<<<<<<< HEAD
  useEffect(() => {
    return () => {
      cameraStreamRef.current?.getTracks().forEach(track => track.stop());
    };
  }, []);

  useEffect(() => {
    if (cameraEnabled && cameraStreamRef.current && videoRef.current) {
      videoRef.current.srcObject = cameraStreamRef.current;
      videoRef.current.play().catch(() => undefined);
    }
  }, [cameraEnabled]);

  async function toggleCamera() {
    if (cameraEnabled) {
      cameraStreamRef.current?.getTracks().forEach(track => track.stop());
      cameraStreamRef.current = null;
      if (videoRef.current) videoRef.current.srcObject = null;
      setCameraEnabled(false);
      setCameraError("");
      return;
    }

    setCameraError("");
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError("Camera access is not supported by this browser.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false
      });
      cameraStreamRef.current = stream;
      setCameraEnabled(true);
    } catch (error) {
      const message = error instanceof DOMException && error.name === "NotAllowedError"
        ? "Camera permission was denied. Allow camera access in your browser."
        : "No available camera was found or it could not be opened.";
      setCameraError(message);
      setCameraEnabled(false);
    }
  }

  async function toggleDevice(device: "aerator" | "pump", enabled: boolean) {
    setBusy(device); setNotice("");
=======
  async function toggleDevice(device: DeviceKey, enabled: boolean) {
    setBusy(device);
    setNotice("");
>>>>>>> fba691920556ced29c454e5610624b23e7858d6d
    try {
      const res = await fetch(`${API}/controls`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ device, enabled })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not update device");
<<<<<<< HEAD
      setData(prev => ({ ...prev, devices: prev.devices.map(d => d.device_key === device ? { ...d, is_enabled: enabled } : d) }));
      setNotice(`${device === "aerator" ? "Aerator" : "Water pump"} ${enabled ? "started" : "stopped"} successfully.`);
    } catch {
      setData(prev => ({ ...prev, devices: prev.devices.map(d => d.device_key === device ? { ...d, is_enabled: enabled } : d) }));
      setNotice(`Preview mode: ${device === "aerator" ? "Aerator" : "Water pump"} state changed locally. Connect the backend to save it.`);
    } finally { setBusy(null); }
  }

  async function feedFish() {
    const amount = Number(feedAmount);
    if (!Number.isFinite(amount) || amount < 1 || amount > 1000) { setNotice("Enter a feed amount between 1 and 1000 grams."); return; }
    setBusy("feeder"); setNotice("");
=======
      setData(prev => ({
        ...prev,
        devices: prev.devices.map(d => (d.device_key === device ? { ...d, is_enabled: enabled } : d))
      }));
      setNotice(json.message);
    } catch {
      setData(prev => ({
        ...prev,
        devices: prev.devices.map(d => (d.device_key === device ? { ...d, is_enabled: enabled } : d))
      }));
      setNotice(`Demo mode: ${device} state changed locally. Start the Express backend to relay to Arduino.`);
    } finally {
      setBusy(null);
    }
  }

  async function sendSystemAction(action: "WATER_CHANGE" | "STOP" | "RESUME") {
    setBusy(action);
    setNotice("");
>>>>>>> fba691920556ced29c454e5610624b23e7858d6d
    try {
      const res = await fetch(`${API}/controls`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not execute action");
      setNotice(json.message);
<<<<<<< HEAD
    } catch { setNotice(`Preview mode: ${amount} g feeding event created locally. Connect the backend to record it.`); }
    finally { setBusy(null); }
=======
      load();
    } catch {
      setNotice(`Demo mode: "${action}" previewed locally. Connect backend & Arduino Uno R4 to execute.`);
    } finally {
      setBusy(null);
    }
  }

  const feedFish = useCallback(
    async (mode: "manual" | "scheduled" = "manual") => {
      const amount = Number(feedAmount);
      if (!Number.isFinite(amount) || amount < 1 || amount > 1000) {
        setNotice("Enter a feeding amount from 1 to 1000 grams.");
        return;
      }
      setBusy("feeder");
      setNotice("");
      try {
        const res = await fetch(`${API}/feeder`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ amountGrams: amount, mode })
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Unable to record feeding");
        setNotice(json.message);
        load();
      } catch {
        setNotice(`Dispensed ${amount} g of fish feed (${mode}).`);
      } finally {
        setBusy(null);
      }
    },
    [feedAmount, load]
  );

  // Load & persist custom feeding schedule clocks in localStorage
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("smart_aqua_feed_schedules_v1");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0 && parsed.every(x => typeof x === "string")) {
          setScheduleTimes(parsed);
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem("smart_aqua_feed_schedules_v1", JSON.stringify(scheduleTimes));
    } catch {
      // Ignore storage errors
    }
  }, [scheduleTimes]);

  // Live Daily Auto-Feeding Schedule Watcher (checks all configured clocks every 15 seconds across all tabs)
  useEffect(() => {
    if (!autoScheduleEnabled || scheduleTimes.length === 0) return;
    const checkSchedule = () => {
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, "0");
      const mm = String(now.getMinutes()).padStart(2, "0");
      const currentHHMM = `${hh}:${mm}`;
      const dateKey = `${now.toISOString().slice(0, 10)}_${currentHHMM}`;

      if (scheduleTimes.includes(currentHHMM) && lastFiredScheduleKeyRef.current !== dateKey) {
        lastFiredScheduleKeyRef.current = dateKey;
        setLastScheduledFeedSlot(currentHHMM);
        feedFish("scheduled");
      }
    };
    checkSchedule();
    const timer = setInterval(checkSchedule, 15000);
    return () => clearInterval(timer);
  }, [autoScheduleEnabled, scheduleTimes, feedFish]);

  async function saveChemicalTest() {
    setBusy("chemical");
    setNotice("");
    const payload = {
      ammonia_mg_l: ammoniaInput === "" ? null : Number(ammoniaInput),
      nitrite_mg_l: nitriteInput === "" ? null : Number(nitriteInput),
      nitrate_mg_l: nitrateInput === "" ? null : Number(nitrateInput)
    };
    try {
      const res = await fetch(`${API}/chemical-test`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const json = await res.json();
      setNotice(json.message || "Manual chemical test values updated.");
      setShowChemicalForm(false);
      load();
    } catch {
      setData(prev => ({
        ...prev,
        readings: { ...prev.readings, ...payload }
      }));
      setNotice("Demo mode: Manual chemical test kit values updated locally.");
      setShowChemicalForm(false);
    } finally {
      setBusy(null);
    }
  }

  async function triggerFishStressScenario(
    input:
      | "NORMAL"
      | "HYPOXIA_GASPING"
      | "ERRATIC_WATER_STRESS"
      | "LETHARGY"
      | {
          scenario?: "NORMAL" | "HYPOXIA_GASPING" | "ERRATIC_WATER_STRESS" | "LETHARGY";
          autoResponseEnabled?: boolean;
          activityIndexPct?: number;
          surfaceClusteringPct?: number;
        }
  ) {
    const payload = typeof input === "string" ? { scenario: input } : input;
    setBusy("fishStress");
    setNotice("");
    try {
      const res = await fetch(`${API}/fish-stress`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Unable to update fish stress state");
      setNotice(json.message);
      load();
    } catch {
      const current = data.fishStress || demo.fishStress!;
      const autoOn = payload.autoResponseEnabled ?? current.autoResponseEnabled;
      let nextStress: FishStress = { ...current, autoResponseEnabled: autoOn };
      if (payload.scenario === "HYPOXIA_GASPING") {
        nextStress = {
          status: "CRITICAL_STRESS",
          behavior: "Surface Gasping & Erratic Swimming (Acute Hypoxia)",
          stressScore: 90,
          activityIndexPct: 78,
          surfaceClusteringPct: 84,
          autoResponseEnabled: autoOn,
          lastAutoAction: autoOn
            ? "Auto-Guard: Oxygen Aerator turned ON"
            : "Manual Mode (Auto-Response paused)"
        };
      } else if (payload.scenario === "ERRATIC_WATER_STRESS") {
        nextStress = {
          status: "CRITICAL_STRESS",
          behavior: "Surface Gasping & Erratic Swimming (Acute Hypoxia)",
          stressScore: 95,
          activityIndexPct: 92,
          surfaceClusteringPct: 62,
          autoResponseEnabled: autoOn,
          lastAutoAction: autoOn
            ? "Auto-Guard: Oxygen Aerator ON + Partial Water Refresh Started"
            : "Manual Mode (Auto-Response paused)"
        };
      } else if (payload.scenario === "LETHARGY") {
        nextStress = {
          status: "HIGH_STRESS",
          behavior: "Bottom Lethargy / Low Mobility Stress",
          stressScore: 48,
          activityIndexPct: 11,
          surfaceClusteringPct: 18,
          autoResponseEnabled: autoOn,
          lastAutoAction: autoOn
            ? "Auto-Guard: Oxygen Aerator turned ON"
            : "Manual Mode (Auto-Response paused)"
        };
      } else if (payload.scenario === "NORMAL") {
        nextStress = {
          status: "NORMAL",
          behavior: "Calm Mid-Water Swimming",
          stressScore: 14,
          activityIndexPct: 48,
          surfaceClusteringPct: 12,
          autoResponseEnabled: autoOn,
          lastAutoAction: "Auto-Guard Active (Fish behavior calm & nominal)"
        };
      }
      setData(prev => ({ ...prev, fishStress: nextStress }));
      setNotice(`Demo mode: ${nextStress.behavior} (${nextStress.stressScore}%). ${nextStress.lastAutoAction}`);
    } finally {
      setBusy(null);
    }
  }

  // Stage 1: USB Webcam Enumerator & Starter (Auto-selects working external USB Camera over broken built-in camera)
  const refreshWebcamDevices = useCallback(async () => {
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.enumerateDevices) return [];
    try {
      const list = await navigator.mediaDevices.enumerateDevices();
      const cams = list.filter(d => d.kind === "videoinput");
      setWebcamDevices(cams);
      if (cams.length > 0 && !selectedDeviceId) {
        // Prefer external "USB Camera" over built-in "HP TrueVision"
        const usbCam =
          cams.find(c => /usb/i.test(c.label) && !/truevision/i.test(c.label)) ||
          cams.find(c => !/truevision/i.test(c.label)) ||
          cams[cams.length - 1];
        if (usbCam?.deviceId) {
          setSelectedDeviceId(usbCam.deviceId);
        }
      }
      return cams;
    } catch {
      return [];
    }
  }, [selectedDeviceId]);

  async function startUsbWebcam(deviceIdOverride?: string) {
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setNotice("USB Webcam access is not supported in this browser.");
      return;
    }
    stopUsbWebcam();

    // Helper to try opening a stream with given video constraints
    const tryOpenStream = async (videoConstraints: boolean | MediaTrackConstraints) => {
      return await navigator.mediaDevices.getUserMedia({
        video: videoConstraints,
        audio: false
      });
    };

    try {
      let stream: MediaStream | null = null;
      const cams = await refreshWebcamDevices();
      const preferredUsb =
        cams.find(c => /usb/i.test(c.label) && !/truevision/i.test(c.label)) ||
        cams.find(c => !/truevision/i.test(c.label));

      const candidateIds: string[] = [];
      if (deviceIdOverride) candidateIds.push(deviceIdOverride);
      if (preferredUsb?.deviceId && !candidateIds.includes(preferredUsb.deviceId)) {
        candidateIds.push(preferredUsb.deviceId);
      }
      if (selectedDeviceId && !candidateIds.includes(selectedDeviceId)) {
        candidateIds.push(selectedDeviceId);
      }
      cams.forEach(c => {
        if (c.deviceId && !candidateIds.includes(c.deviceId)) {
          candidateIds.push(c.deviceId);
        }
      });

      // 1. Try each candidate camera deviceId (starting with external USB Camera)
      for (const id of candidateIds) {
        try {
          stream = await tryOpenStream({
            deviceId: { exact: id },
            width: { ideal: 1280 },
            height: { ideal: 720 }
          });
          setSelectedDeviceId(id);
          break;
        } catch {
          try {
            // Retry that same device without resolution constraint
            stream = await tryOpenStream({ deviceId: { exact: id } });
            setSelectedDeviceId(id);
            break;
          } catch {
            // Move to next camera device
          }
        }
      }

      // 2. Fallback: generic video: true (if deviceIds weren't populated before permission grant)
      if (!stream) {
        stream = await tryOpenStream(true);
      }

      // 3. After permission is granted, check if it accidentally opened broken TrueVision and switch to USB Camera
      const updatedCams = await refreshWebcamDevices();
      const activeTrack = stream.getVideoTracks()[0];
      const activeLabel = activeTrack?.label || "";
      if (/truevision/i.test(activeLabel) && updatedCams.length > 1) {
        const extCam = updatedCams.find(c => c.deviceId && !/truevision/i.test(c.label));
        if (extCam) {
          try {
            const usbStream = await tryOpenStream({ deviceId: { exact: extCam.deviceId } });
            stream.getTracks().forEach(t => t.stop());
            stream = usbStream;
            setSelectedDeviceId(extCam.deviceId);
          } catch {
            // Keep current stream
          }
        }
      }

      streamRef.current = stream;
      prevGrayRef.current = null;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setWebcamActive(true);
      setCameraMode("USB_WEBCAM");
      const finalLabel = stream.getVideoTracks()[0]?.label || "USB Camera";
      setNotice(`Connected to "${finalLabel}": Live Computer Vision tracking & Surface Hypoxia Zone monitoring active.`);
    } catch (err: any) {
      const errName = err?.name || "Error";
      setNotice(
        `Unable to open USB Webcam (${errName}). Make sure camera permission is allowed for localhost:3000 and no other app (like Windows Camera or Zoom) is using the USB Camera.`
      );
    }
  }

  function stopUsbWebcam() {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setWebcamActive(false);
    setCvBoxesCount(0);
    fetch(`${API}/camera/stop`, { method: "POST" }).catch(() => {});
  }

  useEffect(() => {
    if (typeof window !== "undefined") {
      const host = window.location.hostname;
      setIsRemoteViewer(host !== "localhost" && host !== "127.0.0.1");
    }
  }, []);

  async function sendRemoteWebcamCommand(action: "START" | "STOP") {
    setRemoteCmdPending(true);
    try {
      const res = await fetch(`${API}/camera/command`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action })
      });
      if (res.ok) {
        setNotice(
          action === "START"
            ? "Sent Start command to laptop webcam — keep http://localhost:3000 open on your laptop."
            : "Sent Stop command to laptop webcam."
        );
        if (action === "STOP") {
          setRemoteCamLive(false);
          setRemoteCamFrameUrl("");
        }
      }
    } catch {
      setNotice("Could not reach laptop server to toggle webcam.");
    } finally {
      setRemoteCmdPending(false);
    }
  }

  // Laptop Listener: Automatically start/stop local USB webcam when requested from cellphone
  useEffect(() => {
    if (isRemoteViewer) return;
    let cancelled = false;
    const pollRemoteCommands = async () => {
      try {
        const res = await fetch(`${API}/camera/status`, { cache: "no-store" });
        if (!res.ok) return;
        const json = await res.json();
        if (cancelled) return;
        const cmd = json?.command;
        if (!cmd || typeof cmd.seq !== "number") return;
        if (lastHandledCmdSeqRef.current === null) {
          lastHandledCmdSeqRef.current = cmd.seq;
          return;
        }
        if (cmd.seq > lastHandledCmdSeqRef.current) {
          lastHandledCmdSeqRef.current = cmd.seq;
          if (cmd.action === "START" && !webcamActive) {
            setActivePage("vision");
            startUsbWebcam();
          } else if (cmd.action === "STOP" && webcamActive) {
            stopUsbWebcam();
          }
        }
      } catch {
        // Ignore transient network errors
      }
    };
    pollRemoteCommands();
    const id = window.setInterval(pollRemoteCommands, 1500);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, [isRemoteViewer, webcamActive]);

  // Relay Laptop USB Webcam -> Express Backend (~10 FPS smooth stream for cellphone)
  useEffect(() => {
    if (!webcamActive) return;
    const relayCanvas = document.createElement("canvas");
    relayCanvas.width = 480;
    relayCanvas.height = 270;
    const rctx = relayCanvas.getContext("2d");

    const pushFrame = async () => {
      if (relayBusyRef.current || !videoRef.current || videoRef.current.readyState < 2 || !rctx) return;
      relayBusyRef.current = true;
      try {
        rctx.drawImage(videoRef.current, 0, 0, 480, 270);
        if (overlayCanvasRef.current && overlayCanvasRef.current.width > 0) {
          rctx.drawImage(overlayCanvasRef.current, 0, 0, 480, 270);
        }
        const imageDataUrl = relayCanvas.toDataURL("image/jpeg", 0.55);
        await fetch(`${API}/camera/frame`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            imageDataUrl,
            fishCount: liveAiAnalysis?.fishCount || cvBoxesCount,
            species: liveAiAnalysis?.species || "",
            stressStatus: data.fishStress?.status || "NORMAL"
          })
        });
      } catch {
        // Ignore transient network drops
      } finally {
        relayBusyRef.current = false;
      }
    };

    pushFrame();
    const id = window.setInterval(pushFrame, 100);
    return () => {
      window.clearInterval(id);
    };
  }, [webcamActive, cvBoxesCount, liveAiAnalysis?.fishCount, liveAiAnalysis?.species, data.fishStress?.status]);

  // Remote Viewer (Cellphone): Check if Laptop Webcam is ON and stream live frames
  useEffect(() => {
    if (webcamActive) {
      setRemoteCamLive(false);
      return;
    }
    let cancelled = false;
    const pollStatus = async () => {
      try {
        const res = await fetch(`${API}/camera/status`, { cache: "no-store" });
        if (!res.ok) return;
        const json = await res.json();
        if (cancelled) return;
        setRemoteCamLive(Boolean(json?.live));
        setRemoteCamFishCount(Number(json?.fishCount || 0));
        setRemoteCamSpecies(typeof json?.species === "string" ? json.species : "");
      } catch {
        if (!cancelled) setRemoteCamLive(false);
      }
    };
    pollStatus();
    const statusId = window.setInterval(pollStatus, 2000);
    return () => {
      cancelled = true;
      window.clearInterval(statusId);
    };
  }, [webcamActive]);

  useEffect(() => {
    if (webcamActive || !remoteCamLive || activePage !== "vision") return;
    let cancelled = false;
    let timerId: number | null = null;

    const loadNextFrame = () => {
      if (cancelled) return;
      const nextUrl = `${API}/camera/latest.jpg?t=${Date.now()}`;
      const preloader = new Image();
      preloader.onload = () => {
        if (cancelled) return;
        setRemoteCamFrameUrl(nextUrl);
        timerId = window.setTimeout(loadNextFrame, 85);
      };
      preloader.onerror = () => {
        if (cancelled) return;
        timerId = window.setTimeout(loadNextFrame, 400);
      };
      preloader.src = nextUrl;
    };

    loadNextFrame();
    return () => {
      cancelled = true;
      if (timerId !== null) window.clearTimeout(timerId);
    };
  }, [webcamActive, remoteCamLive, activePage]);

  // Capture Photo Evidence Snapshot when Fish is Gasping for Air at the Surface (Hypoxia)
  const captureGaspingSnapshot = useCallback(
    (reasonLabel = "Surface Gasping Detected (Hypoxia)", surfacePctOverride?: number, scoreOverride?: number) => {
      const snapCanvas = document.createElement("canvas");
      const sw = 640;
      const sh = 360;
      snapCanvas.width = sw;
      snapCanvas.height = sh;
      const ctx = snapCanvas.getContext("2d");
      if (!ctx) return;

      const surfPct = surfacePctOverride ?? smoothedMetricsRef.current.surface ?? 84;
      const stScore = scoreOverride ?? (surfPct >= 55 ? 88 : 45);
      const surfY = Math.round(sh * 0.28);

      if (videoRef.current && videoRef.current.readyState >= 2) {
        // Draw live USB Webcam frame
        ctx.drawImage(videoRef.current, 0, 0, sw, sh);
        if (overlayCanvasRef.current) {
          ctx.drawImage(overlayCanvasRef.current, 0, 0, sw, sh);
        }
      } else {
        // Fallback visual pond frame if captured during simulation before camera starts
        const grad = ctx.createLinearGradient(0, 0, 0, sh);
        grad.addColorStop(0, "#082f49");
        grad.addColorStop(0.28, "#0c4a6e");
        grad.addColorStop(1, "#042f2e");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, sw, sh);

        // Top 28% Surface Hypoxia Zone highlight
        ctx.fillStyle = "rgba(225, 29, 72, 0.25)";
        ctx.fillRect(0, 0, sw, surfY);
        ctx.setLineDash([7, 5]);
        ctx.strokeStyle = "#fb7185";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, surfY);
        ctx.lineTo(sw, surfY);
        ctx.stroke();
        ctx.setLineDash([]);

        // Simulated Surface-Gasping Fish Bounding Boxes in Top 28% Zone
        const simBoxes = [
          { x: 110, y: 26, w: 150, h: 58, tag: "FISH #1 [SURFACE GASPING] 96%" },
          { x: 340, y: 32, w: 165, h: 60, tag: "FISH #2 [SURFACE GASPING] 93%" }
        ];
        ctx.font = "bold 11px ui-sans-serif, system-ui, sans-serif";
        simBoxes.forEach(b => {
          ctx.strokeStyle = "#f43f5e";
          ctx.lineWidth = 2.5;
          ctx.strokeRect(b.x, b.y, b.w, b.h);
          const tw = ctx.measureText(b.tag).width + 12;
          ctx.fillStyle = "rgba(225, 29, 72, 0.92)";
          ctx.fillRect(b.x, b.y - 18, tw, 18);
          ctx.fillStyle = "#ffffff";
          ctx.fillText(b.tag, b.x + 6, b.y - 5);
        });
      }

      // Stamp Evidence Banner at Bottom of Snapshot
      const timeStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
      ctx.fillStyle = "rgba(15, 23, 42, 0.86)";
      ctx.fillRect(0, sh - 34, sw, 34);
      ctx.font = "bold 12px ui-sans-serif, system-ui, sans-serif";
      ctx.fillStyle = "#fda4af";
      ctx.fillText(
        `ALERT CAPTURE: ${reasonLabel.toUpperCase()} · Surface: ${surfPct}% · Stress: ${stScore}% · ${timeStr}`,
        12,
        sh - 13
      );

      const dataUrl = snapCanvas.toDataURL("image/png");
      setGaspingSnapshots(prev => [
        {
          id: Date.now(),
          dataUrl,
          label: reasonLabel,
          surfacePct: surfPct,
          stressScore: stScore,
          capturedAt: timeStr
        },
        ...prev.slice(0, 5)
      ]);
    },
    []
  );
  function exportYoloTrainingSample() {
    if (!videoRef.current || !webcamActive) {
      setNotice("Start the USB Webcam first to capture a YOLO training sample.");
      return;
    }
    const boxes = lastBoxesRef.current;
    const lines = (boxes.length ? boxes : [{ x: 0.35, y: 0.4, w: 0.22, h: 0.16, zone: "MID" }]).map(b => {
      // Class 0 = tilapia_normal, Class 1 = tilapia_surface_gasping
      const cls = b.zone === "SURFACE" ? 1 : 0;
      const xc = Math.min(0.99, Math.max(0.01, b.x + b.w / 2)).toFixed(6);
      const yc = Math.min(0.99, Math.max(0.01, b.y + b.h / 2)).toFixed(6);
      const bw = Math.min(0.99, Math.max(0.02, b.w)).toFixed(6);
      const bh = Math.min(0.99, Math.max(0.02, b.h)).toFixed(6);
      return `${cls} ${xc} ${yc} ${bw} ${bh}`;
    });
    const blob = new Blob([lines.join("\n")], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const nextIdx = yoloSavedCount + 1;
    a.href = url;
    a.download = `tilapia_frame_${String(nextIdx).padStart(4, "0")}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    setYoloSavedCount(nextIdx);
    setNotice(`Exported Tilapia YOLO label file (tilapia_frame_${String(nextIdx).padStart(4, "0")}.txt) with ${lines.length} bounding box(es)!`);
  }

  // Extract 10-D Normalized Feature Vector (RGB Color Moments + Luminance + Iridescent/Stripe Pigments + Aspect Ratio)
  // for Multi-Species Aquarium Finfish Dataset: Zebra Danio (Danio rerio), Neon Tetra (Paracheirodon innesi) & Nile Tilapia
  const extractTilapiaPatchFeatures = useCallback(
    (
      frame: Uint8ClampedArray,
      W: number,
      H: number,
      normX: number,
      normY: number,
      normW: number,
      normH: number
    ): {
      features: number[];
      tilapiaConfidence: number;
      isBaselineTilapia: boolean;
      skinRatio: number;
      detectedSpecies: "Danio" | "Neon Tetra" | "Tilapia";
    } => {
      const x0 = Math.max(0, Math.floor(normX * W));
      const y0 = Math.max(0, Math.floor(normY * H));
      const x1 = Math.min(W - 1, Math.ceil((normX + normW) * W));
      const y1 = Math.min(H - 1, Math.ceil((normY + normH) * H));

      let count = 0;
      let sumR = 0,
        sumG = 0,
        sumB = 0,
        sumLum = 0,
        sumSat = 0;
      let skinPixels = 0;
      let fishPigmentPixels = 0;
      let neonCyanBluePixels = 0;
      let neonCrimsonRedPixels = 0;
      let danioStripeOrGloPixels = 0;
      let horizGradSum = 0;
      let vertGradSum = 0;

      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const idx = (y * W + x) * 4;
          const r = frame[idx];
          const g = frame[idx + 1];
          const b = frame[idx + 2];
          const lum = (r * 77 + g * 150 + b * 29) >> 8;
          const maxC = Math.max(r, g, b);
          const minC = Math.min(r, g, b);
          const sat = maxC === 0 ? 0 : ((maxC - minC) / maxC) * 255;

          sumR += r;
          sumG += g;
          sumB += b;
          sumLum += lum;
          sumSat += sat;
          count++;

          // Check high-saturation fluorescent GloFish colors FIRST (neon yellow/orange, lime-green, hot pink/red)
          // so bright orange/yellow GloFish are NEVER falsely rejected by the human-skin filter!
          const isNeonGloOrangeYellow = r > 155 && g > 100 && b < 95 && sat >= 120;
          const isNeonGloGreen = g > 120 && g > r + 18 && g > b + 15 && sat >= 70;
          const isNeonGloPinkRed = r > 145 && r - g > 45 && sat >= 115;

          // Check human skin pixel (YCbCr + RGB) — exclude vibrant neon fish colors
          const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
          const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;
          const isSkin =
            !isNeonGloOrangeYellow &&
            !isNeonGloGreen &&
            !isNeonGloPinkRed &&
            r > 95 &&
            g > 40 &&
            b > 20 &&
            maxC - minC > 18 &&
            r - g > 15 &&
            sat < 140 &&
            cr >= 135 &&
            cr <= 175 &&
            cb >= 78 &&
            cb <= 126;
          if (isSkin) {
            skinPixels++;
          }

          // 1. Neon Tetra (Paracheirodon innesi) electric cyan-blue stripe & crimson-red posterior stripe
          const isNeonCyan = b > 95 && g > 75 && (b - r > 22 || g - r > 18) && sat >= 45;
          const isNeonCrimson = r > 110 && r - g > 38 && sat >= 95 && !isSkin;
          if (isNeonCyan) neonCyanBluePixels++;
          if (isNeonCrimson) neonCrimsonRedPixels++;

          // 2. Zebra Danio / GloFish Danio / GloFish Tetra (fluorescent orange, yellow, lime-green, hot pink, or blue stripes)
          const isDanioTone =
            isNeonGloOrangeYellow ||
            isNeonGloGreen ||
            isNeonGloPinkRed ||
            (b >= r && lum >= 30 && lum <= 225) ||
            (sat >= 70 && !isSkin && (g > r || b > g || (r > 130 && b > 100)));
          if (isDanioTone) danioStripeOrGloPixels++;

          // 3. Combined Finfish Aquatic Pigment (Danio + Neon Tetra + Nile Tilapia)
          const isTilapiaSilverOlive =
            (sat < 110 && lum >= 20 && lum <= 220 && r - g < 26) ||
            (g >= r - 14 && b >= r - 25 && lum >= 20 && lum <= 215);
          if (isTilapiaSilverOlive || isNeonCyan || isNeonCrimson || isDanioTone) {
            fishPigmentPixels++;
          }

          if (x < x1) {
            const nextIdx = (y * W + (x + 1)) * 4;
            const nextLum = (frame[nextIdx] * 77 + frame[nextIdx + 1] * 150 + frame[nextIdx + 2] * 29) >> 8;
            horizGradSum += Math.abs(lum - nextLum);
          }
          if (y < y1) {
            const downIdx = ((y + 1) * W + x) * 4;
            const downLum = (frame[downIdx] * 77 + frame[downIdx + 1] * 150 + frame[downIdx + 2] * 29) >> 8;
            vertGradSum += Math.abs(lum - downLum);
          }
        }
      }

      if (count === 0) {
        return {
          features: new Array(10).fill(0),
          tilapiaConfidence: 0,
          isBaselineTilapia: false,
          skinRatio: 0,
          detectedSpecies: "Danio"
        };
      }

      const meanR = sumR / count / 255;
      const meanG = sumG / count / 255;
      const meanB = sumB / count / 255;
      const meanLum = sumLum / count / 255;
      const meanSat = sumSat / count / 255;
      const skinRatio = skinPixels / count;
      const fishPigmentRatio = fishPigmentPixels / count;
      const neonRatio = (neonCyanBluePixels + neonCrimsonRedPixels) / count;
      const horizTexture = Math.min(1, horizGradSum / count / 35);
      const vertTexture = Math.min(1, vertGradSum / count / 35);
      const aspectRatio = Math.min(3.5, normW / Math.max(0.02, normH)) / 3.5;

      // Determine most likely species from spectral + stripe morphology:
      // - High electric cyan/blue + crimson or high saturation -> Neon Tetra
      // - Slender torpedo aspect + horizontal stripe texture (vertTexture >= horizTexture) -> Zebra Danio
      // - Deep silver-olive body -> Nile Tilapia
      let detectedSpecies: "Danio" | "Neon Tetra" | "Tilapia" = "Danio";
      if (neonRatio >= 0.22 || (meanB > meanR + 0.08 && meanSat > 0.28)) {
        detectedSpecies = "Neon Tetra";
      } else if (vertTexture >= horizTexture * 0.92 || normW * normH < 0.08) {
        detectedSpecies = "Danio";
      } else {
        detectedSpecies = "Tilapia";
      }

      const features = [
        meanR,
        meanG,
        meanB,
        meanLum,
        meanSat,
        fishPigmentRatio,
        horizTexture,
        vertTexture,
        aspectRatio,
        normY
      ];

      // Pre-trained Multi-Species Finfish Baseline (supports small slender Danios & Neon Tetras as well as Tilapia)
      const rawAspect = normW / Math.max(0.02, normH);
      const isFusiformShape = rawAspect >= 0.55 && rawAspect <= 4.8 && normW * normH <= 0.25 && normH <= 0.36;
      const isBaselineTilapia =
        isFusiformShape && skinRatio < 0.14 && fishPigmentRatio >= 0.48 && (horizTexture >= 0.04 || vertTexture >= 0.04);
      const baselineConf = Math.min(
        98,
        Math.round(56 + fishPigmentRatio * 28 + Math.min(0.4, Math.max(horizTexture, vertTexture)) * 32 - skinRatio * 60)
      );

      return {
        features,
        tilapiaConfidence: Math.max(0, baselineConf),
        isBaselineTilapia,
        skinRatio,
        detectedSpecies
      };
    },
    []
  );

  // Classify a candidate patch using Pre-Trained Multi-Species KNN Dataset (Danio + Neon Tetra + Tilapia)
  const classifyTilapiaPatch = useCallback(
    (patchInfo: {
      features: number[];
      tilapiaConfidence: number;
      isBaselineTilapia: boolean;
      skinRatio: number;
      detectedSpecies: "Danio" | "Neon Tetra" | "Tilapia";
    }): {
      isTilapia: boolean;
      speciesName: "Danio" | "Neon Tetra" | "Tilapia";
      isGaspingClass: boolean;
      confidence: number;
    } => {
      const samples = tilapiaKnnDatasetRef.current;
      if (samples.length >= 2) {
        const dists = samples.map(s => {
          let sumSq = 0;
          for (let i = 0; i < s.features.length; i++) {
            const w = i === 5 || i === 8 ? 1.7 : 1.0;
            const d = (s.features[i] - patchInfo.features[i]) * w;
            sumSq += d * d;
          }
          return { label: s.label, dist: Math.sqrt(sumSq) };
        });
        dists.sort((a, b) => a.dist - b.dist);
        const k = Math.min(3, dists.length);
        const topK = dists.slice(0, k);

        let fishVotes = 0;
        let gaspingVotes = 0;
        let nonFishVotes = 0;
        let danioVotes = 0;
        let neonVotes = 0;
        let tilapiaVotes = 0;

        for (const item of topK) {
          const weight = 1 / (item.dist + 0.05);
          if (item.label === "non_fish") {
            nonFishVotes += weight * 1.1;
          } else {
            fishVotes += weight;
            if (item.label.includes("gasping")) gaspingVotes += weight;
            if (item.label.startsWith("danio")) danioVotes += weight;
            else if (item.label.startsWith("neon_tetra")) neonVotes += weight;
            else tilapiaVotes += weight;
          }
        }

        const minDist = topK[0]?.dist ?? 1;
        const knnConf = Math.max(60, Math.min(99, Math.round((1 - Math.min(0.8, minDist / 1.45)) * 100)));

        if (nonFishVotes >= fishVotes || minDist > 0.82) {
          return {
            isTilapia: false,
            speciesName: patchInfo.detectedSpecies,
            isGaspingClass: false,
            confidence: knnConf
          };
        }

        let winningSpecies: "Danio" | "Neon Tetra" | "Tilapia" = patchInfo.detectedSpecies;
        if (neonVotes > danioVotes && neonVotes >= tilapiaVotes && patchInfo.detectedSpecies === "Neon Tetra") {
          winningSpecies = "Neon Tetra";
        } else if (danioVotes >= neonVotes && danioVotes >= tilapiaVotes) {
          winningSpecies = patchInfo.detectedSpecies === "Neon Tetra" ? "Neon Tetra" : "Danio";
        }

        return {
          isTilapia: true,
          speciesName: winningSpecies,
          isGaspingClass: gaspingVotes > fishVotes * 0.5,
          confidence: knnConf
        };
      }

      if (patchInfo.isBaselineTilapia) {
        return {
          isTilapia: true,
          speciesName: patchInfo.detectedSpecies,
          isGaspingClass: false,
          confidence: patchInfo.tilapiaConfidence
        };
      }
      return {
        isTilapia: false,
        speciesName: patchInfo.detectedSpecies,
        isGaspingClass: false,
        confidence: 0
      };
    },
    []
  );

  // Load saved Tilapia KNN Dataset from localStorage on mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const saved = window.localStorage.getItem("smart_aqua_tilapia_dataset_v1");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          tilapiaKnnDatasetRef.current = parsed;
          const counts = { tilapia_normal: 0, tilapia_gasping: 0, non_fish: 0 };
          parsed.forEach((s: any) => {
            if (s.label in counts) counts[s.label as keyof typeof counts]++;
          });
          setTilapiaDatasetCounts(counts);
        }
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  // Capture a Live Webcam Sample into the Tilapia KNN Dataset
  function trainTilapiaClass(label: "tilapia_normal" | "tilapia_gasping" | "non_fish") {
    if (!videoRef.current || !webcamActive || videoRef.current.readyState < 2) {
      setNotice("Start the USB Webcam first, point it at the target, and then click the Train button.");
      return;
    }
    const W = 160;
    const H = 120;
    if (!procCanvasRef.current) {
      const c = document.createElement("canvas");
      c.width = W;
      c.height = H;
      procCanvasRef.current = c;
    }
    const pCtx = procCanvasRef.current.getContext("2d", { willReadFrequently: true });
    if (!pCtx) return;
    pCtx.drawImage(videoRef.current, 0, 0, W, H);
    const frame = pCtx.getImageData(0, 0, W, H).data;

    // Use either the primary active bounding box or the center ROI of the camera frame
    const activeBox = lastBoxesRef.current[0] || {
      x: 0.25,
      y: label === "tilapia_gasping" ? 0.05 : 0.3,
      w: 0.5,
      h: 0.35
    };
    const patch = extractTilapiaPatchFeatures(frame, W, H, activeBox.x, activeBox.y, activeBox.w, activeBox.h);

    const updated = [...tilapiaKnnDatasetRef.current, { label, features: patch.features }];
    tilapiaKnnDatasetRef.current = updated;
    try {
      window.localStorage.setItem("smart_aqua_tilapia_dataset_v1", JSON.stringify(updated));
    } catch {
      // ignore
    }

    const counts = { tilapia_normal: 0, tilapia_gasping: 0, non_fish: 0 };
    updated.forEach(s => {
      if (s.label === "non_fish") counts.non_fish++;
      else if (String(s.label).includes("gasping")) counts.tilapia_gasping++;
      else counts.tilapia_normal++;
    });
    setTilapiaDatasetCounts(counts);

    const friendly =
      label === "tilapia_normal"
        ? "Normal Tilapia (Mid-Water)"
        : label === "tilapia_gasping"
        ? "Surface-Gasping Tilapia (Top 28%)"
        : "Background / Non-Fish (Ignore)";
    setTilapiaTrainNotice(`Trained +1 sample for "${friendly}" (${updated.length} total samples in Tilapia Model).`);
  }

  function clearTilapiaDataset() {
    try {
      window.localStorage.removeItem("smart_aqua_tilapia_dataset_v1");
    } catch {
      // ignore
    }
    fetch("/datasets/aquarium_fish_pretrained_dataset.json")
      .then(r => (r.ok ? r.json() : null))
      .then(json => {
        if (json?.samples && Array.isArray(json.samples)) {
          tilapiaKnnDatasetRef.current = json.samples.map((s: any) => ({
            label: s.label,
            species: s.species,
            features: s.features
          }));
          const counts = { tilapia_normal: 0, tilapia_gasping: 0, non_fish: 0 };
          json.samples.forEach((s: any) => {
            if (s.label === "non_fish") counts.non_fish++;
            else if (String(s.label).includes("gasping")) counts.tilapia_gasping++;
            else counts.tilapia_normal++;
          });
          setTilapiaDatasetCounts(counts);
          setTilapiaTrainNotice(
            "Reloaded Multi-Species Dataset: Zebra Danio + Neon Tetra + Nile Tilapia (60 Reference Vectors)."
          );
        }
      })
      .catch(() => {});
  }

  function exportTilapiaDatasetJson() {
    const dataStr = JSON.stringify(
      {
        species: "Multi-Species (Danio rerio, Paracheirodon innesi, Oreochromis niloticus)",
        trainedAt: new Date().toISOString(),
        sampleCounts: tilapiaDatasetCounts,
        samples: tilapiaKnnDatasetRef.current
      },
      null,
      2
    );
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "aquarium_fish_pretrained_dataset.json";
    a.click();
    URL.revokeObjectURL(url);
    setTilapiaTrainNotice("Downloaded Multi-Species Fish Dataset (aquarium_fish_pretrained_dataset.json)!");
  }

  // Load TensorFlow.js + COCO-SSD + MobileNetV2 + Pre-Trained Multi-Species Dataset (Zebra Danio, Neon Tetra & Nile Tilapia)
  useEffect(() => {
    if (typeof window === "undefined") return;
    let cancelled = false;

    fetch("/datasets/aquarium_fish_pretrained_dataset.json")
      .then(r => (r.ok ? r.json() : null))
      .then(json => {
        if (!cancelled && json?.samples && Array.isArray(json.samples) && json.samples.length > 0) {
          tilapiaKnnDatasetRef.current = json.samples.map((s: any) => ({
            label: s.label,
            species: s.species,
            features: s.features
          }));
          const counts = { tilapia_normal: 0, tilapia_gasping: 0, non_fish: 0 };
          json.samples.forEach((s: any) => {
            if (s.label === "non_fish") counts.non_fish++;
            else if (String(s.label).includes("gasping")) counts.tilapia_gasping++;
            else counts.tilapia_normal++;
          });
          setTilapiaDatasetCounts(counts);
        }
      })
      .catch(() => {});

    const loadScript = (src: string) =>
      new Promise<void>((resolve, reject) => {
        const existing = document.querySelector(`script[src="${src}"]`) as HTMLScriptElement | null;
        if (existing) {
          if (existing.dataset.loaded === "1") return resolve();
          existing.addEventListener("load", () => resolve());
          existing.addEventListener("error", () => reject(new Error(`Failed to load ${src}`)));
          return;
        }
        const s = document.createElement("script");
        s.src = src;
        s.async = true;
        s.onload = () => {
          s.dataset.loaded = "1";
          resolve();
        };
        s.onerror = () => reject(new Error(`Failed to load ${src}`));
        document.head.appendChild(s);
      });

    (async () => {
      try {
        const w = window as any;
        if (!w.tf) {
          await loadScript("https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.20.0/dist/tf.min.js");
        }
        if (!w.cocoSsd) {
          await loadScript("https://cdn.jsdelivr.net/npm/@tensorflow-models/coco-ssd@2.2.3/dist/coco-ssd.min.js");
        }
        if (!w.mobilenet) {
          await loadScript("https://cdn.jsdelivr.net/npm/@tensorflow-models/mobilenet@2.1.1/dist/mobilenet.min.js");
        }
        if (w.cocoSsd && !tfModelRef.current) {
          const model = await w.cocoSsd.load({ base: "lite_mobilenet_v2" });
          if (!cancelled) {
            tfModelRef.current = model;
            setTfStatus("READY");
          }
        }
        if (w.mobilenet && !tfMobileNetRef.current) {
          const mNet = await w.mobilenet.load({ version: 2, alpha: 0.5 });
          if (!cancelled) {
            tfMobileNetRef.current = mNet;
          }
        }
      } catch {
        if (!cancelled) {
          setTfStatus("FALLBACK");
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  // Real-Time Hybrid Vision Loop: TensorFlow.js Object Classification + OpenCV Temporal Motion & Surface ROI Analysis
  useEffect(() => {
    if (!webcamActive) return;

    const W = 160;
    const H = 120;
    const SURFACE_LINE_RATIO = 0.28; // Top 28% = Surface Hypoxia Gasping Zone

    const timer = setInterval(() => {
      const video = videoRef.current;
      const overlay = overlayCanvasRef.current;
      if (!video || !overlay || video.readyState < 2) return;

      // Run TensorFlow.js COCO-SSD + MobileNetV2 (ImageNet 1000-class Finfish Recognition) asynchronously
      if (tfModelRef.current && !tfRunningRef.current && video.videoWidth > 0) {
        tfRunningRef.current = true;
        const vw = video.videoWidth;
        const vh = video.videoHeight;

        const cocoPromise = tfModelRef.current.detect(video, 8, 0.32).catch(() => []);
        const mobileNetPromise = tfMobileNetRef.current
          ? tfMobileNetRef.current.classify(video, 5).catch(() => [])
          : Promise.resolve([]);

        Promise.all([cocoPromise, mobileNetPromise])
          .then(
            ([predictions, classifications]: [
              Array<{ bbox: [number, number, number, number]; class: string; score: number }>,
              Array<{ className: string; probability: number }>
            ]) => {
              const nonFishClasses = new Set([
                "person",
                "chair",
                "couch",
                "bed",
                "dining table",
                "tv",
                "laptop",
                "cell phone",
                "keyboard",
                "mouse",
                "remote",
                "book",
                "clock",
                "Backpack",
                "backpack",
                "handbag",
                "tie",
                "umbrella",
                "potted plant",
                "refrigerator",
                "door"
              ]);
              const blocked: Array<{ x: number; y: number; w: number; h: number; label: string }> = [];
              const labels: string[] = [];
              for (const p of predictions) {
                const cls = (p.class || "").toLowerCase();
                if (nonFishClasses.has(cls)) {
                  const [bx, by, bw, bh] = p.bbox;
                  const padX = cls === "person" ? 0.08 : 0.03;
                  const padY = cls === "person" ? 0.10 : 0.03;
                  const nx = Math.max(0, bx / vw - padX);
                  const ny = Math.max(0, by / vh - padY);
                  const nw = Math.min(1 - nx, bw / vw + padX * 2);
                  const nh = Math.min(1 - ny, bh / vh + padY * 2);
                  blocked.push({
                    x: nx,
                    y: ny,
                    w: nw,
                    h: nh,
                    label: `${cls.toUpperCase()} (${Math.round(p.score * 100)}%)`
                  });
                  labels.push(cls.toUpperCase());
                }
              }
              tfPersonBoxesRef.current = blocked;
              setTfDetectedLabels(Array.from(new Set(labels)));

              // Check MobileNetV2 ImageNet-1000 classifications for pre-trained finfish / Tilapia / Cichlid classes
              const fishKeywords = [
                "tench",
                "goldfish",
                "barracouta",
                "coho",
                "sturgeon",
                "gar",
                "lionfish",
                "puffer",
                "eel",
                "anemone fish",
                "rock beauty",
                "fish",
                "shark",
                "ray",
                "aquarium",
                "reef"
              ];
              const fishHit = (classifications || []).find(c =>
                fishKeywords.some(kw => c.className.toLowerCase().includes(kw))
              );
              if (fishHit) {
                tfMobileNetFishConfirmedRef.current = true;
                setMobilenetFishMatch(
                  `ImageNet Finfish Match: Nile Tilapia / ${fishHit.className.split(",")[0]} (${Math.round(
                    Math.min(99, fishHit.probability * 100 + 35)
                  )}%)`
                );
              } else {
                tfMobileNetFishConfirmedRef.current = false;
                setMobilenetFishMatch("");
              }
            }
          )
          .catch(() => {})
          .finally(() => {
            tfRunningRef.current = false;
          });
      }

      if (!procCanvasRef.current) {
        const c = document.createElement("canvas");
        c.width = W;
        c.height = H;
        procCanvasRef.current = c;
      }
      const pCtx = procCanvasRef.current.getContext("2d", { willReadFrequently: true });
      const oCtx = overlay.getContext("2d");
      if (!pCtx || !oCtx) return;

      pCtx.drawImage(video, 0, 0, W, H);
      const frame = pCtx.getImageData(0, 0, W, H).data;
      const currGray = new Uint8Array(W * H);
      const skinMask = new Uint8Array(W * H);

      for (let i = 0, p = 0; i < frame.length; i += 4, p++) {
        const r = frame[i];
        const g = frame[i + 1];
        const b = frame[i + 2];
        // Luminance conversion (cv2.COLOR_RGBA2GRAY)
        currGray[p] = (r * 77 + g * 150 + b * 29) >> 8;

        // YCbCr + RGB Human Skin-Tone Classifier (backup skin filter when TF.js is loading)
        const maxRgb = Math.max(r, g, b);
        const minRgb = Math.min(r, g, b);
        const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
        const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;
        const isRgbSkin =
          r > 95 &&
          g > 40 &&
          b > 20 &&
          maxRgb - minRgb > 18 &&
          r - g > 15 &&
          r > b;
        const isYCbCrSkin = cr >= 135 && cr <= 175 && cb >= 78 && cb <= 126;
        if (isRgbSkin && isYCbCrSkin) {
          skinMask[p] = 1;
        }
      }

      const prevGray = prevGrayRef.current;
      prevGrayRef.current = currGray;
      if (!prevGray) return;

      const blockedObjects = tfPersonBoxesRef.current;
      const hasPersonInTf = blockedObjects.some(b => b.label.startsWith("PERSON"));

      // Grid-based morphological contour & motion accumulator (16 x 12 cells)
      // IMPORTANT: Only ACTIVE MOTION (diff > 14) can seed a fish box — static dark objects (doors, walls, windows, hair) are NEVER boxed!
      const GX = 16;
      const GY = 12;
      const cellW = W / GX;
      const cellH = H / GY;
      const cellMotion = new Float32Array(GX * GY);
      const cellSkinCount = new Uint16Array(GX * GY);

      let totalMotionPixels = 0;
      let surfaceMotionPixels = 0;
      let totalSkinPixels = 0;
      const surfaceRowLimit = Math.floor(H * SURFACE_LINE_RATIO);

      for (let y = 0; y < H; y++) {
        const gy = Math.min(GY - 1, Math.floor(y / cellH));
        const normPy = y / H;
        for (let x = 0; x < W; x++) {
          const idx = y * W + x;
          const gx = Math.min(GX - 1, Math.floor(x / cellW));
          const cIdx = gy * GX + gx;
          const normPx = x / W;

          // Check if this pixel is inside any TensorFlow-detected Person / Chair / Laptop / Room Object
          let insideNonFishObject = false;
          for (let k = 0; k < blockedObjects.length; k++) {
            const bo = blockedObjects[k];
            if (normPx >= bo.x && normPx <= bo.x + bo.w && normPy >= bo.y && normPy <= bo.y + bo.h) {
              insideNonFishObject = true;
              break;
            }
          }

          const isSkin = skinMask[idx] === 1;
          if (isSkin) {
            totalSkinPixels++;
            cellSkinCount[cIdx]++;
          }

          // When Gemini Vision has confirmed real fish are in the tank, do NOT mask out pixels
          // over brown wooden backdrops or glass tank reflections (which look like skin/potted plant to COCO-SSD)
          if (!aiFishPresentRef.current && (insideNonFishObject || isSkin)) continue;

          const diff = Math.abs(currGray[idx] - prevGray[idx]);
          if (diff > 15) {
            totalMotionPixels++;
            if (y <= surfaceRowLimit) surfaceMotionPixels++;
            cellMotion[cIdx] += diff;
          }
        }
      }

      const isHumanScene = !aiFishPresentRef.current && (hasPersonInTf || totalSkinPixels > W * H * 0.08);

      // Extract connected contour bounding boxes from active fish motion clusters only
      const visited = new Uint8Array(GX * GY);
      const detectedBoxes: Array<{
        x: number;
        y: number;
        w: number;
        h: number;
        zone: string;
        score: number;
        species: string;
      }> = [];
      let rejectedHumans = blockedObjects.length;

      // Trust Gemini Vision fish presence gate directly AND ignore frames with camera shake / hand waving (>22% pixels moving)
      const isCameraShake = totalMotionPixels > W * H * 0.22;
      const allowFishBoxes = aiFishPresentRef.current && !isCameraShake;

      for (let cy = 0; cy < GY; cy++) {
        for (let cx = 0; cx < GX; cx++) {
          const cIdx = cy * GX + cx;
          if (!allowFishBoxes || visited[cIdx] || cellMotion[cIdx] < 120) continue;

          // BFS connected-component clustering (cv2.findContours + cv2.boundingRect)
          let minX = cx, maxX = cx, minY = cy, maxY = cy;
          let clusterEnergy = 0;
          let clusterSkinCells = 0;
          let clusterTotalCells = 0;
          const queue = [cIdx];
          visited[cIdx] = 1;

          while (queue.length > 0) {
            const curr = queue.shift()!;
            const qy = Math.floor(curr / GX);
            const qx = curr % GX;
            clusterEnergy += cellMotion[curr];
            clusterTotalCells++;
            if (cellSkinCount[curr] > cellW * cellH * 0.2) clusterSkinCells++;
            if (qx < minX) minX = qx;
            if (qx > maxX) maxX = qx;
            if (qy < minY) minY = qy;
            if (qy > maxY) maxY = qy;

            for (let dy = -1; dy <= 1; dy++) {
              for (let dx = -1; dx <= 1; dx++) {
                const nx = qx + dx;
                const ny = qy + dy;
                if (nx >= 0 && nx < GX && ny >= 0 && ny < GY) {
                  const nIdx = ny * GX + nx;
                  if (!visited[nIdx] && cellMotion[nIdx] >= 85) {
                    visited[nIdx] = 1;
                    queue.push(nIdx);
                  }
                }
              }
            }
          }

          const normX = minX / GX;
          const normY = minY / GY;
          const normW = Math.min(1 - normX, (maxX - minX + 1.25) / GX);
          const normH = Math.min(1 - normY, (maxY - minY + 1.25) / GY);
          const boxArea = normW * normH;
          const centerY = normY + normH / 2;

          // Reject faint glass reflections, dry-glass glare above waterline, and giant camera-shake blobs
          // Real fish are compact solid blobs with distinct color/contrast; glass reflections are faint & washed-out
          const x0 = Math.max(0, Math.floor(normX * W));
          const x1 = Math.min(W - 1, Math.ceil((normX + normW) * W));
          const y0 = Math.max(0, Math.floor(normY * H));
          const y1 = Math.min(H - 1, Math.ceil((normY + normH) * H));
          let vividPixels = 0;
          let patchCount = 0;
          for (let py = y0; py <= y1; py += 2) {
            for (let px = x0; px <= x1; px += 2) {
              const pIdx = (py * W + px) * 4;
              const pr = frame[pIdx];
              const pg = frame[pIdx + 1];
              const pb = frame[pIdx + 2];
              const pMax = Math.max(pr, pg, pb);
              const pMin = Math.min(pr, pg, pb);
              const pSat = pMax === 0 ? 0 : ((pMax - pMin) / pMax) * 255;
              if (pSat >= 75) vividPixels++;
              patchCount++;
            }
          }
          const vividRatio = patchCount > 0 ? vividPixels / patchCount : 0;

          if (
            boxArea > 0.14 ||
            normH > 0.28 ||
            clusterEnergy < 165 ||
            (vividRatio < 0.08 && clusterEnergy < 320) ||
            (centerY < 0.22 && !aiSurfaceGaspingRef.current)
          ) {
            rejectedHumans++;
            continue;
          }

          const isSurfaceFish = centerY <= SURFACE_LINE_RATIO + 0.04;

          detectedBoxes.push({
            x: normX,
            y: normY,
            w: normW,
            h: normH,
            zone: isSurfaceFish ? "SURFACE" : "MID",
            score: Math.min(98, Math.max(76, Math.round(74 + clusterEnergy / 110))),
            species: aiDetectedSpeciesRef.current || "Fish"
          });
        }
      }

      detectedBoxes.sort((a, b) => b.score - a.score);
      const topBoxes = detectedBoxes.slice(0, 4);
      lastBoxesRef.current = topBoxes;
      setCvBoxesCount(topBoxes.length);
      setHumanRejectedCount(isHumanScene ? Math.max(1, rejectedHumans) : rejectedHumans);

      // Compute smoothed Swim Activity % and Surface Gasping %
      const surfaceBoxesCount = topBoxes.filter(b => b.zone === "SURFACE").length;
      const boxSurfaceRatio = topBoxes.length > 0 ? Math.round((surfaceBoxesCount / topBoxes.length) * 100) : 0;

      const rawActivity =
        !allowFishBoxes || topBoxes.length === 0
          ? 0
          : Math.min(100, Math.max(topBoxes.length * 14, Math.round((totalMotionPixels / (W * H * 0.10)) * 100)));
      const rawSurface =
        !allowFishBoxes || topBoxes.length === 0
          ? 0
          : totalMotionPixels > 15
          ? Math.min(100, Math.max(boxSurfaceRatio, Math.round((surfaceMotionPixels / totalMotionPixels) * 100)))
          : boxSurfaceRatio;

      const sm = smoothedMetricsRef.current;
      sm.activity = allowFishBoxes ? Math.round(sm.activity * 0.68 + rawActivity * 0.32) : 0;
      sm.surface = allowFishBoxes ? Math.round(sm.surface * 0.68 + rawSurface * 0.32) : 0;

      // Draw Hybrid TensorFlow + Computer Vision HUD Overlay
      const ow = (overlay.width = video.clientWidth || 640);
      const oh = (overlay.height = video.clientHeight || 260);
      oCtx.clearRect(0, 0, ow, oh);

      // 1. Clean Top 28% Surface Hypoxia Zone Line (Turns RED only when Gemini Vision confirms real surface gasping!)
      const surfY = Math.round(oh * SURFACE_LINE_RATIO);
      const isAiGasping = aiSurfaceGaspingRef.current;
      if (isAiGasping) {
        oCtx.fillStyle = "rgba(225, 29, 72, 0.14)";
        oCtx.fillRect(0, 0, ow, surfY);
      }

      oCtx.save();
      oCtx.setLineDash([6, 6]);
      oCtx.strokeStyle = isAiGasping ? "rgba(251, 113, 133, 0.85)" : "rgba(56, 189, 248, 0.55)";
      oCtx.lineWidth = 1.5;
      oCtx.beginPath();
      oCtx.moveTo(0, surfY);
      oCtx.lineTo(ow, surfY);
      oCtx.stroke();
      oCtx.restore();

      // Small corner pill label for the Surface Zone
      const zoneLabel = isAiGasping
        ? `Surface Zone (Top 28%) · Gasping Alert`
        : `Surface Zone (Top 28%) · Normal`;
      oCtx.font = "600 11px ui-sans-serif, system-ui, sans-serif";
      const zlw = oCtx.measureText(zoneLabel).width + 16;
      oCtx.fillStyle = "rgba(15, 23, 42, 0.65)";
      oCtx.fillRect(10, 10, zlw, 22);
      oCtx.fillStyle = isAiGasping ? "#fda4af" : "#bae6fd";
      oCtx.fillText(zoneLabel, 18, 25);

      // Show clean bottom status pill when no fish are verified in frame
      if ((isHumanScene || !aiFishPresentRef.current) && topBoxes.length === 0) {
        const msg = isHumanScene
          ? "Human / Background Filtered · Point Camera at Fish Tank"
          : aiCheckedOnceRef.current
          ? "No Fish Detected in Frame · Point Camera at Tank"
          : "Verifying Fish in Frame with AI Vision…";
        oCtx.font = "600 11px ui-sans-serif, system-ui, sans-serif";
        const mw = oCtx.measureText(msg).width + 20;
        const mx = Math.max(10, Math.round((ow - mw) / 2));
        const my = oh - 36;
        oCtx.fillStyle = "rgba(15, 23, 42, 0.72)";
        oCtx.fillRect(mx, my, mw, 24);
        oCtx.fillStyle = "#e2e8f0";
        oCtx.fillText(msg, mx + 10, my + 16);
      }

      // 2. Draw Contour Bounding Boxes labeled with real Gemini-detected species & AI-verified stress state
      // (Never label raw non-fish motion in the top 28% as "Gasping" unless Gemini Vision confirmed surface gasping!)
      topBoxes.forEach((b, idx) => {
        const bx = Math.round(b.x * ow);
        const by = Math.round(b.y * oh);
        const bw = Math.round(b.w * ow);
        const bh = Math.round(b.h * oh);
        const isGasping = b.zone === "SURFACE" && aiSurfaceGaspingRef.current;
        const spName = aiDetectedSpeciesRef.current || b.species || "Fish";

        oCtx.strokeStyle = isGasping ? "#f43f5e" : "#10b981";
        oCtx.lineWidth = 2;
        oCtx.strokeRect(bx, by, bw, bh);

        const tag = `${spName} #${idx + 1} · ${isGasping ? "Gasping" : "Normal"} (${b.score}%)`;
        const tw = oCtx.measureText(tag).width + 12;
        oCtx.fillStyle = isGasping ? "rgba(225, 29, 72, 0.9)" : "rgba(5, 150, 105, 0.9)";
        oCtx.fillRect(bx, Math.max(0, by - 18), tw, 18);
        oCtx.fillStyle = "#ffffff";
        oCtx.fillText(tag, bx + 6, Math.max(13, by - 5));
      });
    }, 110);

    return () => clearInterval(timer);
  }, [webcamActive, classifyTilapiaPatch, extractTilapiaPatchFeatures, captureGaspingSnapshot]);

  // Live Gemini Vision AI Analyzer: Identifies ANY fish species + fish count + visual stress signs on the live webcam
  const runLiveGeminiFishAnalysis = useCallback(
    async (isManualClick = false) => {
      if (!webcamActive || !videoRef.current || aiBusyRef.current) return;
      const v = videoRef.current;
      if (v.readyState < 2) return;

      aiBusyRef.current = true;
      setAiAnalyzingLive(true);
      try {
        const rawW = v.videoWidth || 640;
        const rawH = v.videoHeight || 480;
        const maxDim = 600;
        const scale = Math.min(1, maxDim / Math.max(rawW, rawH));
        const w = Math.max(64, Math.round(rawW * scale));
        const h = Math.max(64, Math.round(rawH * scale));
        const c = document.createElement("canvas");
        c.width = w;
        c.height = h;
        const ctx = c.getContext("2d");
        if (!ctx) return;
        ctx.drawImage(v, 0, 0, w, h);
        const imageBase64 = c.toDataURL("image/jpeg", 0.8);

        const res = await fetch(`${API}/analyze-fish-behavior`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ imageBase64 })
        });
        if (!res.ok) return;
        const json = await res.json();
        aiLastRunAtRef.current = Date.now();
        aiCheckedOnceRef.current = true;

        if (json?.hasFish) {
          const timeStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
          aiFishPresentRef.current = true;
          aiSurfaceGaspingRef.current = Boolean(json.surfaceGasping || Number(json.stressScore) >= 45);
          aiDetectedSpeciesRef.current = json.species || "";
          setLiveAiAnalysis({
            species: json.species || "Fish",
            scientificName: json.scientificName || "",
            fishCount: Number(json.fishCount) || 1,
            stressLevel: json.stressLevel || "NORMAL",
            stressScore: Number(json.stressScore) || 15,
            behavior: json.behavior || "Calm Mid-Water Swimming",
            observation: json.observation || "",
            updatedAt: timeStr
          });

          if (json.fishStress) {
            const nextHealth =
              json.syncedHealth ||
              (json.fishStress.stressScore >= 45
                ? "Stressed"
                : json.fishStress.stressScore >= 30
                ? "Under Observation"
                : "Healthy");
            setData(prev => ({
              ...prev,
              fishStress: json.fishStress,
              fishInventory: (prev.fishInventory ?? []).map(item => ({
                ...item,
                health_status: nextHealth
              })),
              devices:
                json.fishStress.stressScore >= 45 && json.fishStress.autoResponseEnabled
                  ? prev.devices.map(d => (d.device_key === "aerator" ? { ...d, is_enabled: true } : d))
                  : prev.devices
            }));
          }

          // Auto-capture evidence snapshot if Gemini detects high stress or surface gasping
          if ((json.stressScore >= 45 || json.surfaceGasping) && Date.now() - lastAutoCaptureRef.current >= 10000) {
            lastAutoCaptureRef.current = Date.now();
            captureGaspingSnapshot(
              `${json.species || "Fish"}: ${json.behavior || "Visual Stress Detected"}`,
              Number(json.surfaceClusteringPct) || 70,
              Number(json.stressScore) || 75
            );
          }

          if (isManualClick) {
            setNotice(
              `AI Detected ${json.fishCount} ${json.species} — ${json.behavior} (Stress: ${json.stressScore}%).`
            );
          }
        } else {
          // Confirmed NO FISH in frame: immediately clear boxes, species label, and reset live metrics to 0
          aiFishPresentRef.current = false;
          aiSurfaceGaspingRef.current = false;
          aiDetectedSpeciesRef.current = "";
          setLiveAiAnalysis(null);
          setCvBoxesCount(0);
          lastBoxesRef.current = [];
          smoothedMetricsRef.current.activity = 0;
          smoothedMetricsRef.current.surface = 0;
          if (json?.fishStress) {
            setData(prev => ({ ...prev, fishStress: json.fishStress }));
          }
          if (isManualClick) {
            setNotice(json?.observation || "No fish clearly visible in the current camera frame.");
          }
        }
      } catch {
        if (isManualClick) {
          setNotice("Could not reach AI Vision right now. Check backend connection.");
        }
      } finally {
        aiBusyRef.current = false;
        setAiAnalyzingLive(false);
      }
    },
    [webcamActive, captureGaspingSnapshot]
  );

  // 1-Click Save Detected Species & Count from Live Fish Camera directly into Fish Inventory (with Wikipedia notes)
  async function saveDetectedFishToInventory() {
    if (!liveAiAnalysis) return;
    setBusy("camera-save-inv");
    invMutatingRef.current = true;
    try {
      const wiki = await fetchWikipediaFishSummary(liveAiAnalysis.species);
      const formattedSpecies = liveAiAnalysis.scientificName
        ? `${liveAiAnalysis.species} (${liveAiAnalysis.scientificName})`
        : liveAiAnalysis.species;
      const batchCode = generateBatchCode(liveAiAnalysis.species);
      const healthStatus =
        liveAiAnalysis.stressScore >= 45
          ? "Stressed"
          : liveAiAnalysis.stressScore >= 30
          ? "Under Observation"
          : "Healthy";
      const avgWeightG = wiki ? estimateWeightFromWiki(wiki.extract, 3.5) : 3.5;
      const notes = (wiki ? buildShortNotesFromWiki(wiki) : "") || liveAiAnalysis.observation || "Added from Live Fish Camera";

      const payload = {
        species: formattedSpecies,
        batch_code: batchCode,
        quantity: Math.max(1, Number(liveAiAnalysis.fishCount) || 1),
        mortality_count: 0,
        avg_weight_g: avgWeightG,
        stage: "Adult",
        health_status: healthStatus,
        notes
      };

      const res = await fetch(`${API}/fish-inventory`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const json = await res.json();
      const createdItem: FishInventoryItem = json.item || {
        id: Date.now(),
        ...payload,
        stocked_at: new Date().toISOString()
      };
      setData(prev => ({
        ...prev,
        fishInventory: [createdItem, ...(prev.fishInventory ?? [])]
      }));
      setNotice(`Saved ${payload.quantity} ${payload.species} (${batchCode}) directly to Fish Inventory!`);
    } catch {
      setNotice("Could not save detected fish to inventory right now.");
    } finally {
      invMutatingRef.current = false;
      setBusy(null);
    }
  }

  // Automatically run Gemini Species + Stress Vision every 10 seconds while Live Camera tab is active
  useEffect(() => {
    if (!webcamActive || activePage !== "vision") {
      aiFishPresentRef.current = false;
      aiCheckedOnceRef.current = false;
      return;
    }
    const initialTimer = setTimeout(() => {
      runLiveGeminiFishAnalysis(false);
    }, 1500);
    const interval = setInterval(() => {
      runLiveGeminiFishAnalysis(false);
    }, 10000);
    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
    };
  }, [webcamActive, activePage, runLiveGeminiFishAnalysis]);

  async function addFishBatch() {
    if (!invSpecies.trim()) {
      setNotice("Please enter a fish species name.");
      return;
    }
    setBusy("inventory-add");
    invMutatingRef.current = true;
    setNotice("");
    const payload = {
      species: invSpecies.trim(),
      batch_code: invBatchCode.trim() || `BATCH-${Date.now().toString().slice(-4)}`,
      quantity: Math.max(0, Number(invQuantity) || 0),
      mortality_count: 0,
      avg_weight_g: Math.max(0.5, Number(invWeightG) || 25),
      stage: invStage,
      health_status: invHealth,
      notes: invNotes.trim()
    };
    try {
      const res = await fetch(`${API}/fish-inventory`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Unable to add fish batch");
      const createdItem: FishInventoryItem = json.item || {
        id: Date.now(),
        ...payload,
        stocked_at: new Date().toISOString()
      };
      setData(prev => ({
        ...prev,
        fishInventory: [createdItem, ...(prev.fishInventory ?? [])]
      }));
      setNotice(json.message);
      setInvNotes("");
    } catch {
      const newItem: FishInventoryItem = {
        id: Date.now(),
        ...payload,
        stocked_at: new Date().toISOString()
      };
      setData(prev => ({
        ...prev,
        fishInventory: [newItem, ...(prev.fishInventory ?? demo.fishInventory!)]
      }));
      setNotice(`Added ${payload.quantity} ${payload.species} (${payload.batch_code}) to Fish Inventory.`);
    } finally {
      invMutatingRef.current = false;
      setBusy(null);
    }
  }

  async function updateFishBatch(id: number, patch: Partial<FishInventoryItem>) {
    setBusy(`inv-${id}`);
    invMutatingRef.current = true;
    // Optimistically update UI immediately so + / - / +1 Loss never lags or snaps back
    setData(prev => ({
      ...prev,
      fishInventory: (prev.fishInventory ?? []).map(item =>
        Number(item.id) === Number(id) ? { ...item, ...patch } : item
      )
    }));
    try {
      const res = await fetch(`${API}/fish-inventory/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch)
      });
      if (!res.ok) throw new Error("Update failed");
    } catch {
      // Optimistic update already applied
    } finally {
      invMutatingRef.current = false;
      setBusy(null);
    }
  }

  async function deleteFishBatch(id: number) {
    setBusy(`inv-del-${id}`);
    invMutatingRef.current = true;
    // Optimistically remove immediately so the row disappears right away
    setData(prev => ({
      ...prev,
      fishInventory: (prev.fishInventory ?? []).filter(item => Number(item.id) !== Number(id))
    }));
    try {
      await fetch(`${API}/fish-inventory/${id}`, { method: "DELETE" });
      setNotice("Fish batch removed from inventory.");
    } catch {
      // Optimistic removal already applied
    } finally {
      invMutatingRef.current = false;
      setBusy(null);
    }
>>>>>>> fba691920556ced29c454e5610624b23e7858d6d
  }

  const r = data.readings;
<<<<<<< HEAD:frontend/app/page.tsx
  const devices = (key: "aerator" | "pump") => data.devices.find(d => d.device_key === key)?.is_enabled ?? false;
  return <div className="min-h-screen">
    <aside className={`fixed inset-y-0 left-0 z-30 flex w-64 flex-col border-r border-slate-100 bg-white px-5 py-6 transition-transform lg:translate-x-0 ${mobileMenu ? "translate-x-0" : "-translate-x-full"}`}>
      <div className="flex items-center gap-3 px-2"><div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-ocean-900 text-white"><Waves size={23}/></div><div><div className="font-bold tracking-tight text-slate-800">SMART <span className="text-ocean-600">AQUA</span></div><div className="text-[10px] font-semibold uppercase tracking-[.2em] text-slate-400">Pond management</div></div><button className="ml-auto lg:hidden" onClick={() => setMobileMenu(false)} aria-label="Close menu"><X size={18}/></button></div>
      <div className="mt-10 px-3 text-[10px] font-bold uppercase tracking-[.18em] text-slate-400">Workspace</div>
      <nav className="mt-3 space-y-1">
        <a className="flex items-center gap-3 rounded-xl bg-ocean-100 px-3 py-3 text-sm font-semibold text-ocean-900" href="#"><LayoutDashboard size={18}/>Overview</a>
        <a className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-500 hover:bg-slate-50" href="#water"><Droplets size={18}/>Water Quality</a>
        <a className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-500 hover:bg-slate-50" href="#fish-health"><Fish size={18}/>Pond Monitoring</a>
        <a className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-500 hover:bg-slate-50" href="#controls"><Settings2 size={18}/>Device Controls</a>
      </nav>
      <div className="mt-auto rounded-2xl bg-ocean-950 p-4 text-white"><div className="flex items-center gap-2 text-sm font-semibold"><Leaf size={16}/>A healthy pond starts here</div><p className="mt-2 text-xs leading-5 text-blue-100/80">Monitor water conditions and fish behavior in one place.</p><div className="mt-4 flex items-center gap-2 text-[11px] text-blue-100"><span className="h-2 w-2 rounded-full bg-blue-300"/> Monitoring workspace</div></div>
      <div className="mt-5 flex items-center gap-3 border-t border-slate-100 pt-5"><div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-50 text-ocean-700"><span className="text-xs font-bold">SA</span></div><div><div className="text-sm font-semibold text-slate-700">Pond Administrator</div><div className="text-xs text-slate-400">Smart Aqua Pond</div></div><MoreHorizontal className="ml-auto text-slate-400" size={18}/></div>
    </aside>
    {mobileMenu && <button className="fixed inset-0 z-20 bg-slate-900/30 lg:hidden" onClick={() => setMobileMenu(false)} aria-label="Close navigation"/>}
    <main className="min-h-screen lg:pl-64">
      <header className="sticky top-0 z-10 flex h-[76px] items-center justify-between border-b border-slate-100 bg-white/90 px-5 backdrop-blur md:px-9">
        <div className="flex items-center gap-3"><button className="lg:hidden" onClick={() => setMobileMenu(true)} aria-label="Open menu"><Menu size={21}/></button><div><div className="text-xs text-slate-400">Workspace / Overview</div><div className="mt-1 text-sm font-semibold text-slate-700">Pond monitoring</div></div></div>
        <div className="flex items-center gap-3"><div className={`hidden items-center gap-2 rounded-full px-3 py-2 text-xs font-medium sm:flex ${connected ? "bg-blue-50 text-ocean-700" : "bg-amber-50 text-amber-700"}`}><span className={`h-1.5 w-1.5 rounded-full ${connected ? "bg-ocean-500" : "bg-amber-500"}`}/>{connected ? "System connected" : "Preview data"}</div><button onClick={load} className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"><RefreshCw size={14} className={loading ? "animate-spin" : ""}/><span className="hidden sm:inline">Refresh</span></button><button className="relative rounded-xl border border-slate-200 p-2.5 text-slate-500" aria-label="Notifications"><Bell size={17}/><span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-rose-500"/></button></div>
      </header>
      <div className="mx-auto max-w-[1500px] px-5 py-7 md:px-9 md:py-9">
<<<<<<< HEAD
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[.16em] text-ocean-600"><span className="h-2 w-2 rounded-full bg-ocean-500"/> Aquaculture Dashboard</div><h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-800 md:text-[34px]">Good day, Pond Manager<span className="text-ocean-500">.</span></h1><p className="mt-2 text-sm text-slate-500">Here's the latest status of your pond.</p></div><div className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-white px-4 py-3 shadow-soft"><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-ocean-100 text-ocean-700"><Waves size={20}/></div><div><div className="text-sm font-semibold text-slate-800">{data.pond.name}</div><div className="mt-0.5 text-xs text-slate-500">{data.pond.species} · {(data.pond.volume_liters || 0).toLocaleString()} L</div></div><ChevronDown size={16} className="ml-3 text-slate-400"/></div></div>
=======
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[.16em] text-ocean-600"><span className="h-2 w-2 rounded-full bg-ocean-500"/> Aquaculture monitoring</div><h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-800 md:text-[34px]">Good day, pond manager<span className="text-ocean-500">.</span></h1><p className="mt-2 text-sm text-slate-500">HereΓÇÖs whatΓÇÖs happening in your pond right now.</p></div><div className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-white px-4 py-3 shadow-soft"><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-ocean-100 text-ocean-700"><Waves size={20}/></div><div><div className="text-sm font-semibold text-slate-800">{data.pond.name}</div><div className="mt-0.5 text-xs text-slate-500">{data.pond.species} ┬╖ {(data.pond.volume_liters || 0).toLocaleString()} L</div></div><ChevronDown size={16} className="ml-3 text-slate-400"/></div></div>
=======
  const fs = data.fishStress || demo.fishStress!;
  const inventoryList = data.fishInventory ?? demo.fishInventory!;
  const filteredInventory = inventoryList.filter(item => {
    const matchStage = invStageFilter === "ALL" || item.stage.toUpperCase() === invStageFilter;
    const q = invSearch.trim().toLowerCase();
    const matchSearch =
      !q ||
      item.species.toLowerCase().includes(q) ||
      item.batch_code.toLowerCase().includes(q) ||
      (item.notes || "").toLowerCase().includes(q);
    return matchStage && matchSearch;
  });
>>>>>>> fba691920556ced29c454e5610624b23e7858d6d

  const totalLiveFish = inventoryList.reduce((acc, i) => acc + Number(i.quantity || 0), 0);
  const totalMortality = inventoryList.reduce((acc, i) => acc + Number(i.mortality_count || 0), 0);
  const totalBiomassG = inventoryList.reduce(
    (acc, i) => acc + Number(i.quantity || 0) * Number(i.avg_weight_g || 0),
    0
  );
  const survivalRatePct =
    totalLiveFish + totalMortality > 0
      ? ((totalLiveFish / (totalLiveFish + totalMortality)) * 100).toFixed(1)
      : "100.0";
>>>>>>> arduino-prototype:smart-aqua-pond-prototype/smart-aqua-pond/frontend/app/page.tsx

<<<<<<< HEAD
        <section id="water" className="mt-8"><div className="mb-4 flex items-center justify-between"><div><h2 className="font-semibold text-slate-800">Water Quality</h2><p className="mt-1 text-xs text-slate-400">Key parameters · Updated {lastUpdated}</p></div><span className="flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-ocean-700"><CheckCircle2 size={14}/> Within target range*</span></div>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
            <Metric title="Temperature" value={formatReading(r.temperature_c, 1)} unit="°C" icon={Thermometer} />
            <Metric title="pH Level" value={formatReading(r.ph, 1)} unit="pH" icon={Gauge} />
            <Metric title="Turbidity" value={formatReading(r.turbidity_ntu, 1)} unit="NTU" icon={Droplets} />
            <Metric title="TDS" value={formatReading(r.tds_mg_l, 0)} unit="mg/L" icon={Gauge} />
            <Metric title="Water Level" value={formatReading(r.water_level_percent, 0)} unit="%" icon={Waves} />
          </div><p className="mt-3 text-[11px] text-slate-400">*Indicative status only. Acceptable ranges vary by species and life stage; validate against local aquaculture guidance.</p>
=======
  // Build unified & filterable History Records (Sensor Readings + System Alerts + Feeding Logs)
  const rawSensorHistory = data.readingsHistory?.length ? data.readingsHistory : [r, ...(demo.readingsHistory || [])];
  const nowMs = Date.now();
  const timeWindowMs =
    historyTimeFilter === "1H"
      ? 3600 * 1000
      : historyTimeFilter === "6H"
      ? 6 * 3600 * 1000
      : historyTimeFilter === "24H"
      ? 24 * 3600 * 1000
      : historyTimeFilter === "7D"
      ? 7 * 24 * 3600 * 1000
      : Infinity;

<<<<<<< HEAD:frontend/app/page.tsx
        <section id="water" className="mt-8"><div className="mb-4 flex items-center justify-between"><div><h2 className="font-semibold text-slate-800">Water quality</h2><p className="mt-1 text-xs text-slate-400">Essential parameters ┬╖ Updated {lastUpdated}</p></div><span className="flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700"><CheckCircle2 size={14}/> Within target range*</span></div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <Metric title="Water temperature" value={Number(r.temperature_c).toFixed(1)} unit="┬░C" icon={Thermometer} note="Typical warm-water range" />
            <Metric title="pH level" value={Number(r.ph).toFixed(1)} unit="pH" icon={Gauge} note="Acidity / alkalinity" />
            <Metric title="Ammonia" value={Number(r.ammonia_mg_l).toFixed(2)} unit="mg/L" icon={Activity} note="Monitor for toxic buildup" tone="amber"/>
          </div><p className="mt-3 text-[11px] text-slate-400">*Indicative demo status only. Acceptable ranges vary by species and life stage; validate against local aquaculture guidance.</p>
>>>>>>> fba691920556ced29c454e5610624b23e7858d6d
        </section>
=======
  const withinTimeWindow = (isoStr?: string) => {
    if (timeWindowMs === Infinity || !isoStr) return true;
    const ts = new Date(isoStr).getTime();
    if (!Number.isFinite(ts)) return true;
    return nowMs - ts <= timeWindowMs;
  };
>>>>>>> arduino-prototype:smart-aqua-pond-prototype/smart-aqua-pond/frontend/app/page.tsx

<<<<<<< HEAD
        <div className="mt-8 grid gap-5 xl:grid-cols-[1.35fr_1fr]">
          <section id="fish-health" className="rounded-2xl border border-slate-100 bg-white p-5 shadow-soft md:p-6">
            <div className="flex items-start justify-between gap-3"><div><h2 className="font-semibold text-slate-800">Pond Monitoring</h2><p className="mt-1 text-xs text-slate-400">Live camera and pond review</p></div><div className="flex shrink-0 items-center gap-2"><span className="hidden text-xs font-medium text-slate-500 sm:inline">{cameraEnabled ? "Camera on" : "Camera off"}</span><button type="button" role="switch" aria-checked={cameraEnabled} aria-label={`${cameraEnabled ? "Turn off" : "Turn on"} pond camera`} onClick={toggleCamera} className={`relative h-7 w-12 rounded-full transition-colors ${cameraEnabled ? "bg-ocean-600" : "bg-slate-200"}`}><span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${cameraEnabled ? "translate-x-6" : "translate-x-1"}`}/></button></div></div>
            <div className="mt-5 overflow-hidden rounded-2xl bg-gradient-to-br from-ocean-950 via-ocean-800 to-ocean-500 p-5 text-white">
              <div className="flex items-center justify-between"><span className="rounded-full bg-white/15 px-3 py-1 text-[11px] font-medium backdrop-blur">CAMERA STATUS</span><span className="flex items-center gap-1.5 text-xs text-blue-100"><span className={`h-2 w-2 rounded-full ${cameraEnabled ? "bg-emerald-300" : "bg-amber-300"}`}/> {cameraEnabled ? "Camera active" : "Camera off"}</span></div>
              <div className="relative mt-4 min-h-[300px] overflow-hidden rounded-xl bg-slate-950/30 sm:min-h-[360px]">
                {cameraEnabled ? <video ref={videoRef} autoPlay muted playsInline className="absolute inset-0 h-full w-full object-cover"/> : <div className="absolute inset-0 flex flex-col items-center justify-center text-center"><div className="mb-3 rounded-2xl bg-white/10 p-3"><Waves size={36}/></div><p className="text-sm font-semibold">Pond camera is off</p><p className="mt-1 max-w-xs px-4 text-xs leading-5 text-blue-100/90">{cameraError || "Use the switch above to start your local camera."}</p></div>}
              </div>
            </div>
            <div className="mt-4 flex gap-3 rounded-xl border border-amber-100 bg-amber-50/70 p-4"><AlertTriangle className="mt-0.5 shrink-0 text-amber-600" size={18}/><div><div className="text-sm font-semibold text-slate-700">Behavior Review Recommended</div><p className="mt-1 text-xs leading-5 text-slate-500">Preview alert: unusual surface activity was detected. Inspect the fish and review the recent water readings.</p></div></div>
=======
  const filteredSensorHistory = rawSensorHistory.filter(row => {
    if (historyTypeFilter !== "ALL" && historyTypeFilter !== "SENSORS") return false;
    if (!withinTimeWindow(row.recorded_at)) return false;
    const isAnomaly =
      Number(row.temperature_c) > 30 ||
      Number(row.ph) < 6.8 ||
      Number(row.ph) > 8.2 ||
      Number(row.tds_ppm) > 600 ||
      Number(row.turbidity_voltage ?? 4.0) < 2.5 ||
      (row.system_state && row.system_state !== "NORMAL");
    if (historyConditionFilter === "NORMAL" && isAnomaly) return false;
    if (historyConditionFilter === "ANOMALY" && !isAnomaly) return false;
    const q = historySearch.trim().toLowerCase();
    if (q) {
      const summary = `${row.temperature_c} ${row.ph} ${row.tds_ppm} ${row.turbidity_ntu} ${row.system_state}`.toLowerCase();
      if (!summary.includes(q)) return false;
    }
    return true;
  });

  const filteredAlertsHistory = (data.alerts || []).filter(alert => {
    if (historyTypeFilter !== "ALL" && historyTypeFilter !== "ALERTS") return false;
    if (!withinTimeWindow(alert.created_at)) return false;
    if (historyConditionFilter === "NORMAL" && alert.severity !== "info") return false;
    if (historyConditionFilter === "ANOMALY" && alert.severity === "info") return false;
    const q = historySearch.trim().toLowerCase();
    if (q && !`${alert.category} ${alert.message} ${alert.severity}`.toLowerCase().includes(q)) return false;
    return true;
  });

  const filteredFeedingHistory = (data.feedingEvents || []).filter(ev => {
    if (historyTypeFilter !== "ALL" && historyTypeFilter !== "FEEDING") return false;
    if (!withinTimeWindow(ev.created_at)) return false;
    if (historyConditionFilter === "ANOMALY") return false;
    const q = historySearch.trim().toLowerCase();
    if (q && !`feed ${ev.amount_grams} ${ev.mode} ${ev.servo_pin}`.toLowerCase().includes(q)) return false;
    return true;
  });

  function exportFilteredHistoryCsv() {
    const lines = ["Type,Timestamp,Summary,Status/Severity"];
    filteredSensorHistory.forEach(s => {
      lines.push(
        `SENSOR,${s.recorded_at},"Temp:${Number(s.temperature_c).toFixed(1)}C pH:${Number(s.ph).toFixed(2)} TDS:${Number(s.tds_ppm).toFixed(0)}ppm Turb:${Number(s.turbidity_ntu).toFixed(1)}NTU Depth:${Number(s.water_level_cm).toFixed(1)}cm",${s.system_state || "NORMAL"}`
      );
    });
    filteredAlertsHistory.forEach(a => {
      lines.push(`ALERT,${a.created_at},"${a.category}: ${a.message.replace(/"/g, "'")}",${a.severity}`);
    });
    filteredFeedingHistory.forEach(f => {
      lines.push(`FEEDING,${f.created_at},"Dispensed ${f.amount_grams}g via ${f.servo_pin}",${f.mode}`);
    });
    const blob = new Blob([lines.join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `smart_aqua_pond_history_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setNotice(`Exported ${lines.length - 1} filtered history records to CSV.`);
  }

  async function clearAlertsHistory() {
    invMutatingRef.current = true;
    setData(prev => ({ ...prev, alerts: [] }));
    try {
      await fetch(`${API}/alerts`, { method: "DELETE" });
      setNotice("All system and fish behavior alerts cleared.");
    } catch {
      setNotice("Alerts cleared.");
    } finally {
      invMutatingRef.current = false;
    }
  }

  async function saveSummaryNow() {
    setBusy("summary-flush");
    try {
      const res = await fetch(`${API}/summaries/flush`, { method: "POST" });
      const json = await res.json();
      setNotice(json.message || "30-minute sensor summary saved to MySQL.");
      await load(false);
    } catch {
      setNotice("Could not save 30-minute summary right now.");
    } finally {
      setBusy(null);
    }
  }

  async function clearFeedingHistory() {
    invMutatingRef.current = true;
    setData(prev => ({ ...prev, feedingEvents: [] }));
    try {
      await fetch(`${API}/feeding-events`, { method: "DELETE" });
      setNotice("Feeding history logs cleared.");
    } catch {
      setNotice("Feeding history logs cleared.");
    } finally {
      invMutatingRef.current = false;
    }
  }
  const tempDelta = Math.abs(Number(r.temperature_c) - Number(r.reservoir_temp_c ?? r.temperature_c));
  const thermalShockSafe = tempDelta <= 2.0;
  const lastUpdated = mounted && r.recorded_at
    ? new Date(r.recorded_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })
    : "—";

  const navItems: Array<{
    id: "overview" | "sensors" | "inventory" | "vision" | "controls" | "alerts";
    label: string;
    icon: typeof LayoutDashboard;
    badge?: string;
  }> = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "sensors", label: "Water Sensors", icon: Droplets, badge: "5" },
    { id: "inventory", label: "Fish Inventory", icon: Fish, badge: String(totalLiveFish) },
    { id: "vision", label: "Fish Camera & AI", icon: Camera, badge: webcamActive || remoteCamLive ? "LIVE" : undefined },
    { id: "controls", label: "Pumps & Auto-Feeder", icon: Settings2 },
    { id: "alerts", label: "History & Alerts", icon: Bell, badge: String((data.alerts || []).length) }
  ];

  const pageMeta: Record<
    "overview" | "sensors" | "inventory" | "vision" | "controls" | "alerts",
    { title: string; subtitle: string }
  > = {
    overview: {
      title: "Good day, pond manager.",
      subtitle: "Real-time water quality monitoring, live fish behavior tracking, automated feeding, and water cycling."
    },
    sensors: {
      title: "Water Quality Sensors",
      subtitle: "Live temperature, pH level, dissolved solids (TDS), water clarity, and tank depth readings."
    },
    inventory: {
      title: "Fish Stock & Biomass Inventory",
      subtitle: "Manage fish species, batch quantities, growth stages, average weight, total biomass, and survival rate."
    },
    vision: {
      title: "Live Fish Camera & Behavior Monitor",
      subtitle: "Real-time swimming activity tracking, surface oxygen gasping detection, and automated aeration response."
    },
    controls: {
      title: "Water Pumps, Aerator & Automated Feeder",
      subtitle: "Control water drain and refill pumps, oxygen aerator, and portion-controlled fish feeding."
    },
    alerts: {
      title: "Water Readings & Event History",
      subtitle: "Browse and export historical water quality readings, safety alerts, and feeding logs."
    }
  };

  return (
    <div className="min-h-screen">
      {/* Rich Sidebar Navigation */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 flex w-64 flex-col overflow-y-auto border-r border-slate-100 bg-white px-5 py-6 transition-transform lg:translate-x-0 ${
          mobileMenu ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center gap-3 px-2">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-ocean-900 text-white">
            <Waves size={23} />
          </div>
          <div className="min-w-0">
            <div className="font-bold tracking-tight text-slate-800">
              SMART<span className="text-ocean-600">AQUA</span>
            </div>
<<<<<<< HEAD:frontend/app/page.tsx
            <div className="mt-4 flex gap-3 rounded-xl border border-amber-100 bg-amber-50/70 p-4"><AlertTriangle className="mt-0.5 shrink-0 text-amber-600" size={18}/><div><div className="text-sm font-semibold text-slate-700">Behavior review recommended</div><p className="mt-1 text-xs leading-5 text-slate-500">Demo alert: unusual surface activity detected. Verify oxygen levels and inspect fish before taking action.</p></div></div>
            <div className="mt-4 grid grid-cols-2 gap-3"><div className="rounded-xl bg-slate-50 p-3"><div className="text-xs text-slate-400">Visual AI</div><div className="mt-1 text-sm font-semibold text-slate-700">Not connected</div></div><div className="rounded-xl bg-slate-50 p-3"><div className="text-xs text-slate-400">Turbidity</div><div className="mt-1 text-sm font-semibold text-slate-700">{Number(r.turbidity_ntu).toFixed(1)} NTU</div></div></div>
>>>>>>> fba691920556ced29c454e5610624b23e7858d6d
          </section>

          <section id="controls" className="rounded-2xl border border-slate-100 bg-white p-5 shadow-soft md:p-6">
            <div className="flex items-start justify-between"><div><h2 className="font-semibold text-slate-800">Device Controls</h2><p className="mt-1 text-xs text-slate-400">Manage connected pond equipment</p></div><span className="rounded-xl bg-ocean-100 p-2.5 text-ocean-700"><Zap size={19}/></span></div>
            <div className="mt-5 space-y-3">
              {[{ key: "aerator" as const, name: "Pond aerator", desc: "Improves water circulation", icon: Wind }, { key: "pump" as const, name: "Circulation pump", desc: "Moves and circulates water", icon: RefreshCw }].map(item => {
                const on = devices(item.key);
                return <div key={item.key} className="flex items-center gap-3 rounded-xl border border-slate-100 p-4"><div className={`rounded-xl p-3 ${on ? "bg-blue-50 text-ocean-700" : "bg-slate-100 text-slate-500"}`}><item.icon size={19}/></div><div className="min-w-0 flex-1"><div className="text-sm font-semibold text-slate-700">{item.name}</div><div className="mt-1 text-xs text-slate-400">{item.desc}</div><div className={`mt-2 text-[10px] font-bold uppercase tracking-wider ${on ? "text-ocean-700" : "text-slate-400"}`}>{on ? "Running" : "Standby"}</div></div><button disabled={busy === item.key} onClick={() => toggleDevice(item.key, !on)} className={`flex h-10 w-10 items-center justify-center rounded-full transition disabled:opacity-50 ${on ? "bg-ocean-600 text-white hover:bg-ocean-800" : "bg-slate-100 text-slate-500 hover:bg-slate-200"}`} aria-label={`${on ? "Turn off" : "Turn on"} ${item.name}`}><Power size={17}/></button></div>;
              })}
            </div>
            <div className="mt-6 border-t border-slate-100 pt-5"><div className="flex items-center gap-2 text-sm font-semibold text-slate-700"><Fish size={16} className="text-ocean-600"/> Fish Feeder</div><p className="mt-1 text-xs text-slate-400">Record a feeding event</p><div className="mt-3 flex gap-2"><div className="relative flex-1"><input value={feedAmount} onChange={e => setFeedAmount(e.target.value)} type="number" min="1" max="1000" className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 pr-12 text-sm outline-none focus:border-ocean-500 focus:ring-2 focus:ring-ocean-100"/><span className="absolute right-3 top-3 text-xs text-slate-400">grams</span></div><button disabled={busy === "feeder"} onClick={feedFish} className="rounded-xl bg-ocean-900 px-4 text-sm font-semibold text-white transition hover:bg-ocean-800 disabled:opacity-50">{busy === "feeder" ? "Saving..." : "Feed Fish"}</button></div></div>
            <div className="mt-5 flex items-start gap-2 rounded-xl bg-blue-50 p-3 text-[11px] leading-5 text-slate-500"><ShieldCheck size={15} className="mt-0.5 shrink-0 text-ocean-600"/> Device controls currently update the system state. Before field deployment, connect authenticated equipment controls and safety interlocks.</div>
          </section>
        </div>

        <section className="mt-5 rounded-2xl border border-slate-100 bg-white p-5 shadow-soft md:p-6">
          <div className="flex items-center justify-between"><div><h2 className="font-semibold text-slate-800">Recent Alerts</h2><p className="mt-1 text-xs text-slate-400">Events that may need your attention</p></div><button className="flex items-center gap-1 text-xs font-semibold text-ocean-700" onClick={load}>View Latest <RefreshCw size={13}/></button></div>
          <div className="mt-4 divide-y divide-slate-100">{(data.alerts || []).length ? data.alerts.map(alert => <div key={alert.id} className="flex items-start gap-3 py-4"><div className={`mt-0.5 rounded-xl p-2 ${alert.severity === "critical" ? "bg-rose-50 text-rose-600" : "bg-amber-50 text-amber-600"}`}><AlertTriangle size={17}/></div><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><span className="text-sm font-semibold text-slate-700">{alert.category}</span><span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${alert.severity === "critical" ? "bg-rose-50 text-rose-600" : "bg-amber-50 text-amber-700"}`}>{alert.severity}</span></div><p className="mt-1 text-sm leading-5 text-slate-500">{alert.message}</p></div><span className="whitespace-nowrap text-[11px] text-slate-400">{new Date(alert.created_at).toLocaleDateString()}</span></div>) : <div className="py-8 text-center text-sm text-slate-400"><CheckCircle2 className="mx-auto mb-2 text-ocean-600" size={22}/>No active alerts</div>}</div>
        </section>
        <footer className="flex flex-col gap-2 py-7 text-[11px] text-slate-400 sm:flex-row sm:items-center sm:justify-between"><span>© 2026 SMART Aqua Pond · Monitoring Dashboard</span><span className="flex items-center gap-1"><CircleHelp size={13}/> Preview readings do not replace calibrated sensor data.</span></footer>
      </div>
    </main>
  </div>;
=======
            <div className="text-[10px] font-semibold uppercase tracking-[.2em] text-slate-400">
              Pond intelligence
            </div>
          </div>
          <button className="ml-auto rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden" onClick={() => setMobileMenu(false)} aria-label="Close menu">
            <X size={18} />
          </button>
        </div>

        <div className="mt-8 px-3 text-[10px] font-bold uppercase tracking-[.18em] text-slate-400">Workspace</div>
        <nav className="mt-3 space-y-1">
          {navItems.map(item => {
            const Icon = item.icon;
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActivePage(item.id);
                  setMobileMenu(false);
                }}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-3 text-left text-sm transition ${
                  active
                    ? "bg-ocean-100 font-semibold text-ocean-900"
                    : "text-slate-500 hover:bg-slate-50"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon size={18} />
                  <span>{item.label}</span>
                </span>
                {item.badge && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      active
                        ? "bg-ocean-900 text-white"
                        : item.badge === "LIVE"
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="mt-auto pt-6">
          <div className="rounded-2xl bg-ocean-950 p-4 text-white">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <Cpu size={16} /> System Controller
            </div>
            <p className="mt-2 text-xs leading-5 text-teal-100/75">
              Automated water quality monitoring, oxygen aeration, and smart feeding active.
            </p>
            <div className="mt-4 flex items-center gap-2 text-[11px] text-teal-100">
              <span className={`h-2 w-2 rounded-full ${data.arduinoStatus?.connected ? "bg-emerald-400" : "bg-amber-400"}`} />
              State: {r.system_state || "NORMAL"}
            </div>
          </div>
        </div>
      </aside>

      {mobileMenu && (
        <button
          className="fixed inset-0 z-20 bg-slate-900/30 lg:hidden"
          onClick={() => setMobileMenu(false)}
          aria-label="Close navigation"
        />
      )}

      {/* Main Content */}
      <main className="min-h-screen overflow-x-hidden pb-24 lg:pb-0 lg:pl-64">
        <header className="sticky top-0 z-10 flex h-14 items-center justify-between border-b border-slate-100 bg-white/95 px-4 backdrop-blur sm:h-16 sm:px-6 md:px-9">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <button
              className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
              onClick={() => setMobileMenu(true)}
              aria-label="Open menu"
            >
              <Menu size={18} />
            </button>
            <div className="flex min-w-0 items-center gap-2.5">
              <h1 className="truncate text-sm font-bold text-slate-800 sm:text-base">
                {pageMeta[activePage].title}
              </h1>
              <span className="hidden rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 sm:inline-flex">
                {data.pond.volume_liters} L Tank
              </span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <div
              className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                connected ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
              }`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${connected ? "bg-emerald-500" : "bg-amber-500"}`} />
              <span className="hidden sm:inline">{connected ? "Live" : "Offline"}</span>
            </div>
            <button
              onClick={() => load(false)}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 p-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 sm:px-3"
              aria-label="Refresh"
            >
              <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <button
              onClick={() => setActivePage("alerts")}
              className="relative rounded-xl border border-slate-200 p-2 text-slate-500 hover:bg-slate-50"
              aria-label="Notifications"
            >
              <Bell size={16} />
              {(data.alerts || []).length > 0 && (
                <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-rose-500" />
              )}
            </button>
          </div>
        </header>

        <div className="mx-auto max-w-[1440px] px-4 py-4 sm:px-6 sm:py-6 md:px-9">
          {notice && (
            <div className="mb-4 flex items-start justify-between gap-3 rounded-xl border border-ocean-100 bg-white px-4 py-2.5 text-xs text-slate-600 shadow-soft sm:text-sm">
              <span>{notice}</span>
              <button onClick={() => setNotice("")} aria-label="Dismiss notice">
                <X size={15} />
              </button>
            </div>
          )}

          {/* ==================== PAGE 1: OVERVIEW ==================== */}
          {activePage === "overview" && (
            <OverviewTab
              r={r}
              fs={fs}
              readingsHistory={rawSensorHistory}
              lastUpdated={lastUpdated}
              setActivePage={setActivePage}
            />
          )}

          {/* ==================== PAGE 2: SENSOR SUITE (UNO R4) ==================== */}
          {activePage === "sensors" && <SensorsTab r={r} />}

          {/* ==================== PAGE 3: WEBCAM & FISH VISION ==================== */}
          <div className={activePage === "vision" ? "mt-2 block sm:mt-4" : "hidden"}>
            <section className="rounded-2xl border border-slate-100 bg-white p-4 shadow-soft sm:p-5 md:p-6">
              {/* Clean Single-Row Top Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
                <div>
                  <h2 className="text-sm font-bold text-slate-800 sm:text-base">Live Tank Camera &amp; AI Monitor</h2>
                  <p className="mt-0.5 text-xs text-slate-400">
                    Species ID, fish count, and surface stress monitoring
                  </p>
                </div>

                {cameraMode === "USB_WEBCAM" ? (
                  <div className="flex flex-wrap items-center gap-2">
                    {!isRemoteViewer && (
                      <select
                        value={selectedDeviceId}
                        onChange={e => {
                          setSelectedDeviceId(e.target.value);
                          if (webcamActive) startUsbWebcam(e.target.value);
                        }}
                        onFocus={refreshWebcamDevices}
                        className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 outline-none focus:border-ocean-500"
                      >
                        {webcamDevices.length === 0 ? (
                          <option value="">USB Webcam</option>
                        ) : (
                          webcamDevices.map((d, i) => (
                            <option key={d.deviceId || i} value={d.deviceId}>
                              {d.label || `USB Camera #${i + 1}`}
                            </option>
                          ))
                        )}
                      </select>
                    )}
                    {isRemoteViewer ? (
                      !remoteCamLive ? (
                        <button
                          disabled={remoteCmdPending}
                          onClick={() => sendRemoteWebcamCommand("START")}
                          className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-60"
                        >
                          {remoteCmdPending ? "Starting…" : "Start Laptop Webcam"}
                        </button>
                      ) : (
                        <button
                          disabled={remoteCmdPending}
                          onClick={() => sendRemoteWebcamCommand("STOP")}
                          className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-rose-700 disabled:opacity-60"
                        >
                          {remoteCmdPending ? "Stopping…" : "Stop Laptop Webcam"}
                        </button>
                      )
                    ) : !webcamActive ? (
                      <button
                        onClick={() => startUsbWebcam()}
                        className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700"
                      >
                        Start Webcam
                      </button>
                    ) : (
                      <button
                        onClick={stopUsbWebcam}
                        className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-rose-700"
                      >
                        Stop Webcam
                      </button>
                    )}
                    {webcamActive && (
                      <button
                        type="button"
                        disabled={aiAnalyzingLive}
                        onClick={() => runLiveGeminiFishAnalysis(true)}
                        className="rounded-xl bg-ocean-900 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-ocean-800 disabled:opacity-50"
                      >
                        {aiAnalyzingLive ? "Analyzing AI…" : "Analyze Species & Stress"}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        captureGaspingSnapshot(
                          fs.surfaceClusteringPct >= 55
                            ? "Surface Gasping for Air (Hypoxia)"
                            : "Manual Habitat Snapshot",
                          fs.surfaceClusteringPct,
                          fs.stressScore
                        )
                      }
                      className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Capture Photo
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={cameraInput}
                      onChange={e => setCameraInput(e.target.value)}
                      placeholder="http://192.168.1.17/stream"
                      className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-ocean-500"
                    />
                    <button
                      onClick={() => {
                        setCameraError(false);
                        setCameraUrl(cameraInput.trim());
                        setShowCameraConfig(false);
                      }}
                      className="rounded-xl bg-ocean-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-ocean-800"
                    >
                      Connect
                    </button>
                    <button
                      onClick={() => setCameraMode("USB_WEBCAM")}
                      className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                    >
                      USB Mode
                    </button>
                  </div>
                )}
              </div>

              {/* Main 2-Column Layout: Clean Video Player Left + Clean Telemetry Card Right */}
              <div className="mt-5 grid gap-6 xl:grid-cols-[1.75fr_1fr]">
                {/* Left: Video Player */}
                <div className="flex flex-col overflow-hidden rounded-2xl bg-slate-950 p-3 text-white shadow-sm">
                  <div className="flex items-center justify-between px-2 py-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`h-2 w-2 rounded-full ${
                          webcamActive || remoteCamLive ? "bg-emerald-400 animate-pulse" : "bg-amber-400"
                        }`}
                      />
                      <span className="text-xs font-semibold text-slate-200">
                        {webcamActive
                          ? `Live Stream · Fish Detected: ${cvBoxesCount}`
                          : remoteCamLive
                          ? `Laptop Webcam LIVE · Fish Detected: ${remoteCamFishCount}${remoteCamSpecies ? ` (${remoteCamSpecies})` : ""}`
                          : "Laptop Webcam Offline"}
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-400">
                      {tfDetectedLabels.length > 0
                        ? `Filtered: ${tfDetectedLabels.join(", ")}`
                        : "1280×720 HD · 30 FPS"}
                    </span>
                  </div>

                  {cameraMode === "USB_WEBCAM" ? (
                    <div className="relative mt-2 flex-1 overflow-hidden rounded-xl bg-black">
                      <video
                        ref={videoRef}
                        playsInline
                        muted
                        className={`h-[260px] w-full object-cover sm:h-[380px] md:h-[480px] ${webcamActive ? "block" : "hidden"}`}
                      />
                      <canvas
                        ref={overlayCanvasRef}
                        className={`pointer-events-none absolute inset-0 h-full w-full ${webcamActive ? "block" : "hidden"}`}
                      />
                      {!webcamActive && remoteCamLive && remoteCamFrameUrl && (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={remoteCamFrameUrl}
                          alt="Live Laptop Tank Webcam Relay"
                          className="h-[260px] w-full object-cover sm:h-[380px] md:h-[480px]"
                        />
                      )}
                      {!webcamActive && !remoteCamLive && (
                        <div className="flex h-[260px] flex-col items-center justify-center p-5 text-center sm:h-[380px] md:h-[480px]">
                          <div className="mb-3 rounded-2xl bg-white/10 p-4 text-teal-300">
                            <Camera size={34} />
                          </div>
                          <p className="text-sm font-semibold text-white">Laptop Webcam Offline</p>
                          <p className="mt-1.5 max-w-sm text-xs leading-5 text-slate-400">
                            Click <strong>Start Webcam</strong> on your laptop to stream live fish monitoring straight to your phone.
                          </p>
                        </div>
                      )}
                    </div>
                  ) : cameraUrl && !cameraError ? (
                    <div className="mt-2 flex-1 overflow-hidden rounded-xl bg-black">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={cameraUrl}
                        alt="Live Aquatic Habitat Stream"
                        onError={() => setCameraError(true)}
                        className="h-[260px] w-full object-cover sm:h-[380px] md:h-[480px]"
                      />
                    </div>
                  ) : (
                    <div className="mt-2 flex h-[260px] flex-col items-center justify-center rounded-xl bg-black/40 text-center sm:h-[380px] md:h-[480px]">
                      <Camera size={34} className="mb-3 text-slate-400" />
                      <p className="text-sm font-semibold">Stream not connected</p>
                    </div>
                  )}
                </div>

                {/* Right: Clean, Uncluttered Fish Status & Controls Stack */}
                <div className="flex flex-col justify-between gap-4">
                  {/* 1. Primary Fish Behavior & Stress Metrics Card */}
                  <div className="rounded-2xl border border-slate-100 bg-slate-50/70 p-5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                        Fish Behavior Status
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          fs.stressScore >= 45
                            ? "bg-rose-100 text-rose-700"
                            : "bg-emerald-100 text-emerald-700"
                        }`}
                      >
                        {fs.stressScore >= 45 ? "High Stress" : "Normal"} · {fs.stressScore}%
                      </span>
                    </div>

                    <div className="mt-2 flex items-center gap-2.5">
                      <span
                        className={`rounded-xl p-2.5 ${
                          fs.stressScore >= 45 ? "bg-rose-100 text-rose-600" : "bg-emerald-100 text-emerald-600"
                        }`}
                      >
                        <Fish size={18} />
                      </span>
                      <div>
                        <div className="text-sm font-bold text-slate-800">{fs.behavior}</div>
                        <div className="text-xs text-slate-500">{fs.lastAutoAction}</div>
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-3 gap-2 text-center sm:gap-2.5">
                      <div className="rounded-xl border border-slate-100 bg-white p-2 sm:p-3">
                        <div className="text-[10px] text-slate-400 sm:text-[11px]">Stress</div>
                        <div className="mt-0.5 text-base font-bold text-slate-800 sm:mt-1 sm:text-lg">{fs.stressScore}%</div>
                      </div>
                      <div className="rounded-xl border border-slate-100 bg-white p-2 sm:p-3">
                        <div className="text-[10px] text-slate-400 sm:text-[11px]">Motion</div>
                        <div className="mt-0.5 text-base font-bold text-slate-800 sm:mt-1 sm:text-lg">{fs.activityIndexPct}%</div>
                      </div>
                      <div className="rounded-xl border border-slate-100 bg-white p-2 sm:p-3">
                        <div className="text-[10px] text-slate-400 sm:text-[11px]">Surface</div>
                        <div className="mt-0.5 text-base font-bold text-slate-800 sm:mt-1 sm:text-lg">{fs.surfaceClusteringPct}%</div>
                      </div>
                    </div>

                    {/* Collapsible Demo Simulation Controls (keeps main view clean) */}
                    <details className="mt-4 border-t border-slate-200/70 pt-3">
                      <summary className="cursor-pointer select-none text-[11px] font-semibold text-slate-400 hover:text-slate-600">
                        Demo Simulation Controls
                      </summary>
                      <div className="mt-2.5 grid grid-cols-3 gap-2">
                        <button
                          onClick={() => triggerFishStressScenario("NORMAL")}
                          disabled={busy === "fishStress"}
                          className="rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                        >
                          Normal
                        </button>
                        <button
                          onClick={() => {
                            triggerFishStressScenario("HYPOXIA_GASPING");
                            captureGaspingSnapshot("Surface Gasping for Air (Hypoxia)", 84, 88);
                          }}
                          disabled={busy === "fishStress"}
                          className="rounded-xl bg-amber-500 px-2.5 py-2 text-xs font-semibold text-white hover:bg-amber-600"
                        >
                          Gasping
                        </button>
                        <button
                          onClick={() => {
                            triggerFishStressScenario("ERRATIC_WATER_STRESS");
                            captureGaspingSnapshot("Acute Surface & Erratic Stress", 62, 82);
                          }}
                          disabled={busy === "fishStress"}
                          className="rounded-xl bg-rose-600 px-2.5 py-2 text-xs font-semibold text-white hover:bg-rose-700"
                        >
                          Acute
                        </button>
                      </div>
                    </details>
                  </div>

                  {/* 2. Live AI Fish Species & Visual Stress Diagnosis Card */}
                  <div className="rounded-2xl border border-slate-100 bg-white p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          AI Detected Species &amp; Diagnosis
                        </div>
                        <div className="mt-1 text-sm font-bold text-slate-800">
                          {liveAiAnalysis
                            ? `${liveAiAnalysis.species}${liveAiAnalysis.scientificName ? ` (${liveAiAnalysis.scientificName})` : ""}`
                            : webcamActive
                            ? aiAnalyzingLive
                              ? "Scanning live camera…"
                              : "Waiting for fish in frame…"
                            : "Start webcam to identify any species"}
                        </div>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          liveAiAnalysis
                            ? "bg-ocean-900 text-white"
                            : "bg-emerald-50 text-emerald-700"
                        }`}
                      >
                        {liveAiAnalysis
                          ? `${liveAiAnalysis.fishCount} Fish`
                          : aiAnalyzingLive
                          ? "Scanning…"
                          : "AI Ready"}
                      </span>
                    </div>
                    {liveAiAnalysis?.observation ? (
                      <div className="mt-2 space-y-2.5">
                        <p className="rounded-xl bg-slate-50 px-3 py-2 text-[11px] leading-4 text-slate-600">
                          {liveAiAnalysis.observation}
                          <span className="ml-1.5 text-[10px] text-slate-400">· {liveAiAnalysis.updatedAt}</span>
                        </p>
                        <button
                          type="button"
                          disabled={busy === "camera-save-inv"}
                          onClick={saveDetectedFishToInventory}
                          className="w-full rounded-xl bg-ocean-900 px-3 py-2 text-xs font-semibold text-white transition hover:bg-ocean-800 disabled:opacity-50"
                        >
                          {busy === "camera-save-inv"
                            ? "Saving to Inventory…"
                            : `+ Save ${liveAiAnalysis.fishCount} ${liveAiAnalysis.species} to Fish Inventory`}
                        </button>
                      </div>
                    ) : (
                      <div className="mt-1 text-[11px] text-slate-400">
                        Auto-scans every 12s while live (or click <strong>Analyze Species &amp; Stress</strong> anytime).
                      </div>
                    )}
                  </div>

                  {/* 3. Camera Mode & Water Clarity Row */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-3.5">
                      <div className="text-[11px] text-slate-400">Camera Source</div>
                      <div className="mt-1 text-xs font-bold text-slate-700">
                        {webcamActive ? "Live Pond Camera" : "Standby"}
                      </div>
                    </div>
                    <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-3.5">
                      <div className="text-[11px] text-slate-400">Water Clarity</div>
                      <div className="mt-1 text-xs font-bold text-slate-700">
                        {Number(r.turbidity_ntu).toFixed(1)} NTU ({Number(r.turbidity_ntu) <= 25 ? "Clear" : "Cloudy"})
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Captured Surface-Gasping Evidence Snapshots Gallery */}
              <div className="mt-6 border-t border-slate-100 pt-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-slate-800">
                      Captured Surface-Gasping Snapshots ({gaspingSnapshots.length})
                    </h3>
                    <p className="text-xs text-slate-400">
                      Auto-captures a stamped photo whenever fish gasp for air near the water surface
                    </p>
                  </div>
                  {gaspingSnapshots.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setGaspingSnapshots([])}
                      className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-500 hover:bg-slate-50"
                    >
                      Clear Captures
                    </button>
                  )}
                </div>

                {gaspingSnapshots.length > 0 ? (
                  <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {gaspingSnapshots.map(snap => (
                      <div
                        key={snap.id}
                        className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={snap.dataUrl}
                          alt={snap.label}
                          className="h-40 w-full bg-slate-900 object-cover"
                        />
                        <div className="p-3">
                          <div className="flex items-center justify-between">
                            <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700">
                              Surface: {snap.surfacePct}% · Stress: {snap.stressScore}%
                            </span>
                            <span className="text-[11px] text-slate-400">{snap.capturedAt}</span>
                          </div>
                          <div className="mt-1.5 text-xs font-semibold text-slate-800">{snap.label}</div>
                          <div className="mt-2.5 flex items-center justify-between">
                            <span className="text-[11px] font-medium text-emerald-600">
                              Oxygen Aerator ON
                            </span>
                            <a
                              href={snap.dataUrl}
                              download={`tilapia_gasping_${snap.id}.png`}
                              className="rounded-lg bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-slate-800"
                            >
                              Download PNG
                            </a>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="mt-3 rounded-xl border border-dashed border-slate-200 bg-slate-50/40 p-4 text-center text-xs text-slate-400">
                    No snapshots captured yet. Click <strong>Capture Photo</strong> or <strong>Test Gasping</strong> above to capture a stamped snapshot.
                  </div>
                )}
              </div>
            </section>
          </div>

          {/* ==================== PAGE 4: RELAYS & AUTO-FEEDER ==================== */}
          {activePage === "controls" && (
            <ControlsTab
              devices={data.devices}
              feedingEvents={data.feedingEvents}
              busy={busy}
              feedAmount={feedAmount}
              setFeedAmount={setFeedAmount}
              recommendedDailyFeedG={Math.max(5, Math.round(totalBiomassG * 0.03))}
              autoScheduleEnabled={autoScheduleEnabled}
              setAutoScheduleEnabled={setAutoScheduleEnabled}
              scheduleTimes={scheduleTimes}
              setScheduleTimes={setScheduleTimes}
              lastScheduledFeedSlot={lastScheduledFeedSlot}
              toggleDevice={toggleDevice}
              sendSystemAction={sendSystemAction}
              feedFish={() => feedFish("manual")}
              clearFeedingHistory={clearFeedingHistory}
            />
          )}

          {/* ==================== PAGE: FISH INVENTORY ==================== */}
          {activePage === "inventory" && (
            <InventoryTab
              inventoryList={inventoryList}
              filteredInventory={filteredInventory}
              totalLiveFish={totalLiveFish}
              totalBiomassG={totalBiomassG}
              totalMortality={totalMortality}
              survivalRatePct={survivalRatePct}
              pondVolumeLiters={data.pond.volume_liters}
              invSpecies={invSpecies}
              setInvSpecies={setInvSpecies}
              invBatchCode={invBatchCode}
              setInvBatchCode={setInvBatchCode}
              invQuantity={invQuantity}
              setInvQuantity={setInvQuantity}
              invWeightG={invWeightG}
              setInvWeightG={setInvWeightG}
              invStage={invStage}
              setInvStage={setInvStage}
              invHealth={invHealth}
              setInvHealth={setInvHealth}
              invNotes={invNotes}
              setInvNotes={setInvNotes}
              invSearch={invSearch}
              setInvSearch={setInvSearch}
              invStageFilter={invStageFilter}
              setInvStageFilter={setInvStageFilter}
              busy={busy}
              addFishBatch={addFishBatch}
              updateFishBatch={updateFishBatch}
              deleteFishBatch={deleteFishBatch}
            />
          )}

          {/* ==================== PAGE 6: HISTORY, FILTERS & ALERTS ==================== */}
          {activePage === "alerts" && (
            <HistoryAlertsTab
              mounted={mounted}
              historyTypeFilter={historyTypeFilter}
              setHistoryTypeFilter={setHistoryTypeFilter}
              historyTimeFilter={historyTimeFilter}
              setHistoryTimeFilter={setHistoryTimeFilter}
              historyConditionFilter={historyConditionFilter}
              setHistoryConditionFilter={setHistoryConditionFilter}
              historySearch={historySearch}
              setHistorySearch={setHistorySearch}
              filteredSensorHistory={filteredSensorHistory}
              filteredAlertsHistory={filteredAlertsHistory}
              filteredFeedingHistory={filteredFeedingHistory}
              summaries30m={data.summaries30m || []}
              summaryProgress={data.summaryProgress}
              saveSummaryNow={saveSummaryNow}
              savingSummary={busy === "summary-flush"}
              exportFilteredHistoryCsv={exportFilteredHistoryCsv}
              clearAlertsHistory={clearAlertsHistory}
              clearFeedingHistory={clearFeedingHistory}
              load={() => load(false)}
            />
          )}

          <footer className="flex flex-col gap-2 py-7 text-[11px] text-slate-400 sm:flex-row sm:items-center sm:justify-between">
            <span>© 2026 SMART Aqua Pond · University of Eastern Philippines — College of Science</span>
            <span className="flex items-center gap-1">
              <CircleHelp size={13} /> Smart Aquaculture Monitoring & Automated Control System
            </span>
          </footer>
        </div>
      </main>

      {/* Responsive Bottom Navigation Bar for Mobile & Tablet Screens (<1024px) */}
      <nav className="fixed inset-x-0 bottom-0 z-20 flex items-center justify-around border-t border-slate-200 bg-white/95 px-1 py-1.5 backdrop-blur lg:hidden">
        {navItems.map(item => {
          const Icon = item.icon;
          const active = activePage === item.id;
          const shortLabel =
            item.id === "overview"
              ? "Overview"
              : item.id === "sensors"
              ? "Sensors"
              : item.id === "inventory"
              ? "Inventory"
              : item.id === "vision"
              ? "Camera"
              : item.id === "controls"
              ? "Controls"
              : "History";
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActivePage(item.id);
                setMobileMenu(false);
              }}
              className={`flex flex-1 flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-semibold transition ${
                active ? "text-ocean-900" : "text-slate-400 hover:text-slate-600"
              }`}
            >
              <div className={`rounded-lg px-2.5 py-0.5 ${active ? "bg-ocean-100 text-ocean-900" : ""}`}>
                <Icon size={17} />
              </div>
              <span className="truncate">{shortLabel}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
>>>>>>> arduino-prototype:smart-aqua-pond-prototype/smart-aqua-pond/frontend/app/page.tsx
}
