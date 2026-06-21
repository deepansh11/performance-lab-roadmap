import { useState, useRef } from "react";
import { Check, ChevronDown, ChevronRight, Flame, Trash2, RotateCcw, Download, Upload } from "lucide-react";
import {
  PROGRESS_KEY,
  LOG_KEY,
  loadJSON,
  saveJSON,
  buildBackup,
  parseBackup,
} from "./lib/storage.js";

const COLORS = {
  bg: "#0B0E0C",
  surface: "#12161A",
  surface2: "#191F1B",
  border: "#262C27",
  borderActive: "#3A4239",
  textPrimary: "#ECF1ED",
  textSecondary: "#9AA39C",
  textTertiary: "#5F6863",
  accent: "#5EE08F",
  accentDim: "rgba(94,224,143,0.10)",
  accentBorder: "rgba(94,224,143,0.35)",
  current: "#E8B563",
  currentDim: "rgba(232,181,99,0.10)",
  currentBorder: "rgba(232,181,99,0.45)",
};

const FONT_MONO = "'JetBrains Mono', ui-monospace, 'SF Mono', Menlo, Consolas, monospace";
const FONT_SANS = "'Inter', -apple-system, 'Segoe UI', system-ui, sans-serif";

const PHASES = [
  {
    id: "p1", num: "01", title: "Modern C++", tag: "// becoming fluent before becoming fast",
    weeks: [
      { id: "w1", title: "Foundations", topics: ["Variables", "Types", "Functions", "References", "Pointers"], project: "Mini Calculator", resources: [{ t: "A Tour of C++ — ch.1–4 (The Basics)" }, { t: "The Cherno — C++ Series", u: "https://www.youtube.com/playlist?list=PLlrATfBNZ98dudnM48yfGUldqGD0S4FFb" }, { t: "Exercism — C++ track", u: "https://exercism.org/tracks/cpp" }] },
      { id: "w2", title: "Object Orientation", topics: ["Classes", "Objects", "Constructors", "Destructors"], project: "Student Management System", resources: [{ t: "A Tour of C++ — ch.5 (Classes), ch.6 (Essential Operations)" }, { t: "The Cherno — Classes & OOP videos", u: "https://www.youtube.com/playlist?list=PLlrATfBNZ98dudnM48yfGUldqGD0S4FFb" }] },
      { id: "w3", title: "Containers & Smart Pointers", topics: ["Vectors", "Maps", "Smart Pointers"], project: "Todo CLI", resources: [{ t: "A Tour of C++ — ch.11–12 (Containers, Algorithms)" }, { t: "Effective Modern C++ — ch.4 (Smart Pointers)" }, { t: "Exercism — C++ track", u: "https://exercism.org/tracks/cpp" }] },
      { id: "w4", title: "Generic & Functional C++", topics: ["Templates", "Lambdas", "STL Algorithms"], project: "File Search Tool", resources: [{ t: "A Tour of C++ — ch.7 (Templates)" }, { t: "Effective Modern C++ — ch.6 (Lambda Expressions)" }] },
      { id: "w5", title: "Memory Model", topics: ["Heap", "Stack", "RAII"], project: "Memory Visualizer", resources: [{ t: "Effective Modern C++ — Items 18–22 (smart ptrs / RAII)" }, { t: "CS:APP — ch.9 (Virtual Memory) overview" }, { t: "The Cherno — Memory / lifetime videos", u: "https://www.youtube.com/playlist?list=PLlrATfBNZ98dudnM48yfGUldqGD0S4FFb" }] },
      { id: "w6", title: "Consolidation", topics: ["Review weeks 1-5"], project: "CLI Password Manager", resources: [{ t: "Effective Modern C++ — review flagged items" }, { t: "LeetCode — Easy set (light, not obsessive)", u: "https://leetcode.com/" }] },
    ],
  },
  {
    id: "p2", num: "02", title: "Systems Programming", tag: "// where performance actually comes from",
    weeks: [
      { id: "w7", title: "Concurrency Primitives", topics: ["Threads", "Mutex", "Locks", "Condition Variables", "Atomics"], project: "Parallel Image Blur", resources: [{ t: "C++ Concurrency in Action — ch.2–5" }, { t: "OSTEP — Concurrency chapters (free)", u: "https://pages.cs.wisc.edu/~remzi/OSTEP/" }] },
      { id: "w8", title: "Concurrency Patterns", topics: ["Producer-Consumer", "Thread Pool"], project: "Task Scheduler", resources: [{ t: "C++ Concurrency in Action — ch.6, 9 (queues, thread pools)" }] },
      { id: "w9", title: "Hardware Awareness", topics: ["CPU Cache", "Memory Layout", "False Sharing"], project: "Benchmark Cache Performance", resources: [{ t: "CS:APP — ch.6 (The Memory Hierarchy)" }, { t: "CMU 15-213 — Cache & memory lectures", u: "https://www.cs.cmu.edu/~213/" }, { t: "Onur Mutlu — Caches & Memory (ETH)", u: "https://www.youtube.com/c/OnurMutluLectures" }] },
      { id: "w10", title: "SIMD", topics: ["Vectorization", "Intrinsics basics"], project: "Fast Matrix Multiply", resources: [{ t: "Computer Organization & Design — Data-Level Parallelism / SIMD" }, { t: "Onur Mutlu — SIMD & Vector Processing", u: "https://www.youtube.com/c/OnurMutluLectures" }, { t: "Compiler Explorer (Godbolt) — inspect vectorization", u: "https://godbolt.org/" }] },
      { id: "w11", title: "Measurement", topics: ["Profiling", "Benchmarking"], project: "Performance Analyzer", resources: [{ t: "perf (Linux) — sampling & counters" }, { t: "Valgrind — callgrind / cachegrind" }, { t: "Compiler Explorer (Godbolt)", u: "https://godbolt.org/" }] },
      { id: "w12", title: "Consolidation", topics: ["Review weeks 7-11"], project: "Parallel File Indexer", resources: [{ t: "CS:APP — revisit ch.5–6 (Optimization, Memory)" }, { t: "Algorithm Design (Kleinberg–Tardos) — ch.1–2 (algorithmic thinking)" }] },
    ],
  },
  {
    id: "p3", num: "03", title: "CUDA Begins", tag: "// your GPU, finally put to work",
    weeks: [
      { id: "w13", title: "Setup", topics: ["CUDA Toolkit", "Nsight", "Build tooling"], project: "Hello GPU", resources: [{ t: "CUDA C++ Programming Guide — Intro & Setup", u: "https://docs.nvidia.com/cuda/cuda-c-programming-guide/" }, { t: "NVIDIA DLI — Fundamentals of Accelerated Computing (CUDA)", u: "https://www.nvidia.com/en-us/training/" }, { t: "CMake Tutorial", u: "https://cmake.org/cmake/help/latest/guide/tutorial/" }, { t: "The Linux Command Line (W. Shotts)", u: "https://linuxcommand.org/tlcl.php" }] },
      { id: "w14", title: "First Kernel", topics: ["Threads, blocks, grids"], project: "Vector Addition", resources: [{ t: "PMPP — ch.1–3 (Data parallelism, CUDA kernels)" }, { t: "CUDA by Example — ch.3–4" }] },
      { id: "w15", title: "2D Indexing", topics: ["2D thread indexing"], project: "Matrix Addition", resources: [{ t: "PMPP — ch.3 (Multidimensional grids & data)" }, { t: "CUDA by Example — ch.4 (2D blocks)" }] },
      { id: "w16", title: "Reduction", topics: ["Parallel reduction patterns"], project: "Reduction Kernel", resources: [{ t: "PMPP — ch.10 (Reduction)" }, { t: "NVIDIA Developer Blog — reduction patterns", u: "https://developer.nvidia.com/blog" }] },
      { id: "w17", title: "Shared Memory", topics: ["Tiling", "Shared memory"], project: "Shared-Memory Matmul", resources: [{ t: "PMPP — ch.4–5 (Memory & tiled matrix multiply)" }, { t: "CUDA by Example — ch.5 (Shared memory)" }] },
      { id: "w18", title: "Streams", topics: ["CUDA streams", "Async overlap"], project: "Multi-Stream Pipeline", resources: [{ t: "PMPP — ch.20 (Streams & asynchronous execution)" }, { t: "CUDA by Example — ch.10 (Streams)" }] },
      { id: "w19", title: "Image Blur (GPU)", topics: ["2D kernels on real data"], project: "GPU Image Blur", resources: [{ t: "PMPP — ch.7 (Convolution)" }, { t: "NVIDIA Developer Blog — image processing kernels", u: "https://developer.nvidia.com/blog" }] },
      { id: "w20", title: "Convolution", topics: ["General convolution kernel"], project: "GPU Convolution Filter", resources: [{ t: "PMPP — ch.7 (Convolution) + constant/texture memory" }, { t: "CUDA C++ Programming Guide — memory types", u: "https://docs.nvidia.com/cuda/cuda-c-programming-guide/" }] },
    ],
  },
  {
    id: "p4", num: "04", title: "Real GPU Engineering", tag: "// bigger builds, fewer exercises",
    weeks: [
      { id: "w21", title: "Image Processing Library — Design", topics: ["API design", "Reusable kernel architecture"], project: "Image Processing Library (scaffold)", resources: [{ t: "PMPP — revisit ch.4–7 (memory, tiling, convolution)" }, { t: "Nsight Compute — kernel profiling tutorials", u: "https://developer.nvidia.com/nsight-compute" }] },
      { id: "w22", title: "Image Processing Library — Build", topics: ["Integrate blur + convolution", "Benchmark"], project: "Image Processing Library (complete)", resources: [{ t: "NVIDIA Developer Blog — memory coalescing & optimization", u: "https://developer.nvidia.com/blog" }, { t: "Nsight Systems — timeline profiling", u: "https://developer.nvidia.com/nsight-systems" }] },
      { id: "w23", title: "Particle Simulation — Core", topics: ["GPU particle update kernel", "Basic physics step"], project: "Particle Simulation (core loop)", resources: [{ t: "PMPP — ch.9 (Parallel computation patterns)" }, { t: "GPU Optimization — memory coalescing (NVIDIA blog)", u: "https://developer.nvidia.com/blog" }] },
      { id: "w24", title: "Particle Simulation — Polish", topics: ["Collisions", "Visualization"], project: "Particle Simulation (polished)", resources: [{ t: "NVIDIA GTC talks — simulation & performance", u: "https://www.nvidia.com/gtc/" }, { t: "Nsight Compute — occupancy analysis", u: "https://developer.nvidia.com/nsight-compute" }] },
      { id: "w25", title: "Physics Engine — Core", topics: ["Rigid body basics", "Integration"], project: "Physics Engine (core)", resources: [{ t: "PMPP — ch.8–9 (stencil & parallel patterns)" }, { t: "GPU Optimization — warp divergence (NVIDIA blog)", u: "https://developer.nvidia.com/blog" }] },
      { id: "w26", title: "Physics Engine — Collisions", topics: ["Collision detection"], project: "Physics Engine (collisions)", resources: [{ t: "PMPP — spatial partitioning / binning patterns" }, { t: "Nsight Compute — register pressure analysis", u: "https://developer.nvidia.com/nsight-compute" }] },
      { id: "w27", title: "Physics Engine — Tuning", topics: ["Stability", "Benchmarks"], project: "Physics Engine (polished)", resources: [{ t: "NVIDIA GTC talks — performance tuning", u: "https://www.nvidia.com/gtc/" }, { t: "Nsight Systems + Nsight Compute", u: "https://developer.nvidia.com/nsight-compute" }] },
      { id: "w28", title: "Ray Tracer — Core", topics: ["Ray-sphere intersection", "Camera"], project: "Ray Tracer (core)", resources: [{ t: "Ray Tracing in One Weekend", u: "https://raytracing.github.io/" }] },
      { id: "w29", title: "Ray Tracer — Shading", topics: ["Shading", "Shadows"], project: "Ray Tracer (shading)", resources: [{ t: "Ray Tracing: The Next Week", u: "https://raytracing.github.io/" }] },
      { id: "w30", title: "Ray Tracer — Optimization", topics: ["Performance", "BVH basics"], project: "Ray Tracer (optimized)", resources: [{ t: "Ray Tracing: The Rest of Your Life", u: "https://raytracing.github.io/" }, { t: "Nsight Compute — kernel optimization", u: "https://developer.nvidia.com/nsight-compute" }] },
      { id: "w31", title: "Mandelbrot Renderer — Core", topics: ["Real-time fractal kernel"], project: "Mandelbrot Renderer (core)", resources: [{ t: "GPU Optimization — occupancy & ILP (NVIDIA blog)", u: "https://developer.nvidia.com/blog" }] },
      { id: "w32", title: "Mandelbrot Renderer — Interactive", topics: ["Zoom/pan", "Performance polish"], project: "Mandelbrot Renderer (interactive)", resources: [{ t: "NVIDIA GTC talks — real-time rendering", u: "https://www.nvidia.com/gtc/" }, { t: "Nsight Systems — frame timing", u: "https://developer.nvidia.com/nsight-systems" }] },
    ],
  },
  {
    id: "p5", num: "05", title: "Portfolio", tag: "// proof, not promises",
    weeks: [
      { id: "w33", title: "Document — Early Repos", topics: ["Write-ups"], project: "Modern C++ Utilities + Thread Pool Library", resources: [{ t: "Pro Git — clean history & READMEs", u: "https://git-scm.com/book/en/v2" }] },
      { id: "w34", title: "Document — CUDA Basics", topics: ["Write-ups"], project: "Benchmark Framework + CUDA Matrix Multiplication", resources: [{ t: "Pro Git — branching & tags", u: "https://git-scm.com/book/en/v2" }, { t: "Build in public — short milestone write-ups" }] },
      { id: "w35", title: "Document — GPU Systems", topics: ["Write-ups"], project: "Image Processing Engine + GPU Physics Simulation", resources: [{ t: "NVIDIA Developer Blog — performance write-up style", u: "https://developer.nvidia.com/blog" }] },
      { id: "w36", title: "Document — Renderers", topics: ["Write-ups"], project: "Ray Tracer + Mandelbrot Renderer", resources: [{ t: "Ray Tracing series — credit & method notes", u: "https://raytracing.github.io/" }] },
      { id: "w37", title: "Real-Time Video Pipeline — Core", topics: ["Color space conversion", "Parallel pixel kernels", "Latency vs throughput"], project: "Real-Time Video Filter Pipeline (core)", resources: [{ t: "NVIDIA Developer Blog — video / image pipelines", u: "https://developer.nvidia.com/blog" }, { t: "TensorRT / cuBLAS docs — overview", u: "https://docs.nvidia.com/deeplearning/tensorrt/" }] },
      { id: "w38", title: "Real-Time Video Pipeline — Benchmark", topics: ["CPU (OpenCV) vs GPU benchmark", "Demo polish"], project: "Real-Time Video Filter Pipeline (benchmarked + demo)", resources: [{ t: "Nsight Systems — latency vs throughput profiling", u: "https://developer.nvidia.com/nsight-systems" }] },
      { id: "w39", title: "Neural Network From Scratch — Forward/Backward", topics: ["Backpropagation math", "Custom CUDA matmul/ReLU/softmax kernels"], project: "Neural Network From Scratch (forward + backward pass)", resources: [{ t: "PMPP — ch.16 (Deep learning) & matmul" }, { t: "3Blue1Brown — Neural Nets & Essence of Linear Algebra", u: "https://www.youtube.com/playlist?list=PLZHQObOWTQDPD3MizzM2xVFitgF8hE_ab" }, { t: "tiny-cuda-nn — read small parts", u: "https://github.com/NVlabs/tiny-cuda-nn" }] },
      { id: "w40", title: "Neural Network From Scratch — Train & Benchmark", topics: ["Training loop on MNIST", "Correctness + speed vs PyTorch baseline"], project: "Neural Network From Scratch (trained + benchmarked)", resources: [{ t: "cuDNN / cuBLAS — reference for baselines", u: "https://docs.nvidia.com/deeplearning/cudnn/" }, { t: "PyTorch internals — compare against baseline", u: "https://github.com/pytorch/pytorch" }] },
      { id: "w41", title: "Portfolio + Resume Pass", topics: ["Site update", "Resume", "Begin interview prep"], project: "Final portfolio pass", resources: [{ t: "Pro Git — polish all repos", u: "https://git-scm.com/book/en/v2" }, { t: "Build in public — LinkedIn / blog milestone posts" }] },
    ],
  },
];

const ALL_WEEKS = PHASES.flatMap((p) => p.weeks.map((w) => ({ ...w, phaseId: p.id, phaseTitle: p.title })));
const TOTAL = ALL_WEEKS.length;

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function firstUncompleted(completedSet) {
  return ALL_WEEKS.find((w) => !completedSet.has(w.id));
}

export default function PerformanceEngineeringTracker() {
  const [tab, setTab] = useState("today");
  // Load persisted state synchronously from localStorage so progress is present on first paint.
  const [completed, setCompleted] = useState(() => new Set(loadJSON(PROGRESS_KEY, [])));
  const [log, setLog] = useState(() => loadJSON(LOG_KEY, []));
  const [saveError, setSaveError] = useState(false);
  const [expandedPhase, setExpandedPhase] = useState(() => {
    const n = firstUncompleted(new Set(loadJSON(PROGRESS_KEY, [])));
    return n ? n.phaseId : null;
  });
  const [activeWeek, setActiveWeek] = useState(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const detailRef = useRef(null);
  const importRef = useRef(null);

  const [formDone, setFormDone] = useState(true);
  const [formTopic, setFormTopic] = useState(() => {
    const n = firstUncompleted(new Set(loadJSON(PROGRESS_KEY, [])));
    return n ? n.project : "";
  });
  const [formLearned, setFormLearned] = useState("");
  const [formConfused, setFormConfused] = useState("");
  const [formCommit, setFormCommit] = useState("");
  const [justSaved, setJustSaved] = useState(false);

  const nextWeek = firstUncompleted(completed);

  const persistProgress = (set) => {
    const ok = saveJSON(PROGRESS_KEY, Array.from(set));
    setSaveError(!ok);
  };

  const persistLog = (entries) => {
    const ok = saveJSON(LOG_KEY, entries);
    setSaveError(!ok);
  };

  const toggleWeek = (id) => {
    setCompleted((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      persistProgress(next);
      return next;
    });
  };

  const saveEntry = () => {
    const date = todayISO();
    const entry = { date, done: formDone, topic: formTopic.trim(), learned: formLearned.trim(), confused: formConfused.trim(), commitRef: formCommit.trim() };
    setLog((prev) => {
      const next = [entry, ...prev.filter((e) => e.date !== date)].sort((a, b) => b.date.localeCompare(a.date));
      persistLog(next);
      return next;
    });
    setFormLearned("");
    setFormConfused("");
    setFormCommit("");
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 2000);
  };

  const deleteEntry = (date) => {
    setLog((prev) => {
      const next = prev.filter((e) => e.date !== date);
      persistLog(next);
      return next;
    });
  };

  const resetAll = () => {
    setCompleted(new Set());
    setLog([]);
    persistProgress(new Set());
    persistLog([]);
    setConfirmReset(false);
    setActiveWeek(null);
  };

  // --- Backup: export everything to a JSON file the user can keep safe. ---
  const exportData = () => {
    try {
      const backup = buildBackup(Array.from(completed), log);
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `perfeng-backup-${todayISO()}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (e) {
      setSaveError(true);
    }
  };

  // --- Restore: load a previously exported JSON backup. ---
  const importData = (event) => {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const parsed = parseBackup(reader.result);
      if (!parsed) { setSaveError(true); return; }
      const nextSet = new Set(parsed.progress);
      const nextLog = [...parsed.log].sort((a, b) => b.date.localeCompare(a.date));
      setCompleted(nextSet);
      setLog(nextLog);
      persistProgress(nextSet);
      persistLog(nextLog);
    };
    reader.onerror = () => setSaveError(true);
    reader.readAsText(file);
    event.target.value = "";
  };

  const streak = (() => {
    let count = 0;
    for (const e of log) {
      if (e.done) count++; else break;
    }
    return count;
  })();

  const doneCount = completed.size;
  const percent = Math.round((doneCount / TOTAL) * 100);
  const todayEntry = log.find((e) => e.date === todayISO());

  const jumpToRoadmap = (weekId) => {
    const w = ALL_WEEKS.find((w) => w.id === weekId);
    if (!w) return;
    setTab("roadmap");
    setExpandedPhase(w.phaseId);
    setActiveWeek(weekId);
    setTimeout(() => detailRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 80);
  };

  const inputStyle = {
    background: COLORS.surface2,
    border: `1px solid ${COLORS.border}`,
    borderRadius: 8,
    color: COLORS.textPrimary,
    padding: "8px 10px",
    fontSize: 14,
    width: "100%",
    fontFamily: FONT_SANS,
  };

  return (
    <div style={{ background: COLORS.bg, minHeight: "100vh", fontFamily: FONT_SANS, color: COLORS.textPrimary }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&family=Inter:wght@400;500;600;700&display=swap');
        * { box-sizing: border-box; }
        textarea, input { outline: none; }
        textarea:focus, input:focus, button:focus-visible { box-shadow: 0 0 0 2px ${COLORS.accentBorder}; }
        ::placeholder { color: ${COLORS.textTertiary}; }
        @media (prefers-reduced-motion: reduce) { * { transition: none !important; animation: none !important; } }
      `}</style>

      <div className="max-w-2xl mx-auto px-4 py-6">
        {/* Header */}
        <div style={{ fontFamily: FONT_MONO, color: COLORS.textTertiary }} className="text-xs mb-3 flex items-center gap-2">
          <span style={{ color: COLORS.accent }}>$</span>
          <span>never break the streak twice</span>
        </div>
        <h1 className="text-xl font-semibold tracking-tight mb-1" style={{ fontFamily: FONT_MONO }}>
          Fuck It, Let's Do It — 30 Mins a Day
        </h1>
        <p style={{ color: COLORS.textSecondary }} className="text-sm mb-4">
          The High Performance Systems Engineer
        </p>

        {/* Tabs */}
        <div className="flex gap-1 mb-5 p-1 rounded-lg" style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}` }}>
          {[["today", "Today"], ["roadmap", "Roadmap"], ["log", "Log"]].map(([key, label]) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className="flex-1 text-sm py-2 rounded-md"
              style={{
                background: tab === key ? COLORS.surface2 : "transparent",
                color: tab === key ? COLORS.textPrimary : COLORS.textTertiary,
                fontFamily: FONT_MONO,
              }}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === "today" && (
          <div className="space-y-4">
            {/* Streak hero */}
            <div style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 12 }} className="p-5 text-center">
              <div className="flex items-center justify-center gap-2 mb-1">
                <Flame size={28} style={{ color: streak > 0 ? COLORS.current : COLORS.textTertiary }} />
                <span style={{ fontFamily: FONT_MONO }} className="text-4xl font-semibold">{streak}</span>
              </div>
              <div style={{ color: COLORS.textSecondary }} className="text-sm">day streak</div>
              <div className="flex items-center justify-between mt-4 text-xs" style={{ fontFamily: FONT_MONO, color: COLORS.textTertiary }}>
                <span>{doneCount}/{TOTAL} weeks shipped</span>
                <span>{percent}%</span>
              </div>
              <div style={{ background: COLORS.surface2, height: 5, borderRadius: 4, overflow: "hidden", marginTop: 6 }}>
                <div style={{ width: `${percent}%`, background: COLORS.accent, height: "100%", transition: "width 0.4s ease" }} />
              </div>
            </div>

            {/* Current week reference */}
            {nextWeek && (
              <button
                onClick={() => jumpToRoadmap(nextWeek.id)}
                className="w-full text-left rounded-lg p-3.5"
                style={{ background: COLORS.currentDim, border: `1px solid ${COLORS.currentBorder}` }}
              >
                <div style={{ fontFamily: FONT_MONO, color: COLORS.current, fontSize: 11 }} className="mb-1">
                  {nextWeek.phaseTitle.toUpperCase()} &middot; {nextWeek.id.toUpperCase()}
                </div>
                <div className="text-sm font-medium mb-1">{nextWeek.title}</div>
                <div style={{ color: COLORS.textSecondary }} className="text-xs">Project: {nextWeek.project}</div>
              </button>
            )}

            {/* Daily entry form */}
            <div style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 12 }} className="p-4">
              <div className="flex items-center justify-between mb-3">
                <span style={{ fontFamily: FONT_MONO, color: COLORS.textTertiary }} className="text-xs">{todayISO()}</span>
                {todayEntry && <span style={{ color: COLORS.accent, fontFamily: FONT_MONO }} className="text-xs">logged today</span>}
              </div>

              <button
                onClick={() => setFormDone(!formDone)}
                className="w-full flex items-center gap-2 rounded-md px-3 py-2.5 mb-3 text-sm"
                style={{
                  background: formDone ? COLORS.accentDim : COLORS.surface2,
                  border: `1px solid ${formDone ? COLORS.accentBorder : COLORS.border}`,
                  color: formDone ? COLORS.accent : COLORS.textSecondary,
                }}
              >
                <span style={{ width: 16, height: 16, borderRadius: 4, border: `1px solid ${formDone ? COLORS.accent : COLORS.textTertiary}`, background: formDone ? COLORS.accent : "transparent", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  {formDone && <Check size={11} color={COLORS.bg} />}
                </span>
                Did the 30 minutes happen today?
              </button>

              <label style={{ fontFamily: FONT_MONO, color: COLORS.textTertiary, fontSize: 11 }}>TOPIC</label>
              <input style={{ ...inputStyle, marginTop: 4, marginBottom: 10 }} value={formTopic} onChange={(e) => setFormTopic(e.target.value)} placeholder="What did you work on?" />

              <label style={{ fontFamily: FONT_MONO, color: COLORS.textTertiary, fontSize: 11 }}>WHAT I LEARNED</label>
              <textarea style={{ ...inputStyle, marginTop: 4, marginBottom: 10, resize: "vertical" }} rows={2} value={formLearned} onChange={(e) => setFormLearned(e.target.value)} placeholder="One or two lines" />

              <label style={{ fontFamily: FONT_MONO, color: COLORS.textTertiary, fontSize: 11 }}>WHAT CONFUSED ME</label>
              <textarea style={{ ...inputStyle, marginTop: 4, marginBottom: 10, resize: "vertical" }} rows={2} value={formConfused} onChange={(e) => setFormConfused(e.target.value)} placeholder="Optional, but worth tracking" />

              <label style={{ fontFamily: FONT_MONO, color: COLORS.textTertiary, fontSize: 11 }}>GIT COMMIT</label>
              <input style={{ ...inputStyle, marginTop: 4, marginBottom: 12 }} value={formCommit} onChange={(e) => setFormCommit(e.target.value)} placeholder="Commit message or hash" />

              <button
                onClick={saveEntry}
                className="w-full rounded-md py-2.5 text-sm font-medium"
                style={{ background: COLORS.accent, color: COLORS.bg, fontFamily: FONT_MONO }}
              >
                {justSaved ? "Saved" : todayEntry ? "Update today's entry" : "Save entry"}
              </button>
            </div>
          </div>
        )}

        {tab === "roadmap" && (
          <div className="space-y-3">
            {PHASES.map((phase) => {
              const phaseDone = phase.weeks.filter((w) => completed.has(w.id)).length;
              const isExpanded = expandedPhase === phase.id;
              return (
                <div key={phase.id} style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 10 }}>
                  <button onClick={() => setExpandedPhase(isExpanded ? null : phase.id)} className="w-full flex items-center justify-between px-4 py-3.5 text-left">
                    <div className="flex items-center gap-3 min-w-0">
                      <span style={{ fontFamily: FONT_MONO, color: COLORS.textTertiary, fontSize: 12 }}>{phase.num}</span>
                      <div className="min-w-0">
                        <div className="text-sm font-medium truncate">{phase.title}</div>
                        <div style={{ fontFamily: FONT_MONO, color: COLORS.textTertiary }} className="text-xs truncate">{phase.tag}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0 ml-2">
                      <span style={{ fontFamily: FONT_MONO, color: COLORS.textSecondary }} className="text-xs">{phaseDone}/{phase.weeks.length}</span>
                      {isExpanded ? <ChevronDown size={16} style={{ color: COLORS.textTertiary }} /> : <ChevronRight size={16} style={{ color: COLORS.textTertiary }} />}
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="px-4 pb-4">
                      <div className="flex flex-wrap gap-1.5 mb-3">
                        {phase.weeks.map((w) => {
                          const isDone = completed.has(w.id);
                          const isActive = activeWeek === w.id;
                          return (
                            <button
                              key={w.id}
                              onClick={() => setActiveWeek(isActive ? null : w.id)}
                              style={{
                                fontFamily: FONT_MONO, fontSize: 11, width: 30, height: 30, borderRadius: 6,
                                background: isDone ? COLORS.accentDim : isActive ? COLORS.surface2 : "transparent",
                                border: `1px solid ${isDone ? COLORS.accentBorder : isActive ? COLORS.borderActive : COLORS.border}`,
                                color: isDone ? COLORS.accent : COLORS.textSecondary,
                              }}
                              className="flex items-center justify-center"
                            >
                              {isDone ? <Check size={13} /> : w.id.replace("w", "")}
                            </button>
                          );
                        })}
                      </div>

                      {activeWeek && phase.weeks.some((w) => w.id === activeWeek) && (
                        <div ref={detailRef} style={{ background: COLORS.surface2, border: `1px solid ${COLORS.border}`, borderRadius: 8 }} className="p-3.5">
                          {phase.weeks.filter((w) => w.id === activeWeek).map((w) => (
                            <div key={w.id}>
                              <div className="flex items-start justify-between gap-3 mb-2.5">
                                <h3 className="text-sm font-medium">{w.title}</h3>
                                <button
                                  onClick={() => toggleWeek(w.id)}
                                  style={{
                                    fontFamily: FONT_MONO, fontSize: 11, flexShrink: 0,
                                    background: completed.has(w.id) ? COLORS.accentDim : "transparent",
                                    border: `1px solid ${completed.has(w.id) ? COLORS.accentBorder : COLORS.border}`,
                                    color: completed.has(w.id) ? COLORS.accent : COLORS.textSecondary,
                                    borderRadius: 6, padding: "4px 8px",
                                  }}
                                  className="flex items-center gap-1.5"
                                >
                                  <Check size={12} />
                                  {completed.has(w.id) ? "Done" : "Mark done"}
                                </button>
                              </div>
                              <div className="text-xs mb-1.5">
                                <span style={{ fontFamily: FONT_MONO, color: COLORS.textTertiary }}>TOPICS &middot; </span>
                                <span style={{ color: COLORS.textSecondary }}>{w.topics.join(", ")}</span>
                              </div>
                              <div className="text-xs mb-1.5">
                                <span style={{ fontFamily: FONT_MONO, color: COLORS.textTertiary }}>PROJECT &middot; </span>
                                <span style={{ color: COLORS.textSecondary }}>{w.project}</span>
                              </div>
                              {w.resources && w.resources.length > 0 && (
                                <div className="text-xs mb-1.5 mt-2">
                                  <div style={{ fontFamily: FONT_MONO, color: COLORS.textTertiary }} className="mb-1">RESOURCES</div>
                                  <ul style={{ listStyle: "none", padding: 0, margin: 0 }} className="space-y-1">
                                    {w.resources.map((r, i) => (
                                      <li key={i} style={{ color: COLORS.textSecondary }} className="flex gap-1.5">
                                        <span style={{ color: COLORS.textTertiary, flexShrink: 0 }}>&rsaquo;</span>
                                        {r.u ? (
                                          <a href={r.u} target="_blank" rel="noopener noreferrer" style={{ color: COLORS.accent, textDecoration: "none" }} className="hover:underline">{r.t}</a>
                                        ) : (
                                          <span>{r.t}</span>
                                        )}
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                              {w.note && (
                                <div className="text-xs mt-2 pt-2" style={{ borderTop: `1px solid ${COLORS.border}`, color: COLORS.current }}>
                                  {w.note}
                                </div>
                              )}
                              <button
                                onClick={() => { setTab("today"); setFormTopic(w.project); }}
                                style={{ fontFamily: FONT_MONO, color: COLORS.textTertiary, fontSize: 11 }}
                                className="mt-3 underline decoration-dotted"
                              >
                                set as today's topic
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {tab === "log" && (
          <div className="space-y-2.5">
            {log.length === 0 && (
              <div style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 10, color: COLORS.textTertiary }} className="p-5 text-sm text-center">
                No entries yet. Log today's 30 minutes from the Today tab.
              </div>
            )}
            {log.map((e) => (
              <div key={e.date} style={{ background: COLORS.surface, border: `1px solid ${COLORS.border}`, borderRadius: 10 }} className="p-3.5">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span style={{ fontFamily: FONT_MONO, color: COLORS.textTertiary }} className="text-xs">{e.date}</span>
                    {e.done ? (
                      <span style={{ color: COLORS.accent, fontFamily: FONT_MONO }} className="text-xs flex items-center gap-1"><Check size={11} /> done</span>
                    ) : (
                      <span style={{ color: COLORS.textTertiary, fontFamily: FONT_MONO }} className="text-xs">missed</span>
                    )}
                  </div>
                  <button onClick={() => deleteEntry(e.date)} style={{ color: COLORS.textTertiary }}>
                    <Trash2 size={13} />
                  </button>
                </div>
                {e.topic && <div className="text-sm font-medium mb-1.5">{e.topic}</div>}
                {e.learned && <div className="text-xs mb-1" style={{ color: COLORS.textSecondary }}><span style={{ fontFamily: FONT_MONO, color: COLORS.textTertiary }}>LEARNED &middot; </span>{e.learned}</div>}
                {e.confused && <div className="text-xs mb-1" style={{ color: COLORS.textSecondary }}><span style={{ fontFamily: FONT_MONO, color: COLORS.textTertiary }}>CONFUSED &middot; </span>{e.confused}</div>}
                {e.commitRef && <div className="text-xs" style={{ color: COLORS.textSecondary }}><span style={{ fontFamily: FONT_MONO, color: COLORS.textTertiary }}>COMMIT &middot; </span>{e.commitRef}</div>}
              </div>
            ))}
          </div>
        )}

        {/* Backup controls */}
        <div className="mt-6 flex items-center gap-3 text-xs" style={{ fontFamily: FONT_MONO, color: COLORS.textTertiary }}>
          <button onClick={exportData} className="flex items-center gap-1.5 underline decoration-dotted">
            <Download size={12} /> export backup
          </button>
          <button onClick={() => importRef.current?.click()} className="flex items-center gap-1.5 underline decoration-dotted">
            <Upload size={12} /> import backup
          </button>
          <input ref={importRef} type="file" accept="application/json,.json" onChange={importData} style={{ display: "none" }} />
        </div>

        {/* Footer */}
        <div className="mt-3 flex items-center justify-between text-xs" style={{ color: COLORS.textTertiary }}>
          <span style={{ fontFamily: FONT_MONO }}>{saveError ? "not syncing — keep working, retry later" : "saved on this device"}</span>
          {!confirmReset ? (
            <button onClick={() => setConfirmReset(true)} className="flex items-center gap-1 underline decoration-dotted"><RotateCcw size={11} /> reset everything</button>
          ) : (
            <span className="flex items-center gap-2">
              <span>sure?</span>
              <button onClick={resetAll} style={{ color: COLORS.current }} className="underline">yes</button>
              <button onClick={() => setConfirmReset(false)} className="underline">no</button>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
