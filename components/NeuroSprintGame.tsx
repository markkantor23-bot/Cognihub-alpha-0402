
import React, { useState, useEffect, useRef, useCallback } from 'react';

interface NeuroSprintGameProps {
  onExit: () => void;
}

// -- DATA CONSTANTS --
const ITEMS = [
  {id:1, bg:"Yellow", sc:"Blue", shape:"Circle"},
  {id:2, bg:"Green", sc:"Red", shape:"Square"},
  {id:3, bg:"Blue", sc:"Yellow", shape:"Triangle"},
  {id:4, bg:"Red", sc:"Green", shape:"Star"},
  {id:5, bg:"Purple", sc:"Orange", shape:"Circle"},
  {id:6, bg:"Orange", sc:"Blue", shape:"Square"},
  {id:7, bg:"Pink", sc:"Yellow", shape:"Star"},
  {id:8, bg:"Blue", sc:"Red", shape:"Triangle"},
  {id:9, bg:"Green", sc:"Purple", shape:"Circle"},
  {id:10, bg:"Yellow", sc:"Red", shape:"Star"},
  {id:11, bg:"Blue", sc:"Blue", shape:"Square"},
  {id:12, bg:"Red", sc:"Red", shape:"Circle"},
  {id:13, bg:"Green", sc:"Green", shape:"Triangle"},
  {id:14, bg:"Yellow", sc:"Yellow", shape:"Star"},
  {id:15, bg:"Purple", sc:"Purple", shape:"Square"},
  {id:16, bg:"Orange", sc:"Orange", shape:"Circle"},
  {id:17, bg:"Pink", sc:"Pink", shape:"Triangle"},
  {id:18, bg:"Blue", sc:"Green", shape:"Star"},
  {id:19, bg:"Red", sc:"Yellow", shape:"Circle"},
  {id:20, bg:"Green", sc:"Blue", shape:"Square"},
  {id:21, bg:"Blue", sc:"Red", shape:"Star"},
  {id:22, bg:"Yellow", sc:"Green", shape:"Triangle"},
  {id:23, bg:"Purple", sc:"Blue", shape:"Circle"},
  {id:24, bg:"Green", sc:"Orange", shape:"Square"},
  {id:25, bg:"Red", sc:"Purple", shape:"Star"},
  {id:26, bg:"Pink", sc:"Blue", shape:"Triangle"},
  {id:27, bg:"Orange", sc:"Yellow", shape:"Circle"},
  {id:28, bg:"Green", sc:"Red", shape:"Square"},
  {id:29, bg:"Blue", sc:"Orange", shape:"Star"},
  {id:30, bg:"Yellow", sc:"Purple", shape:"Triangle"},
];

const range = (a: number, b: number) => Array.from({length:(b-a+1)},(_,i)=>a+i);

const LEVELS = [
  { name:"Level 1", seconds:30, itemIds: range(1,10) },
  { name:"Level 2", seconds:30, itemIds: range(11,20) },
  { name:"Level 3", seconds:25, itemIds: range(21,30) }
];

const BG_COLORS = ["Blue","Red","Green","Yellow","Orange","Purple","Pink"];
const SHAPE_COLORS = ["Red","Blue","Green","Yellow","Purple","Orange","Pink"];
const SHAPES = ["Circle","Square","Triangle","Star","Diamond"];

// Generate all possible combinations for the pool
const ALL_SHAPE_COMBOS: string[] = [];
SHAPE_COLORS.forEach(color => {
  SHAPES.forEach(shape => {
    ALL_SHAPE_COMBOS.push(`${color} ${shape}`);
  });
});

const COLOR_HEX: Record<string, string> = {
  Blue:"#2d6cdf", Red:"#e03a3a", Green:"#25a65a", Yellow:"#f2c94c",
  Orange:"#f2994a", Purple:"#9b51e0", Pink:"#ff6fae"
};

// -- TYPES --
interface Tap {
  type: string;
  value: string;
  t: number;
}

interface LogEntry {
  trial: number;
  level: string;
  target: string;
  response: string;
  rt_ms: number;
  gap_ms: string;
  correct: boolean;
  errorType: string;
}

// -- SVG HELPER --
const ShapeSvg = ({ shape, fill }: { shape: string; fill: string }) => {
  if (shape === "Circle") {
    return <circle cx="50" cy="50" r="35" fill={fill} />;
  } else if (shape === "Square") {
    return <rect x="20" y="20" width="60" height="60" rx="10" fill={fill} />;
  } else if (shape === "Triangle") {
    return <path d="M50 18 L84 80 L16 80 Z" fill={fill} />;
  } else if (shape === "Star") {
    return <path d="M50 14 L61 38 L88 41 L68 58 L74 86 L50 72 L26 86 L32 58 L12 41 L39 38 Z" fill={fill} />;
  } else if (shape === "Diamond") {
    return <path d="M50 14 L84 50 L50 86 L16 50 Z" fill={fill} />;
  }
  // Fallback to Circle if something goes wrong
  return <circle cx="50" cy="50" r="35" fill={fill} />;
};

const NeuroSprintGame: React.FC<NeuroSprintGameProps> = ({ onExit }) => {
  // Game State
  const [levelIndex, setLevelIndex] = useState(0);
  const [running, setRunning] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);
  
  const [currentItem, setCurrentItem] = useState<(typeof ITEMS)[0] | null>(null);
  // Item 2 Shape is randomized every trial to act as a container for color
  const [distractorShape, setDistractorShape] = useState("Circle");
  
  // Dynamic options for the second step (1 correct + 6 distractors)
  const [shapeOptions, setShapeOptions] = useState<string[]>([]);
  
  const [taps, setTaps] = useState<Tap[]>([]);
  const [log, setLog] = useState<LogEntry[]>([]);
  
  const [correct, setCorrect] = useState(0);
  const [attempts, setAttempts] = useState(0);

  const trialStartRef = useRef<number>(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const currentLevel = LEVELS[levelIndex];

  // Initialize shape options for visual consistency before game starts
  useEffect(() => {
    const shuffled = [...ALL_SHAPE_COMBOS].sort(() => 0.5 - Math.random());
    setShapeOptions(shuffled.slice(0, 7));
  }, []);

  // -- GAME LOGIC --

  const nextTrial = useCallback(() => {
    setTaps([]);
    const lvl = LEVELS[levelIndex];
    // Subset of items for this level
    const subset = lvl.itemIds.map(id => ITEMS.find(it => it.id === id)!);
    const newItem = subset[Math.floor(Math.random() * subset.length)];
    
    setCurrentItem(newItem);
    
    // Pick a random shape for Item 2 (the color carrier)
    const randomShape = SHAPES[Math.floor(Math.random() * SHAPES.length)];
    setDistractorShape(randomShape);

    // -- GENERATE OPTIONS --
    const correctCombo = `${newItem.sc} ${newItem.shape}`;
    
    // Filter out the correct answer from the pool to pick distractors
    const pool = ALL_SHAPE_COMBOS.filter(c => c !== correctCombo);
    // Shuffle pool
    const shuffledPool = [...pool].sort(() => 0.5 - Math.random());
    // Pick 6 distractors
    const distractors = shuffledPool.slice(0, 6);
    // Combine and shuffle
    const finalOptions = [correctCombo, ...distractors].sort(() => 0.5 - Math.random());
    
    setShapeOptions(finalOptions);

    trialStartRef.current = performance.now();
  }, [levelIndex]);

  const stop = useCallback((timeUp = false) => {
    setRunning(false);
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
    // Note: We don't clear the log here so user can download/view it
  }, []);

  const start = () => {
    if (running) return;
    setRunning(true);
    setCorrect(0);
    setAttempts(0);
    setLog([]);
    setSecondsLeft(currentLevel.seconds);
    
    nextTrial();

    timerRef.current = setInterval(() => {
      setSecondsLeft(prev => {
        if (prev <= 1) {
          stop(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const nextLevel = () => {
    if (levelIndex < LEVELS.length - 1) {
      setLevelIndex(prev => prev + 1);
    }
  };

  const recordTrial = (isCorrect: boolean, errorType: string) => {
    setAttempts(prev => prev + 1);
    if (isCorrect) setCorrect(prev => prev + 1);

    const now = performance.now();
    const rt = Math.round((taps[0]?.t ?? now) - trialStartRef.current);
    const gap1 = taps[1] ? Math.round(taps[1].t - taps[0].t) : null;
    
    const gapsStr = gap1 !== null ? `${gap1}` : "";
    
    const responseBg = taps[0]?.value ?? "";
    const responseCombo = taps[1]?.value ?? "";

    const newEntry: LogEntry = {
      trial: attempts + 1,
      level: currentLevel.name,
      target: currentItem ? `${currentItem.bg} — ${currentItem.sc} ${currentItem.shape}` : "Unknown",
      response: `${responseBg} — ${responseCombo}`,
      rt_ms: rt,
      gap_ms: gapsStr,
      correct: isCorrect,
      errorType: errorType
    };

    setLog(prev => [newEntry, ...prev]);

    // Keep playing if time remains
    if (secondsLeft > 0) {
      nextTrial();
    } else {
      stop(true);
    }
  };

  const handleTap = (type: string, value: string) => {
    if (!running || !currentItem) return;

    const now = performance.now();
    const newTap: Tap = { type, value, t: now };
    
    // We need to work with the updated taps list immediately
    const updatedTaps = [...taps, newTap];
    setTaps(updatedTaps);

    // Enforce order: bg -> shape_combo
    const requiredOrder = ["bg", "shape_combo"];
    const requiredType = requiredOrder[taps.length]; // use taps.length from state before update (0, 1)

    if (type !== requiredType) {
      recordTrial(false, "Order error");
      return;
    }

    // If completed 2 taps
    if (updatedTaps.length === 2) {
      const t1 = updatedTaps[0];
      const t2 = updatedTaps[1];

      const correctCombo = `${currentItem.sc} ${currentItem.shape}`;

      const bgOk = t1.value === currentItem.bg;
      const comboOk = t2.value === correctCombo;

      if (bgOk && comboOk) {
        recordTrial(true, "");
      } else {
        // Parse Combo for detailed error
        const [uSc, uShape] = t2.value.split(" ");
        const scOk = uSc === currentItem.sc;
        const shOk = uShape === currentItem.shape;

        let err = "Content error";
        if (!bgOk && comboOk) err = "Background error";
        else if (bgOk && !comboOk) {
           if (!scOk && shOk) err = "Shape-colour error";
           else if (scOk && !shOk) err = "Shape error";
           else err = "Shape-colour + shape error";
        }
        else if (!bgOk && !comboOk) err = "Multiple content errors";

        recordTrial(false, err);
      }
    }
  };

  const downloadCSV = () => {
    if (log.length === 0) return;
    const header = ["trial", "level", "target", "response", "rt_ms", "gap_ms", "correct", "errorType"];
    const rows = log.slice().reverse().map(r => [
      r.trial,
      `"${r.level}"`,
      `"${r.target}"`,
      `"${r.response}"`,
      r.rt_ms,
      `"${r.gap_ms}"`,
      r.correct,
      `"${r.errorType}"`
    ].join(","));

    const csvContent = [header.join(","), ...rows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `neurosprint_${currentLevel.name.replace(" ","_")}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // -- RENDER --
  
  return (
    <div className="max-w-2xl mx-auto p-2 animate-in fade-in duration-500 font-sans text-[#111]">
      {/* Header Card */}
      <div className="bg-white rounded-[10px] p-2 shadow-[0_8px_24px_rgba(0,0,0,0.08)]">
        <div className="flex justify-between items-start mb-1">
            <h1 className="text-base font-bold m-0">Neurosprint</h1>
            <button onClick={onExit} className="text-gray-400 hover:text-black transition-colors text-sm"><i className="fas fa-times"></i></button>
        </div>
        <div className="text-[#555] text-[10px] mb-2">
           <b>Rule:</b> Identify the items in order from left to right.
           <br/>
           Tap <span className="bg-[#f1f1f1] px-1 py-0.5 rounded-md font-mono">1) Background Colour</span> → <span className="bg-[#f1f1f1] px-1 py-0.5 rounded-md font-mono">2) Shape Colour</span> (Combine the middle shape's color and the white shape's form).
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 items-center mt-2">
           <div className="inline-flex gap-1.5 items-center px-2 py-1 bg-[#eef0f7] rounded-full text-[10px]">
              Level: <b className="font-bold">{currentLevel.name}</b>
           </div>
           <div className="inline-flex gap-1.5 items-center px-2 py-1 bg-[#eef0f7] rounded-full text-[10px]">
              Time left: <b className="font-bold">{secondsLeft}s</b>
           </div>
           <div className="inline-flex gap-1.5 items-center px-2 py-1 bg-[#eef0f7] rounded-full text-[10px]">
              Correct: <b className="font-bold">{correct}</b>
           </div>
           <div className="inline-flex gap-1.5 items-center px-2 py-1 bg-[#eef0f7] rounded-full text-[10px]">
              Attempts: <b className="font-bold">{attempts}</b>
           </div>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap gap-1.5 mt-3">
           <button 
             onClick={start} 
             disabled={running}
             className="border-0 rounded-lg px-3 py-1.5 cursor-pointer font-bold bg-[#111] text-white hover:opacity-90 disabled:opacity-45 disabled:cursor-not-allowed transition-all text-xs"
           >
             Start
           </button>
           <button 
             onClick={() => stop(false)}
             disabled={!running} 
             className="border-0 rounded-lg px-3 py-1.5 cursor-pointer font-bold bg-[#eef0f7] hover:bg-gray-200 disabled:opacity-45 disabled:cursor-not-allowed transition-all text-xs"
           >
             Stop
           </button>
           <button 
             onClick={nextLevel}
             disabled={levelIndex >= LEVELS.length - 1 || running} 
             className="border-0 rounded-lg px-3 py-1.5 cursor-pointer font-bold bg-[#eef0f7] hover:bg-gray-200 disabled:opacity-45 disabled:cursor-not-allowed transition-all text-xs"
           >
             Next level
           </button>
           <button 
             onClick={downloadCSV}
             disabled={log.length === 0} 
             className="border-0 rounded-lg px-3 py-1.5 cursor-pointer font-bold bg-[#eef0f7] hover:bg-gray-200 disabled:opacity-45 disabled:cursor-not-allowed transition-all text-xs"
           >
             Download CSV
           </button>
        </div>

        {/* Game Area */}
        <div className="mt-3 grid grid-cols-1 md:grid-cols-[1fr_1fr] gap-3">
           {/* Stimulus Row - Black Background */}
           {/* KEPT SIZE AS IS per instructions (100px mobile, 400px desktop) */}
           <div className="h-[100px] sm:h-[400px] bg-black rounded-[14px] flex flex-row items-center justify-around px-4 sm:px-8 border-[2px] border-black/5 relative overflow-hidden transition-colors duration-200">
              {currentItem && (
                 <>
                    {/* Item 1: BG Color (Square) */}
                    <div className="flex flex-col items-center gap-2 animate-in zoom-in-50 duration-300">
                        {/* Mobile Text Size reduced */}
                        <div className="text-white/30 text-[8px] sm:text-xs font-mono font-bold uppercase tracking-widest mb-1">1</div>
                        {/* Mobile Icon Size reduced to 25px (50% of 50px) */}
                        <svg viewBox="0 0 100 100" className="w-[25px] h-[25px] sm:w-[80px] sm:h-[80px] drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]">
                           <ShapeSvg shape="Square" fill={COLOR_HEX[currentItem.bg] ?? "#111"} />
                        </svg>
                    </div>

                    {/* Item 2: Shape Color (Random Shape Container) */}
                    <div className="flex flex-col items-center gap-2 animate-in zoom-in-50 duration-300 delay-75">
                        <div className="text-white/30 text-[8px] sm:text-xs font-mono font-bold uppercase tracking-widest mb-1">2</div>
                        <svg viewBox="0 0 100 100" className="w-[25px] h-[25px] sm:w-[80px] sm:h-[80px] drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]">
                           <ShapeSvg shape={distractorShape} fill={COLOR_HEX[currentItem.sc] ?? "#111"} />
                        </svg>
                    </div>

                    {/* Item 3: Shape Form (White) */}
                    <div className="flex flex-col items-center gap-2 animate-in zoom-in-50 duration-300 delay-100">
                        <div className="text-white/30 text-[8px] sm:text-xs font-mono font-bold uppercase tracking-widest mb-1">2</div>
                        <svg viewBox="0 0 100 100" className="w-[25px] h-[25px] sm:w-[80px] sm:h-[80px] drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]">
                           <ShapeSvg shape={currentItem.shape} fill="#ffffff" />
                        </svg>
                    </div>
                 </>
              )}
              {!currentItem && <div className="text-gray-500 font-bold uppercase tracking-widest text-sm text-center">Press Start</div>}
           </div>

           {/* Banks */}
           <div className="flex flex-col gap-2 h-[200px] overflow-y-auto pr-1 custom-scrollbar">
              <div>
                 <h3 className="m-0 text-[10px] font-bold mb-1 text-gray-700 sticky top-0 bg-white/95 backdrop-blur z-10 py-0.5">1) Background Colour</h3>
                 <div className="grid grid-cols-3 sm:grid-cols-4 gap-1">
                    {BG_COLORS.map(c => (
                       <button 
                         key={c}
                         onClick={() => handleTap("bg", c)}
                         disabled={!running}
                         className={`flex justify-center items-center py-1.5 px-1 rounded-lg bg-[#eef0f7] cursor-pointer select-none font-bold text-[9px] sm:text-[10px] hover:bg-gray-200 active:scale-95 transition-all ${!running ? 'opacity-50 pointer-events-none' : ''}`}
                       >
                         {c}
                       </button>
                    ))}
                 </div>
              </div>
              
              <div>
                 <h3 className="m-0 text-[10px] font-bold mb-1 text-gray-700 sticky top-0 bg-white/95 backdrop-blur z-10 py-0.5">2) Shape Colour</h3>
                 {/* Updated to map dynamically generated 'shapeOptions' instead of static full list */}
                 <div className="grid grid-cols-2 sm:grid-cols-3 gap-1 pb-1">
                    {shapeOptions.map(combo => (
                       <button 
                         key={combo}
                         onClick={() => handleTap("shape_combo", combo)}
                         disabled={!running}
                         className={`flex justify-center items-center py-1.5 px-1 rounded-lg bg-[#eef0f7] cursor-pointer select-none font-bold text-[9px] sm:text-[10px] hover:bg-gray-200 active:scale-95 transition-all ${!running ? 'opacity-50 pointer-events-none' : ''}`}
                       >
                         {combo}
                       </button>
                    ))}
                 </div>
              </div>
           </div>
        </div>

        {/* Log Table */}
        <div className="mt-3">
           <h3 className="m-0 mb-1 font-bold text-[11px]">Trial log</h3>
           <div className="max-h-[130px] overflow-auto border border-[#eee] rounded-lg custom-scrollbar">
              <table className="w-full border-collapse text-[10px]">
                 <thead className="bg-[#fafafa] sticky top-0 z-20">
                    <tr>
                       <th className="p-1 border-b border-[#eee] text-left">#</th>
                       <th className="p-1 border-b border-[#eee] text-left">Target</th>
                       <th className="p-1 border-b border-[#eee] text-left">Response</th>
                       <th className="p-1 border-b border-[#eee] text-left">RT</th>
                       <th className="p-1 border-b border-[#eee] text-left">Gap</th>
                       <th className="p-1 border-b border-[#eee] text-left">Result</th>
                       <th className="p-1 border-b border-[#eee] text-left">Error</th>
                    </tr>
                 </thead>
                 <tbody>
                    {log.map((entry, idx) => (
                       <tr key={idx} className="hover:bg-gray-50">
                          <td className="p-1 border-b border-[#eee]">{entry.trial}</td>
                          <td className="p-1 border-b border-[#eee]">{entry.target}</td>
                          <td className="p-1 border-b border-[#eee]">{entry.response}</td>
                          <td className="p-1 border-b border-[#eee]">{entry.rt_ms}</td>
                          <td className="p-1 border-b border-[#eee]">{entry.gap_ms}</td>
                          <td className={`p-1 border-b border-[#eee] font-bold ${entry.correct ? 'text-[#0a7]' : 'text-[#c22]'}`}>
                             {entry.correct ? "OK" : "No"}
                          </td>
                          <td className="p-1 border-b border-[#eee]">{entry.errorType}</td>
                       </tr>
                    ))}
                    {log.length === 0 && (
                      <tr>
                        <td colSpan={7} className="p-2 text-center text-gray-400 italic">No trials yet.</td>
                      </tr>
                    )}
                 </tbody>
              </table>
           </div>
        </div>
      </div>
    </div>
  );
};

export default NeuroSprintGame;
