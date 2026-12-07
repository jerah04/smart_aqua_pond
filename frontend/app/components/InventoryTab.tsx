"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Camera,
  CheckCircle2,
  Droplets,
  ExternalLink,
  Fish,
  Layers,
  Loader2,
  Pencil,
  Plus,
  ScanLine,
  Search,
  ShieldCheck,
  Sparkles,
  Upload,
  X
} from "lucide-react";
import { Metric } from "./Metric";
import { FishInventoryItem } from "../types/dashboard";
import {
  FishTaxonSuggestion,
  ScanResult,
  WikiSpeciesSummary,
  buildShortNotesFromWiki,
  estimateWeightFromWiki,
  extractScientificName,
  fetchWikipediaFishSummary,
  generateBatchCode,
  identifyFishFromImageSource,
  searchFishSpeciesSuggestions
} from "../utils/fishSpeciesScanner";

export function InventoryTab({
  inventoryList,
  filteredInventory,
  totalLiveFish,
  totalBiomassG,
  totalMortality,
  survivalRatePct,
  pondVolumeLiters,
  invSpecies,
  setInvSpecies,
  invBatchCode,
  setInvBatchCode,
  invQuantity,
  setInvQuantity,
  invWeightG,
  setInvWeightG,
  invStage,
  setInvStage,
  invHealth,
  setInvHealth,
  invNotes,
  setInvNotes,
  invSearch,
  setInvSearch,
  invStageFilter,
  setInvStageFilter,
  busy,
  addFishBatch,
  updateFishBatch,
  deleteFishBatch
}: {
  inventoryList: FishInventoryItem[];
  filteredInventory: FishInventoryItem[];
  totalLiveFish: number;
  totalBiomassG: number;
  totalMortality: number;
  survivalRatePct: string;
  pondVolumeLiters: number;
  invSpecies: string;
  setInvSpecies: (v: string) => void;
  invBatchCode: string;
  setInvBatchCode: (v: string) => void;
  invQuantity: string;
  setInvQuantity: (v: string) => void;
  invWeightG: string;
  setInvWeightG: (v: string) => void;
  invStage: string;
  setInvStage: (v: string) => void;
  invHealth: string;
  setInvHealth: (v: string) => void;
  invNotes: string;
  setInvNotes: (v: string) => void;
  invSearch: string;
  setInvSearch: (v: string) => void;
  invStageFilter: string;
  setInvStageFilter: (v: string) => void;
  busy: string | null;
  addFishBatch: () => Promise<void> | void;
  updateFishBatch: (id: number, patch: Partial<FishInventoryItem>) => void;
  deleteFishBatch: (id: number) => void;
}) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [modalTab, setModalTab] = useState<"scan" | "manual">("scan");
  const [editingItem, setEditingItem] = useState<FishInventoryItem | null>(null);
  const [editSpecies, setEditSpecies] = useState("");
  const [editBatchCode, setEditBatchCode] = useState("");
  const [editQuantity, setEditQuantity] = useState("");
  const [editWeightG, setEditWeightG] = useState("");
  const [editStage, setEditStage] = useState("Juvenile");
  const [editHealth, setEditHealth] = useState("Healthy");
  const [editNotes, setEditNotes] = useState("");

  // Fish Species Scanner + Wikipedia Auto-Fill State
  const [scanCamActive, setScanCamActive] = useState(false);
  const [scanCamError, setScanCamError] = useState("");
  const [capturedPreviewUrl, setCapturedPreviewUrl] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [wikiLoading, setWikiLoading] = useState(false);
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [wikiSummary, setWikiSummary] = useState<WikiSpeciesSummary | null>(null);
  const [wikiSearchInput, setWikiSearchInput] = useState("");
  const [fishSuggestions, setFishSuggestions] = useState<FishTaxonSuggestion[]>([]);
  const [scanStatusMsg, setScanStatusMsg] = useState("");

  const scanVideoRef = useRef<HTMLVideoElement | null>(null);
  const scanStreamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  function stopScannerCamera() {
    if (scanStreamRef.current) {
      scanStreamRef.current.getTracks().forEach(t => t.stop());
      scanStreamRef.current = null;
    }
    if (scanVideoRef.current) {
      scanVideoRef.current.srcObject = null;
    }
    setScanCamActive(false);
  }

  function resetScannerState() {
    stopScannerCamera();
    setCapturedPreviewUrl(null);
    setScanResult(null);
    setWikiSummary(null);
    setWikiSearchInput("");
    setFishSuggestions([]);
    setScanStatusMsg("");
    setScanCamError("");
    setScanning(false);
    setWikiLoading(false);
  }

  // Live Fish Species Autocomplete across 35,000+ ray-finned fish species
  useEffect(() => {
    const q = wikiSearchInput.trim();
    if (q.length < 2) {
      setFishSuggestions([]);
      return;
    }
    let cancelled = false;
    const timer = setTimeout(async () => {
      const list = await searchFishSpeciesSuggestions(q);
      if (!cancelled) setFishSuggestions(list);
    }, 260);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [wikiSearchInput]);

  useEffect(() => {
    return () => {
      if (scanStreamRef.current) {
        scanStreamRef.current.getTracks().forEach(t => t.stop());
      }
    };
  }, []);

  function openAddModal(initialTab: "scan" | "manual") {
    resetScannerState();
    setModalTab(initialTab);
    setShowAddModal(true);
  }

  function closeAddModal() {
    resetScannerState();
    setShowAddModal(false);
  }

  async function startScannerCamera() {
    setScanCamError("");
    setCapturedPreviewUrl(null);
    setScanResult(null);
    setWikiSummary(null);
    setScanStatusMsg("");
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setScanCamError("Camera access is not supported in this browser. Try uploading a fish photo instead.");
      return;
    }
    stopScannerCamera();
    try {
      const devices = await navigator.mediaDevices.enumerateDevices().catch(() => []);
      const cams = devices.filter(d => d.kind === "videoinput");
      const extUsb =
        cams.find(c => /usb/i.test(c.label) && !/truevision/i.test(c.label)) ||
        cams.find(c => !/truevision/i.test(c.label));

      let stream: MediaStream | null = null;
      if (extUsb?.deviceId) {
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: { deviceId: { exact: extUsb.deviceId }, width: { ideal: 960 }, height: { ideal: 540 } },
            audio: false
          });
        } catch {
          stream = null;
        }
      }
      if (!stream) {
        stream = await navigator.mediaDevices
          .getUserMedia({
            video: { facingMode: "environment" },
            audio: false
          })
          .catch(() => navigator.mediaDevices.getUserMedia({ video: true, audio: false }));
      }
      scanStreamRef.current = stream;
      setScanCamActive(true);
      setTimeout(() => {
        if (scanVideoRef.current && scanStreamRef.current) {
          scanVideoRef.current.srcObject = scanStreamRef.current;
          scanVideoRef.current.play().catch(() => {});
        }
      }, 60);
    } catch {
      setScanCamError("Unable to open camera. Allow camera permission or upload a fish photo below.");
    }
  }

  async function lookupWikiAndApply(
    query: string,
    scanInfo?: ScanResult | null,
    autoSwitchToForm = false
  ) {
    setWikiLoading(true);
    setScanStatusMsg(`Fetching species details from Wikipedia for "${query}"...`);
    const summary = await fetchWikipediaFishSummary(query);
    setWikiSummary(summary);
    setWikiLoading(false);

    if (summary) {
      const sci = scanInfo?.scientificName || extractScientificName(summary.extract);
      const formattedName = sci && !summary.title.includes(sci) ? `${summary.title} (${sci})` : summary.title;
      setInvSpecies(formattedName);
      setInvBatchCode(generateBatchCode(summary.title));
      if (scanInfo?.fishCount && scanInfo.fishCount > 0) {
        setInvQuantity(String(scanInfo.fishCount));
      }
      setInvWeightG(
        String(scanInfo?.defaultWeightG || estimateWeightFromWiki(summary.extract, 25))
      );
      if (scanInfo?.defaultStage) {
        setInvStage(scanInfo.defaultStage);
      }
      setInvHealth(scanInfo?.healthStatus || "Healthy");
      setInvNotes(buildShortNotesFromWiki(summary));
      setScanStatusMsg(
        scanInfo?.fishCount
          ? `Counted ${scanInfo.fishCount} ${summary.title} and auto-filled form from Wikipedia.`
          : `Loaded "${summary.title}" from Wikipedia and auto-filled form.`
      );
    } else if (scanInfo) {
      const formattedName = scanInfo.scientificName
        ? `${scanInfo.detectedName} (${scanInfo.scientificName})`
        : scanInfo.detectedName;
      setInvSpecies(formattedName);
      setInvBatchCode(generateBatchCode(scanInfo.detectedName));
      if (scanInfo.fishCount > 0) {
        setInvQuantity(String(scanInfo.fishCount));
      }
      setInvWeightG(String(scanInfo.defaultWeightG));
      setInvStage(scanInfo.defaultStage);
      setInvHealth(scanInfo.healthStatus || "Healthy");
      setScanStatusMsg(
        `Identified ${scanInfo.fishCount} ${scanInfo.detectedName}. You can search Wikipedia below for more details.`
      );
    } else {
      setScanStatusMsg(`No Wikipedia article found for "${query}". You can edit the fields manually.`);
    }

    if (autoSwitchToForm) {
      stopScannerCamera();
      setModalTab("manual");
    }
  }

  async function runIdentificationOnElement(
    el: HTMLVideoElement | HTMLImageElement | HTMLCanvasElement,
    previewDataUrl: string,
    filenameHint?: string
  ) {
    setCapturedPreviewUrl(previewDataUrl);
    setScanning(true);
    setScanResult(null);
    setWikiSummary(null);
    setScanStatusMsg("Analyzing fish image with Gemini Vision AI...");
    try {
      const result = await identifyFishFromImageSource(el, previewDataUrl, filenameHint);
      setScanResult(result);
      setScanning(false);
      if (result.recognized && result.wikiQuery) {
        await lookupWikiAndApply(result.wikiQuery, result, false);
      } else {
        setScanStatusMsg(result.reason || "Could not confirm species. Search any fish species below.");
      }
    } catch {
      setScanning(false);
      setScanStatusMsg("Could not analyze image. Search any fish species below.");
    }
  }

  // Computes edge sharpness score (Laplacian variance) on a downsampled frame to pick the least blurry frame
  function measureFrameSharpness(canvas: HTMLCanvasElement): number {
    const sw = 160;
    const sh = 120;
    const tmp = document.createElement("canvas");
    tmp.width = sw;
    tmp.height = sh;
    const tCtx = tmp.getContext("2d", { willReadFrequently: true });
    if (!tCtx) return 0;
    tCtx.drawImage(canvas, 0, 0, sw, sh);
    const data = tCtx.getImageData(0, 0, sw, sh).data;
    const gray = new Float32Array(sw * sh);
    for (let i = 0; i < sw * sh; i++) {
      gray[i] = data[i * 4] * 0.299 + data[i * 4 + 1] * 0.587 + data[i * 4 + 2] * 0.114;
    }
    let sum = 0;
    let sumSq = 0;
    let count = 0;
    for (let y = 1; y < sh - 1; y++) {
      for (let x = 1; x < sw - 1; x++) {
        const idx = y * sw + x;
        const lap =
          gray[idx - sw] + gray[idx + sw] + gray[idx - 1] + gray[idx + 1] - 4 * gray[idx];
        sum += lap;
        sumSq += lap * lap;
        count++;
      }
    }
    if (!count) return 0;
    const mean = sum / count;
    return sumSq / count - mean * mean;
  }

  async function captureFromCameraAndScan() {
    if (!scanVideoRef.current) return;
    const v = scanVideoRef.current;
    const w = v.videoWidth || 640;
    const h = v.videoHeight || 480;

    // Multi-frame burst capture (4 frames over ~360ms): automatically picks the SHARPEST, least-blurry frame
    let bestCanvas: HTMLCanvasElement | null = null;
    let bestSharpness = -1;
    for (let i = 0; i < 4; i++) {
      if (i > 0) {
        await new Promise(r => setTimeout(r, 110));
      }
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const ctx = c.getContext("2d");
      if (ctx) {
        ctx.drawImage(v, 0, 0, w, h);
        const sharp = measureFrameSharpness(c);
        if (sharp > bestSharpness) {
          bestSharpness = sharp;
          bestCanvas = c;
        }
      }
    }

    if (!bestCanvas) return;
    const previewUrl = bestCanvas.toDataURL("image/jpeg", 0.88);
    // Stop camera IMMEDIATELY so the sharpest frozen frame and scanning spinner show right away
    stopScannerCamera();
    await runIdentificationOnElement(bestCanvas, previewUrl);
  }

  function processImageFile(file: File) {
    if (!file || !file.type.startsWith("image/")) return;
    stopScannerCamera();
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || "");
      const img = new Image();
      img.onload = () => {
        runIdentificationOnElement(img, dataUrl, file.name);
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  }

  function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    processImageFile(file);
    e.target.value = "";
  }

  function handleDropPhoto(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) processImageFile(file);
  }

  async function handleWikiSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = wikiSearchInput.trim();
    if (!q) return;
    await lookupWikiAndApply(q, null, false);
  }

  async function handleAddSubmit(e: React.FormEvent) {
    e.preventDefault();
    await addFishBatch();
    closeAddModal();
  }

  function openEditModal(item: FishInventoryItem) {
    setEditingItem(item);
    setEditSpecies(item.species);
    setEditBatchCode(item.batch_code);
    setEditQuantity(String(item.quantity));
    setEditWeightG(String(item.avg_weight_g));
    setEditStage(item.stage);
    setEditHealth(item.health_status);
    setEditNotes(item.notes || "");
  }

  function handleEditSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!editingItem) return;
    updateFishBatch(editingItem.id, {
      species: editSpecies.trim() || editingItem.species,
      batch_code: editBatchCode.trim() || editingItem.batch_code,
      quantity: Math.max(0, Number(editQuantity) || 0),
      avg_weight_g: Math.max(0.5, Number(editWeightG) || 1),
      stage: editStage,
      health_status: editHealth,
      notes: editNotes.trim()
    });
    setEditingItem(null);
  }

  return (
    <div className="mt-2 space-y-5 sm:mt-4 sm:space-y-6">
      {/* 4 Summary KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <Metric
          title="Total Live Fish"
          value={String(totalLiveFish)}
          unit="fish"
          subValue={`${inventoryList.length} Batch(es)`}
          icon={Fish}
          statusOk={totalLiveFish > 0}
          note="Total living fish stocked in pond"
        />
        <Metric
          title="Estimated Biomass"
          value={(totalBiomassG / 1000).toFixed(2)}
          unit="kg"
          subValue={`${Math.round(totalBiomassG)} g`}
          icon={Layers}
          tone="emerald"
          statusOk={true}
          note={`Suggested daily feed: ${Math.max(5, Math.round(totalBiomassG * 0.03))} g/day`}
        />
        <Metric
          title="Survival Rate"
          value={survivalRatePct}
          unit="%"
          subValue={`Losses: ${totalMortality}`}
          icon={ShieldCheck}
          tone="blue"
          statusOk={Number(survivalRatePct) >= 90}
          note="Percentage of initial stocked fish alive"
        />
        <Metric
          title="Stocking Density"
          value={(totalLiveFish / Math.max(1, pondVolumeLiters)).toFixed(2)}
          unit="fish/L"
          subValue={`${pondVolumeLiters} L Tank`}
          icon={Droplets}
          tone="amber"
          statusOk={totalLiveFish / Math.max(1, pondVolumeLiters) <= 0.8}
          note={
            totalLiveFish / Math.max(1, pondVolumeLiters) <= 0.8
              ? `Balanced population load for ${pondVolumeLiters} L tank`
              : `High stocking load for ${pondVolumeLiters} L tank — ensure strong aeration`
          }
        />
      </div>

      {/* Active Fish Stock Inventory Table with "+ Add Fish Batch" Modal Trigger */}
      <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-soft md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-base font-bold text-slate-800">Active Fish Stock Inventory</h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Manage fish batches, update live counts, or filter by stage
            </p>
          </div>

          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
            <input
              type="text"
              placeholder="Search species or batch..."
              value={invSearch}
              onChange={e => setInvSearch(e.target.value)}
              className="w-full min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-ocean-500 sm:w-auto sm:flex-initial"
            />
            <select
              value={invStageFilter}
              onChange={e => setInvStageFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 outline-none focus:border-ocean-500"
            >
              <option value="ALL">All Stages</option>
              <option value="FINGERLING">Fingerling</option>
              <option value="JUVENILE">Juvenile</option>
              <option value="ADULT">Adult</option>
              <option value="BROODSTOCK">Broodstock</option>
            </select>
            <button
              type="button"
              onClick={() => openAddModal("scan")}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-ocean-600 bg-ocean-50 px-3.5 py-2 text-xs font-semibold text-ocean-900 shadow-sm transition hover:bg-ocean-100 sm:flex-initial"
            >
              <ScanLine size={15} /> Scan Fish
            </button>
            <button
              type="button"
              onClick={() => openAddModal("manual")}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-ocean-900 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-ocean-800 sm:flex-initial"
            >
              <Plus size={15} /> Add Fish Batch
            </button>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400">
                <th className="pb-3 font-semibold">Species & Notes</th>
                <th className="pb-3 font-semibold">Batch Code</th>
                <th className="pb-3 font-semibold">Stage</th>
                <th className="pb-3 font-semibold">Live Count</th>
                <th className="pb-3 font-semibold">Avg Weight / Biomass</th>
                <th className="pb-3 font-semibold">Mortality</th>
                <th className="pb-3 font-semibold">Health</th>
                <th className="pb-3 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredInventory.length > 0 ? (
                filteredInventory.map(item => {
                  const biomassG = Number(item.quantity || 0) * Number(item.avg_weight_g || 0);
                  const rowBusy = busy === `inv-${item.id}` || busy === `inv-del-${item.id}`;
                  return (
                    <tr key={item.id} className={rowBusy ? "opacity-60" : ""}>
                      <td className="py-3.5 pr-3">
                        <div className="font-semibold text-slate-800">{item.species}</div>
                        {item.notes && <div className="mt-0.5 text-[11px] text-slate-400">{item.notes}</div>}
                      </td>
                      <td className="py-3.5">
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-700">
                          {item.batch_code}
                        </span>
                      </td>
                      <td className="py-3.5">{item.stage}</td>
                      <td className="py-3.5">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={rowBusy || Number(item.quantity) <= 0}
                            title="Decrease live count by 1 and add 1 to mortality"
                            onClick={() =>
                              updateFishBatch(item.id, {
                                quantity: Math.max(0, Number(item.quantity) - 1),
                                mortality_count:
                                  Number(item.quantity) > 0
                                    ? Number(item.mortality_count || 0) + 1
                                    : Number(item.mortality_count || 0)
                              })
                            }
                            className="h-6 w-6 rounded bg-slate-100 font-bold text-slate-600 hover:bg-slate-200 disabled:opacity-40"
                          >
                            -
                          </button>
                          <span className="min-w-[28px] text-center text-sm font-bold text-slate-800">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            disabled={rowBusy}
                            title="Increase live count by 1 (and reduce mortality if > 0)"
                            onClick={() =>
                              updateFishBatch(item.id, {
                                quantity: Number(item.quantity) + 1,
                                mortality_count: Math.max(0, Number(item.mortality_count || 0) - 1)
                              })
                            }
                            className="h-6 w-6 rounded bg-slate-100 font-bold text-slate-600 hover:bg-slate-200 disabled:opacity-40"
                          >
                            +
                          </button>
                        </div>
                      </td>
                      <td className="py-3.5">
                        <div className="font-semibold">{Number(item.avg_weight_g).toFixed(1)} g</div>
                        <div className="text-[11px] text-slate-400">{Math.round(biomassG)} g total</div>
                      </td>
                      <td className="py-3.5">
                        <span
                          className={`inline-flex min-w-[28px] items-center justify-center rounded-md px-2 py-0.5 text-xs font-bold ${
                            Number(item.mortality_count || 0) > 0
                              ? "bg-rose-50 text-rose-600"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {item.mortality_count || 0}
                        </span>
                      </td>
                      <td className="py-3.5">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                            item.health_status === "Healthy"
                              ? "bg-emerald-50 text-emerald-700"
                              : item.health_status === "Stressed"
                              ? "bg-rose-50 text-rose-700"
                              : "bg-amber-50 text-amber-700"
                          }`}
                        >
                          {item.health_status}
                        </span>
                      </td>
                      <td className="py-3.5 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            disabled={rowBusy}
                            onClick={() => openEditModal(item)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                          >
                            <Pencil size={11} /> Edit
                          </button>
                          <button
                            type="button"
                            disabled={rowBusy}
                            onClick={() => deleteFishBatch(item.id)}
                            className="rounded-lg border border-rose-200 px-2.5 py-1 text-[11px] font-semibold text-rose-600 hover:bg-rose-50 disabled:opacity-40"
                          >
                            Remove
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    No fish batches in inventory yet. Click <strong>+ Add Fish Batch</strong> above to add one.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Clean Popup Modal for Scanning or Manually Adding a New Fish Batch */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/45 p-3 backdrop-blur-xs sm:p-4">
          <div className="my-auto max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-100 bg-white p-5 shadow-xl sm:p-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-800">
                  {modalTab === "scan" ? "Scan & Identify Fish Species" : "Add New Fish Batch"}
                </h3>
                <p className="text-xs text-slate-400">
                  {modalTab === "scan"
                    ? "Scan with camera or upload a photo to auto-fill species info via Wikipedia"
                    : "Review auto-filled details or enter fish stock information manually"}
                </p>
              </div>
              <button
                type="button"
                onClick={closeAddModal}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X size={18} />
              </button>
            </div>

            {/* 2-Tab Mode Switcher: Scan Fish vs. Manual Entry */}
            <div className="mt-4 grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setModalTab("scan")}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
                  modalTab === "scan"
                    ? "bg-white text-ocean-900 shadow-sm"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                <ScanLine size={14} /> Scan Fish (Auto-Fill)
              </button>
              <button
                type="button"
                onClick={() => {
                  stopScannerCamera();
                  setModalTab("manual");
                }}
                className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
                  modalTab === "manual"
                    ? "bg-white text-ocean-900 shadow-sm"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                <Pencil size={14} /> Manual Entry
              </button>
            </div>

            {/* ==================== TAB 1: SCAN FISH (CAMERA / PHOTO + WIKIPEDIA API) ==================== */}
            {modalTab === "scan" && (
              <div className="mt-4 space-y-4">
                {/* Camera / Photo Preview Area (Supports Drag & Drop Auto-Scan) */}
                <div
                  onDragOver={e => e.preventDefault()}
                  onDrop={handleDropPhoto}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-950"
                >
                  {scanCamActive ? (
                    <div className="relative">
                      <video
                        ref={scanVideoRef}
                        playsInline
                        muted
                        className="h-56 w-full object-cover sm:h-64"
                      />
                      {/* Framing Guide Box */}
                      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                        <div className="h-36 w-56 rounded-2xl border-2 border-dashed border-emerald-400/90 shadow-[0_0_0_9999px_rgba(0,0,0,0.28)]" />
                      </div>
                      <div className="absolute bottom-3 inset-x-3 flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={captureFromCameraAndScan}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-white shadow-lg hover:bg-emerald-600"
                        >
                          <Camera size={15} /> Capture & Identify Fish
                        </button>
                        <button
                          type="button"
                          onClick={stopScannerCamera}
                          className="rounded-xl bg-slate-900/80 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : capturedPreviewUrl ? (
                    <div className="relative">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={capturedPreviewUrl}
                        alt="Scanned fish preview"
                        className="h-52 w-full bg-slate-900 object-contain sm:h-60"
                      />
                      <div className="absolute right-2.5 top-2.5 flex gap-1.5">
                        <button
                          type="button"
                          onClick={startScannerCamera}
                          className="rounded-lg bg-slate-900/80 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-slate-800"
                        >
                          Retake
                        </button>
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="rounded-lg bg-slate-900/80 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-slate-800"
                        >
                          New Photo
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center px-5 py-8 text-center">
                      <div className="mb-3 rounded-2xl bg-white/10 p-3.5 text-teal-300">
                        <ScanLine size={28} />
                      </div>
                      <p className="text-sm font-semibold text-white">Scan or Drop a Fish Photo to Auto-Fill</p>
                      <p className="mt-1 max-w-sm text-xs text-slate-400">
                        Upload, drag &amp; drop, or capture a photo — AI automatically identifies the species, counts how many fish are in the photo, and fills the form.
                      </p>
                      <div className="mt-4 flex flex-wrap justify-center gap-2">
                        <button
                          type="button"
                          onClick={startScannerCamera}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                        >
                          <Camera size={14} /> Open Camera
                        </button>
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-4 py-2 text-xs font-semibold text-white hover:bg-white/25"
                        >
                          <Upload size={14} /> Upload Fish Photo
                        </button>
                      </div>
                    </div>
                  )}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </div>

                {scanCamError && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-800">
                    {scanCamError}
                  </div>
                )}

                {/* Live Fish Species Search (35,000+ Fish Taxa + Wikipedia Auto-Fill) */}
                <div className="relative">
                  <form onSubmit={handleWikiSearchSubmit} className="flex gap-2">
                    <div className="relative flex-1">
                      <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
                      <input
                        type="text"
                        value={wikiSearchInput}
                        onChange={e => setWikiSearchInput(e.target.value)}
                        placeholder="Search any fish species (e.g. Betta, Arowana, Flowerhorn, Koi, Bangus)..."
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-8 pr-3 text-xs outline-none focus:border-ocean-500"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={wikiLoading}
                      className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                    >
                      {wikiLoading ? "Searching…" : "Lookup"}
                    </button>
                  </form>

                  {/* Live Fish Autocomplete Results */}
                  {fishSuggestions.length > 0 && (
                    <div className="mt-1.5 divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-md">
                      {fishSuggestions.map(s => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => {
                            setWikiSearchInput(s.commonName);
                            setFishSuggestions([]);
                            lookupWikiAndApply(s.wikiQuery, null, false);
                          }}
                          className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-xs transition hover:bg-ocean-50/70"
                        >
                          {s.thumbnailUrl ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              src={s.thumbnailUrl}
                              alt={s.commonName}
                              className="h-8 w-8 shrink-0 rounded-lg object-cover"
                            />
                          ) : (
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-400">
                              <Fish size={14} />
                            </div>
                          )}
                          <div className="min-w-0 flex-1">
                            <div className="truncate font-semibold text-slate-800">{s.commonName}</div>
                            <div className="truncate text-[11px] italic text-slate-400">{s.scientificName}</div>
                          </div>
                          <span className="shrink-0 text-[10px] font-semibold text-ocean-700">Auto-Fill →</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Scanning / Loading Status */}
                {(scanning || wikiLoading) && (
                  <div className="flex items-center gap-2 rounded-xl border border-ocean-100 bg-ocean-50/70 px-3.5 py-2.5 text-xs font-medium text-ocean-900">
                    <Loader2 size={14} className="animate-spin" />
                    <span>{scanStatusMsg || "Identifying fish species..."}</span>
                  </div>
                )}

                {/* AI Scan Result Banner (Species + Auto Fish Counter + Quick Count Adjust) */}
                {scanResult && !scanning && scanResult.recognized && (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 size={16} className="text-emerald-600" />
                        <span className="text-xs font-bold text-slate-800">
                          Detected: {wikiSummary?.title || scanResult.detectedName}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <div className="inline-flex items-center gap-1 rounded-full bg-ocean-900 px-1.5 py-0.5 text-[10px] font-bold text-white">
                          <button
                            type="button"
                            onClick={() => {
                              const next = Math.max(1, (Number(invQuantity) || scanResult.fishCount) - 1);
                              setInvQuantity(String(next));
                              setScanResult(prev => (prev ? { ...prev, fishCount: next } : prev));
                            }}
                            className="flex h-4 w-4 items-center justify-center rounded-full bg-white/15 hover:bg-white/30"
                            title="Decrease count by 1"
                          >
                            -
                          </button>
                          <span className="px-1">Count: {invQuantity || scanResult.fishCount} Fish</span>
                          <button
                            type="button"
                            onClick={() => {
                              const next = (Number(invQuantity) || scanResult.fishCount) + 1;
                              setInvQuantity(String(next));
                              setScanResult(prev => (prev ? { ...prev, fishCount: next } : prev));
                            }}
                            className="flex h-4 w-4 items-center justify-center rounded-full bg-white/15 hover:bg-white/30"
                            title="Increase count by 1"
                          >
                            +
                          </button>
                        </div>
                        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                          {scanResult.confidencePct}% Match
                        </span>
                      </div>
                    </div>
                    <div className="mt-1 text-[11px] text-slate-500">
                      {scanResult.sourceLabel} · Quantity ({invQuantity || scanResult.fishCount}), weight (~{scanResult.defaultWeightG}g), and species info auto-filled!
                    </div>
                    {scanResult.imageQuality === "blurry" && (
                      <div className="mt-2 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-[11px] text-amber-800">
                        Photo looks blurry — hold steady and click <strong>Retake</strong> for a sharper count, or adjust with <strong>- / +</strong> above.
                      </div>
                    )}
                  </div>
                )}

                {/* Honest Unrecognized / Retry Banner */}
                {scanResult && !scanning && !scanResult.recognized && !wikiSummary && (
                  <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-amber-200 bg-amber-50/80 p-3.5 text-xs text-amber-900">
                    <div className="min-w-0 flex-1">
                      <div className="font-bold">Could not auto-confirm this exact fish species</div>
                      <p className="mt-1 text-[11px] leading-4 text-amber-800/90">
                        {scanResult.reason}
                      </p>
                    </div>
                    {capturedPreviewUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          const img = new Image();
                          img.onload = () => runIdentificationOnElement(img, capturedPreviewUrl);
                          img.src = capturedPreviewUrl;
                        }}
                        className="shrink-0 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-amber-700"
                      >
                        Retry Scan
                      </button>
                    )}
                  </div>
                )}

                {/* Wikipedia Summary Card */}
                {wikiSummary && !wikiLoading && (
                  <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5">
                    <div className="flex gap-3">
                      {wikiSummary.thumbnailUrl && (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={wikiSummary.thumbnailUrl}
                          alt={wikiSummary.title}
                          className="h-16 w-20 shrink-0 rounded-xl bg-white object-cover shadow-xs"
                        />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-sm font-bold text-slate-800">{wikiSummary.title}</span>
                          {wikiSummary.pageUrl && (
                            <a
                              href={wikiSummary.pageUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold text-ocean-700 hover:underline"
                            >
                              Wikipedia <ExternalLink size={11} />
                            </a>
                          )}
                        </div>
                        <div className="text-[11px] font-medium text-ocean-700">{wikiSummary.description}</div>
                        <p className="mt-1 line-clamp-3 text-[11px] leading-4 text-slate-500">
                          {wikiSummary.extract}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Action Footer for Scan Tab */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      stopScannerCamera();
                      setModalTab("manual");
                    }}
                    className="rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Fill Manually Instead
                  </button>
                  <button
                    type="button"
                    disabled={!wikiSummary && !scanResult?.recognized}
                    onClick={() => {
                      stopScannerCamera();
                      setModalTab("manual");
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-ocean-900 px-5 py-2 text-xs font-semibold text-white hover:bg-ocean-800 disabled:opacity-40"
                  >
                    <Sparkles size={14} /> Continue with Auto-Filled Info →
                  </button>
                </div>
              </div>
            )}

            {/* ==================== TAB 2: MANUAL / AUTO-FILLED FORM ==================== */}
            {modalTab === "manual" && (
              <form onSubmit={handleAddSubmit} className="mt-4 space-y-4">
                {/* Auto-filled Wikipedia Preview Banner if populated */}
                {wikiSummary && (
                  <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5">
                    {wikiSummary.thumbnailUrl && (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={wikiSummary.thumbnailUrl}
                        alt={wikiSummary.title}
                        className="h-10 w-12 shrink-0 rounded-lg object-cover"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800">
                        <Sparkles size={12} /> Auto-Filled from Wikipedia: {wikiSummary.title}
                      </div>
                      <div className="truncate text-[11px] text-emerald-700/80">{wikiSummary.description}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        resetScannerState();
                        setModalTab("scan");
                      }}
                      className="shrink-0 rounded-lg bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-100"
                    >
                      Rescan
                    </button>
                  </div>
                )}

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-semibold text-slate-600">Species Name</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        required
                        value={invSpecies}
                        onChange={e => setInvSpecies(e.target.value)}
                        placeholder="Enter any fish species (e.g. Arowana, Clownfish, Koi, Tilapia)..."
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs outline-none focus:border-ocean-500"
                      />
                      <button
                        type="button"
                        disabled={wikiLoading || !invSpecies.trim()}
                        onClick={() => lookupWikiAndApply(invSpecies, null, false)}
                        title="Fetch summary & notes from Wikipedia API"
                        className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-ocean-200 bg-ocean-50 px-3 py-2 text-xs font-semibold text-ocean-900 hover:bg-ocean-100 disabled:opacity-40"
                      >
                        {wikiLoading ? <Loader2 size={13} className="animate-spin" /> : <Search size={13} />}
                        Wiki Fill
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600">Batch Code</label>
                    <input
                      type="text"
                      value={invBatchCode}
                      onChange={e => setInvBatchCode(e.target.value)}
                      placeholder="BATCH-2026-T2"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs outline-none focus:border-ocean-500"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600">Growth Stage</label>
                    <select
                      value={invStage}
                      onChange={e => setInvStage(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs text-slate-700 outline-none focus:border-ocean-500"
                    >
                      <option value="Fingerling">Fingerling</option>
                      <option value="Juvenile">Juvenile</option>
                      <option value="Adult">Adult</option>
                      <option value="Broodstock">Broodstock</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600">Quantity (Fish)</label>
                    <input
                      type="number"
                      min="1"
                      required
                      value={invQuantity}
                      onChange={e => setInvQuantity(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs outline-none focus:border-ocean-500"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600">Average Weight (grams)</label>
                    <input
                      type="number"
                      min="0.5"
                      step="0.5"
                      required
                      value={invWeightG}
                      onChange={e => setInvWeightG(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs outline-none focus:border-ocean-500"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600">Health Status</label>
                    <select
                      value={invHealth}
                      onChange={e => setInvHealth(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs text-slate-700 outline-none focus:border-ocean-500"
                    >
                      <option value="Healthy">Healthy</option>
                      <option value="Under Observation">Under Observation</option>
                      <option value="Stressed">Stressed</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600">Notes (Auto-filled or Manual)</label>
                    <input
                      type="text"
                      value={invNotes}
                      onChange={e => setInvNotes(e.target.value)}
                      placeholder="e.g. Fed 2x daily"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs outline-none focus:border-ocean-500"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    onClick={closeAddModal}
                    className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={busy === "inventory-add"}
                    className="rounded-xl bg-ocean-900 px-5 py-2 text-xs font-semibold text-white hover:bg-ocean-800 disabled:opacity-50"
                  >
                    {busy === "inventory-add" ? "Saving…" : "Save Fish Batch"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Clean Popup Modal for Editing an Existing Fish Batch */}
      {editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/45 p-3 backdrop-blur-xs sm:p-4">
          <div className="my-auto max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-100 bg-white p-5 shadow-xl sm:p-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-800">Edit Fish Batch</h3>
                <p className="text-xs text-slate-400">Update batch details, growth stage, weight, or health status</p>
              </div>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="mt-4 space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Species Name</label>
                  <input
                    type="text"
                    required
                    value={editSpecies}
                    onChange={e => setEditSpecies(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs outline-none focus:border-ocean-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Batch Code</label>
                  <input
                    type="text"
                    required
                    value={editBatchCode}
                    onChange={e => setEditBatchCode(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs outline-none focus:border-ocean-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Growth Stage</label>
                  <select
                    value={editStage}
                    onChange={e => setEditStage(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs text-slate-700 outline-none focus:border-ocean-500"
                  >
                    <option value="Fingerling">Fingerling</option>
                    <option value="Juvenile">Juvenile</option>
                    <option value="Adult">Adult</option>
                    <option value="Broodstock">Broodstock</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Live Count (Fish)</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={editQuantity}
                    onChange={e => setEditQuantity(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs outline-none focus:border-ocean-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Average Weight (grams)</label>
                  <input
                    type="number"
                    min="0.5"
                    step="0.5"
                    required
                    value={editWeightG}
                    onChange={e => setEditWeightG(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs outline-none focus:border-ocean-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Health Status</label>
                  <select
                    value={editHealth}
                    onChange={e => setEditHealth(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs text-slate-700 outline-none focus:border-ocean-500"
                  >
                    <option value="Healthy">Healthy</option>
                    <option value="Under Observation">Under Observation</option>
                    <option value="Stressed">Stressed</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">Notes</label>
                  <input
                    type="text"
                    value={editNotes}
                    onChange={e => setEditNotes(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs outline-none focus:border-ocean-500"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-ocean-900 px-5 py-2 text-xs font-semibold text-white hover:bg-ocean-800"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
