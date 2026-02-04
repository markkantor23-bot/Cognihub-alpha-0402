
import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { saveGameRecord } from '../utils/storage';

interface KernelLogicGameProps {
  onExit: () => void;
}

interface LevelConfig {
  id: number;
  capacity: number;
  groups: number[];
  description: string;
  solutionExample: number[]; // Used for the preview visualization and hints
}

const LEVEL_SPECS: Record<number, { cap: number; min: number; max: number }> = {
  1: { cap: 20, min: 2, max: 5 },
  2: { cap: 50, min: 4, max: 10 },
  3: { cap: 100, min: 4, max: 12 },
  4: { cap: 120, min: 7, max: 15 },
  5: { cap: 200, min: 11, max: 25 },
};

const CornCobSVG: React.FC<{ 
  capacity: number; 
  filledGroups: number[]; 
  availableGroups: number[];
  isPreview?: boolean;
}> = ({ capacity, filledGroups, isPreview = false }) => {
  const totalFilled = filledGroups.reduce((a, b) => a + b, 0);
  const isOver = totalFilled > capacity;
  const isComplete = totalFilled === capacity;
  
  // Layout Constants
  const KERNELS_PER_ROW = 5;
  const KERNEL_RADIUS = 3.5;
  const X_SPACING = 11; // Horizontal distance between centers
  const Y_SPACING = 9; // Vertical distance between centers
  const GROUP_GAP = 18; // Gap for the label
  const TOP_PADDING = 30;
  
  // Calculate total visual height needed based on contents
  const calculateHeight = () => {
    let height = TOP_PADDING;
    filledGroups.forEach(groupSize => {
      const rows = Math.ceil(groupSize / KERNELS_PER_ROW);
      height += (rows * Y_SPACING) + GROUP_GAP;
    });
    // Add space for remaining capacity if playing
    if (!isPreview && totalFilled < capacity) {
        const remaining = capacity - totalFilled;
        const remRows = Math.ceil(remaining / KERNELS_PER_ROW);
        height += remRows * Y_SPACING;
    }
    return Math.max(200, height + 60); // Minimum height + husk space
  };

  const totalHeight = calculateHeight();

  // Generate rendering data
  const { kernelElements, labelElements } = useMemo(() => {
    const kEls: React.ReactNode[] = [];
    const lEls: React.ReactNode[] = [];
    
    let currentY = TOP_PADDING;

    filledGroups.forEach((groupSize, groupIndex) => {
      const rows = Math.ceil(groupSize / KERNELS_PER_ROW);
      
      // Render Group Kernels
      for (let i = 0; i < groupSize; i++) {
        const row = Math.floor(i / KERNELS_PER_ROW);
        const col = i % KERNELS_PER_ROW;
        
        // Center the row
        const isLastRow = row === rows - 1;
        const countInThisRow = isLastRow ? (groupSize % KERNELS_PER_ROW) || KERNELS_PER_ROW : KERNELS_PER_ROW;
        const rowWidth = countInThisRow * X_SPACING;
        
        // Calculate starting X to center the row relative to 50
        const xStart = 50 - (rowWidth / 2) + (X_SPACING / 2);

        const cx = xStart + (col * X_SPACING);
        const cy = currentY + (row * Y_SPACING);

        // Subtle alternating colors for rows within a group for texture
        const color = row % 2 === 0 ? '#fbbf24' : '#f59e0b';

        kEls.push(
          <circle 
            key={`g${groupIndex}-k${i}`}
            cx={cx} 
            cy={cy} 
            r={KERNEL_RADIUS} 
            fill={color}
            stroke="#d97706"
            strokeWidth="0.5"
          />
        );
      }

      // Render Label in the gap
      const labelY = currentY + (rows * Y_SPACING) + (GROUP_GAP / 2) - 2;
      lEls.push(
        <g key={`l${groupIndex}`}>
            <line 
                x1="20" y1={labelY} x2="80" y2={labelY} 
                stroke="#d97706" strokeWidth="1" strokeDasharray="2 2" opacity="0.3" 
            />
            <rect 
                x="40" y={labelY - 7} width="20" height="14" rx="4" 
                fill="#fffbeb" stroke="#d97706" strokeWidth="1"
            />
            <text 
                x="50" y={labelY + 3} 
                textAnchor="middle" 
                fontSize="10" 
                fontWeight="bold" 
                fill="#b45309"
            >
                {groupSize}
            </text>
        </g>
      );

      // Advance Y
      currentY += (rows * Y_SPACING) + GROUP_GAP;
    });

    // Render "Ghost" kernels for remaining capacity in gameplay mode
    if (!isPreview && !isOver) {
        const remaining = capacity - totalFilled;
        for(let i=0; i<remaining; i++) {
             const row = Math.floor(i / KERNELS_PER_ROW);
             const col = i % KERNELS_PER_ROW;
             
             // Center calculation for ghost kernels
             const countInThisRow = Math.min(remaining - (row * KERNELS_PER_ROW), KERNELS_PER_ROW);
             const ghostXStart = 50 - ((countInThisRow * X_SPACING) / 2) + (X_SPACING / 2);
             
             const cx = ghostXStart + (col * X_SPACING);
             const cy = currentY + (row * Y_SPACING);
             
             kEls.push(
                <circle 
                    key={`rem-${i}`}
                    cx={cx} cy={cy} r={2} 
                    fill="none" stroke="#d97706" strokeWidth="1" opacity="0.3"
                />
             );
        }
    }

    return { kernelElements: kEls, labelElements: lEls };
  }, [filledGroups, capacity, isPreview, isOver, totalHeight]); 

  return (
    <svg 
        viewBox={`0 0 100 ${totalHeight}`} 
        preserveAspectRatio="xMidYMid meet"
        className={`w-full h-full drop-shadow-xl transition-transform duration-300 ${isPreview ? 'hover:scale-105' : ''}`}
    >
      <defs>
        <clipPath id={`cobClip-${totalHeight}`}>
            {/* Tapered shape logic */}
             <path d={`
                M 15 ${totalHeight - 40} 
                Q 10 ${totalHeight/2} 15 20 
                Q 50 -10 85 20 
                Q 90 ${totalHeight/2} 85 ${totalHeight - 40}
                Q 50 ${totalHeight} 15 ${totalHeight - 40}
             `} />
        </clipPath>
        <filter id="glow">
          <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
          <feMerge>
            <feMergeNode in="coloredBlur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
        <linearGradient id="cobGradient" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#fcd34d" />
          <stop offset="50%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#f59e0b" />
        </linearGradient>
      </defs>

      {/* Main Cob Body */}
      <g clipPath={`url(#cobClip-${totalHeight})`}>
          <rect x="0" y="0" width="100" height={totalHeight} fill="#fffbeb" />
          {/* Subtle gradient overlay for depth */}
          <rect x="0" y="0" width="100" height={totalHeight} fill="url(#cobGradient)" opacity="0.1" />
      </g>
      
      {/* Outline */}
      <path d={`
          M 15 ${totalHeight - 40} 
          Q 10 ${totalHeight/2} 15 20 
          Q 50 -10 85 20 
          Q 90 ${totalHeight/2} 85 ${totalHeight - 40}
          Q 50 ${totalHeight} 15 ${totalHeight - 40}
       `} fill="none" stroke="#d97706" strokeWidth="3" opacity="0.2" />

      {/* Content */}
      <g>{kernelElements}</g>
      <g>{labelElements}</g>

      {/* Leaves / Husk at bottom */}
      <g transform={`translate(0, ${totalHeight - 50})`}>
          <path d="M15,10 Q50,60 85,10 Q95,-10 100,20 L0,20 Q5,-10 15,10" fill="#4ade80" stroke="#16a34a" strokeWidth="2" />
          <path d="M15,10 Q30,-40 50,-10" fill="none" stroke="#16a34a" strokeWidth="2" opacity="0.5" />
          <path d="M85,10 Q70,-40 50,-10" fill="none" stroke="#16a34a" strokeWidth="2" opacity="0.5" />
      </g>

      {/* Overfill Error Indicator */}
      {isOver && (
        <path d={`M20,20 L80,${totalHeight-20} M80,20 L20,${totalHeight-20}`} stroke="#ef4444" strokeWidth="5" opacity="0.8" />
      )}
      
      {/* Complete Star */}
      {isComplete && (
         <g transform={`translate(50, ${totalHeight/2})`}>
            <path d="M0,-30 L10,-10 L30,-10 L15,5 L20,25 L0,15 L-20,25 L-15,5 L-30,-10 L-10,-10 Z" fill="#fbbf24" stroke="#b45309" strokeWidth="2" filter="url(#glow)">
                 <animateTransform attributeName="transform" type="scale" values="0;1;1.2;1" dur="0.5s" fill="freeze" />
            </path>
         </g>
      )}

      {/* Header Label for Preview Mode */}
      {isPreview && (
        <g>
          <rect x="25" y="5" width="50" height="16" rx="8" fill="#d97706" />
          <text x="50" y="16" textAnchor="middle" fontSize="9" fontWeight="bold" fill="white">
            CAP: {capacity}
          </text>
        </g>
      )}
    </svg>
  );
};

// -- LOGIC FOR GENERATING LEVELS --

const countWays = (target: number, groups: number[]): number => {
  const dp = new Array(target + 1).fill(0);
  dp[0] = 1;
  for (const g of groups) {
    for (let i = g; i <= target; i++) {
      dp[i] += dp[i - g];
    }
  }
  return dp[target];
};

const findSolution = (target: number, groups: number[]): number[] | null => {
  const [a, b, c] = groups;
  // Brute force valid coefficients since numbers are small enough
  const maxA = Math.floor(target / a);
  for (let i = 0; i <= maxA; i++) {
    const remA = target - (i * a);
    const maxB = Math.floor(remA / b);
    for (let j = 0; j <= maxB; j++) {
      const remB = remA - (j * b);
      if (remB >= 0 && remB % c === 0) {
        const k = remB / c;
        // Construct array
        const sol: number[] = [];
        for (let x = 0; x < i; x++) sol.push(a);
        for (let x = 0; x < j; x++) sol.push(b);
        for (let x = 0; x < k; x++) sol.push(c);
        return sol;
      }
    }
  }
  return null;
};

const generateLevelConfig = (id: number, capacity: number, min: number, max: number): LevelConfig => {
  let groups: number[] = [];
  let attempts = 0;
  
  while (attempts < 1000) {
    // Generate 3 unique random integers in range [min, max]
    const s = new Set<number>();
    while (s.size < 3) {
      s.add(Math.floor(Math.random() * (max - min + 1)) + min);
    }
    const candidates = Array.from(s).sort((a, b) => a - b);
    
    // Check constraints: At least 3 ways to solve
    if (countWays(capacity, candidates) >= 3) {
      groups = candidates;
      break;
    }
    attempts++;
  }
  
  // Fallback if random gen fails (unlikely given ranges, but good for safety)
  if (groups.length === 0) {
    // Fallbacks based on ranges
    if (id === 1) groups = [2, 3, 5];
    else if (id === 2) groups = [4, 6, 9];
    else if (id === 3) groups = [5, 8, 10];
    else if (id === 4) groups = [8, 12, 14];
    else groups = [12, 18, 22];
  }

  const solution = findSolution(capacity, groups) || [];

  let description = "";
  if (id === 1) description = "Introductory: Learn to group exact amounts.";
  else if (id === 2) description = "Planning: Find one of multiple solutions.";
  else if (id === 3) description = "Load: Larger capacity requires focus.";
  else if (id === 4) description = "Traps: Avoid near-miss combinations.";
  else description = "Advanced: Complex factors for high capacity.";

  return {
    id,
    capacity,
    groups,
    description,
    solutionExample: solution
  };
};

const KernelLogicGame: React.FC<KernelLogicGameProps> = ({ onExit }) => {
  const [activeLevel, setActiveLevel] = useState<number | null>(null);
  const [currentKernels, setCurrentKernels] = useState<number[]>([]);
  const [hasWon, setHasWon] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);
  const [levels, setLevels] = useState<LevelConfig[]>([]);
  const [attempts, setAttempts] = useState(0);
  const [showHint, setShowHint] = useState(false);

  // Helper to refresh a specific level with new random numbers
  const refreshLevel = useCallback((id: number) => {
      const spec = LEVEL_SPECS[id];
      if (!spec) return;
      const newConfig = generateLevelConfig(id, spec.cap, spec.min, spec.max);
      setLevels(prev => prev.map(l => l.id === id ? newConfig : l));
  }, []);

  // Generate levels on mount
  const generateRound = useCallback(() => {
    const newLevels = [
      generateLevelConfig(1, LEVEL_SPECS[1].cap, LEVEL_SPECS[1].min, LEVEL_SPECS[1].max),
      generateLevelConfig(2, LEVEL_SPECS[2].cap, LEVEL_SPECS[2].min, LEVEL_SPECS[2].max),
      generateLevelConfig(3, LEVEL_SPECS[3].cap, LEVEL_SPECS[3].min, LEVEL_SPECS[3].max),
      generateLevelConfig(4, LEVEL_SPECS[4].cap, LEVEL_SPECS[4].min, LEVEL_SPECS[4].max),
      generateLevelConfig(5, LEVEL_SPECS[5].cap, LEVEL_SPECS[5].min, LEVEL_SPECS[5].max),
    ];
    setLevels(newLevels);
    setActiveLevel(null);
    setCurrentKernels([]);
    setHasWon(false);
    setHasFailed(false);
    setAttempts(0);
    setShowHint(false);
  }, []);

  useEffect(() => {
    generateRound();
  }, [generateRound]);

  useEffect(() => {
    if (activeLevel !== null) {
      window.scrollTo(0, 0);
    }
  }, [activeLevel]);

  const levelConfig = activeLevel ? levels.find(l => l.id === activeLevel) : null;
  const currentTotal = currentKernels.reduce((a, b) => a + b, 0);

  const handleAddGroup = (size: number) => {
    if (hasWon || hasFailed) return;

    const newKernels = [...currentKernels, size];
    setCurrentKernels(newKernels);
    
    const newTotal = newKernels.reduce((a, b) => a + b, 0);
    
    if (newTotal === levelConfig?.capacity) {
      setHasWon(true);
      saveGameRecord({
          gameType: 'kernel-logic',
          level: activeLevel || 0,
          result: 'win'
      });
    } else if (newTotal > levelConfig?.capacity) {
      setHasFailed(true);
      saveGameRecord({
          gameType: 'kernel-logic',
          level: activeLevel || 0,
          result: 'loss'
      });
    }
  };

  const handleUndo = () => {
    if (hasWon || hasFailed) return;
    setCurrentKernels(prev => prev.slice(0, -1));
  };

  const handleReset = () => {
    // Regenerate the current level puzzle on reset
    if (activeLevel) {
        refreshLevel(activeLevel);
    }
    setCurrentKernels([]);
    setHasWon(false);
    setHasFailed(false);
    setAttempts(0); 
    setShowHint(false);
  };

  const renderLevelSelect = () => (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 w-full">
      <div className="text-center mb-10">
        <h2 className="text-4xl font-black text-yellow-600 mb-2 uppercase tracking-tight">Corn on the Cog</h2>
        <p className="text-gray-500 max-w-2xl mx-auto">
          Fill the cob to its EXACT capacity.
          <br/>
          <span className="text-xs text-gray-400 font-bold uppercase tracking-widest mt-2 block">
            Select a level to generate a fresh puzzle
          </span>
        </p>
      </div>

      <div className="flex flex-wrap justify-center gap-6 max-w-[1400px] mx-auto px-4">
        {levels.map((level) => (
          <button
            key={level.id}
            onClick={() => {
              setActiveLevel(level.id);
              setCurrentKernels([]);
              setHasWon(false);
              setHasFailed(false);
              setAttempts(0);
              setShowHint(false);
            }}
            className="group relative flex flex-col items-center rounded-2xl p-4 shadow-lg border-2 border-transparent hover:border-yellow-400 transition-all hover:-translate-y-2 w-full sm:w-56 overflow-hidden"
          >
            {/* Background Image for Card */}
            <div className="absolute inset-0 z-0">
               <img 
                 src="https://images.unsplash.com/photo-1551754655-cd27e38d2076?q=80&w=800&auto=format&fit=crop" 
                 alt="Corn Field" 
                 className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 brightness-110"
               />
               <div className="absolute inset-0 bg-slate-900/40 group-hover:bg-slate-900/30 transition-colors" />
               <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-slate-900/90 via-slate-900/60 to-transparent" />
            </div>

            {/* Card Content */}
            <div className="relative z-10 w-full flex flex-col items-center">
                <div className="w-full h-64 mb-4 relative p-2 bg-white/10 backdrop-blur-sm rounded-xl border border-white/10 shadow-inner">
                  {/* Show example solution in preview */}
                  <CornCobSVG 
                    capacity={level.capacity} 
                    filledGroups={level.solutionExample} 
                    availableGroups={level.groups}
                    isPreview={true}
                  />
                </div>
                <div className="w-full text-center">
                   <div className="text-xs font-bold text-yellow-400 uppercase mb-1 drop-shadow-md">Level {level.id}</div>
                   <div className="text-slate-200 text-[10px] font-mono mb-2 bg-black/40 py-1 px-2 rounded-full inline-block border border-white/10">
                     Groups: {level.groups.join(', ')}
                   </div>
                   <p className="text-slate-300 text-[10px] leading-tight mt-2 min-h-[2.5em] font-medium drop-shadow-sm">
                     {level.description}
                   </p>
                </div>
            </div>
          </button>
        ))}
      </div>
      
      <div className="mt-12 text-center pb-8 flex justify-center gap-4">
         <button 
           onClick={generateRound}
           className="px-8 py-3 bg-yellow-500 hover:bg-yellow-400 text-white font-bold rounded-full transition-colors shadow-lg shadow-yellow-200"
         >
           <i className="fas fa-sync-alt mr-2"></i> NEW ROUND
         </button>
         <button 
           onClick={onExit}
           className="px-8 py-3 bg-slate-200 hover:bg-slate-300 text-slate-600 font-bold rounded-full transition-colors"
         >
           BACK TO HUB
         </button>
      </div>
    </div>
  );

  const renderGame = () => {
    if (!levelConfig) return null;
    const isOver = currentTotal > levelConfig.capacity;

    // Calculate hint string from solutionExample
    const hintCounts: Record<number, number> = {};
    if (showHint) {
        levelConfig.solutionExample.forEach(n => {
            hintCounts[n] = (hintCounts[n] || 0) + 1;
        });
    }

    return (
      <div className="max-w-4xl mx-auto animate-in zoom-in-95 duration-300 flex flex-col md:flex-row gap-4 items-center justify-center min-h-[50vh]">
        {/* Left: The Cob Visual - Reduced Size */}
        <div className="w-full max-w-[14rem] h-[320px] relative bg-white rounded-[1.5rem] shadow-xl border-4 border-yellow-100 p-3 flex items-center justify-center">
          <CornCobSVG 
            capacity={levelConfig.capacity} 
            filledGroups={currentKernels} 
            availableGroups={levelConfig.groups}
          />
        </div>

        {/* Right: Controls - Reduced Size */}
        <div className="flex-1 w-full max-w-[18rem] bg-white p-4 rounded-2xl shadow-xl border border-yellow-100">
           <div className="flex justify-between items-center mb-3">
             <div>
               <h3 className="text-lg font-black text-gray-800">Level {levelConfig.id}</h3>
               <p className="text-gray-400 text-xs">Target Capacity</p>
             </div>
             <div className="text-3xl font-mono font-bold text-yellow-600 tracking-tighter">{levelConfig.capacity}</div>
           </div>

           <div className="bg-slate-50 rounded-lg p-3 mb-4 border border-slate-100">
             <div className="flex justify-between text-xs font-bold text-gray-500 mb-1">
               <span>KERNELS</span>
               <span className={`${isOver ? 'text-red-500' : hasWon ? 'text-green-500' : 'text-gray-700'}`}>
                 {currentTotal} / {levelConfig.capacity}
               </span>
             </div>
             <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
               <div 
                 className={`h-full transition-all duration-300 ${isOver ? 'bg-red-500' : hasWon ? 'bg-green-500' : 'bg-yellow-400'}`}
                 style={{ width: `${Math.min(100, (currentTotal / levelConfig.capacity) * 100)}%` }}
               />
             </div>
             <div className="flex justify-between mt-1 text-[10px] font-bold uppercase">
               {isOver ? <span className="text-red-500">Over!</span> : <span>&nbsp;</span>}
               {hasWon && <span className="text-green-600 animate-bounce">Match!</span>}
             </div>
           </div>

           <div className="space-y-2">
             <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Add Group</p>
             <div className="grid grid-cols-3 gap-2">
               {levelConfig.groups.map((size, idx) => (
                 <button
                   key={idx}
                   onClick={() => handleAddGroup(size)}
                   disabled={hasWon || isOver || hasFailed}
                   className="py-3 rounded-xl bg-gradient-to-br from-yellow-50 to-yellow-100 hover:from-yellow-200 hover:to-yellow-300 border border-yellow-200 text-yellow-800 font-black text-lg transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm hover:shadow-md"
                 >
                   {size}
                 </button>
               ))}
             </div>
           </div>

           <div className="flex gap-2 mt-4 pt-4 border-t border-gray-100">
             <button 
               onClick={handleUndo}
               disabled={currentKernels.length === 0 || hasWon || hasFailed}
               className="flex-1 py-2 bg-gray-100 hover:bg-gray-200 text-gray-600 font-bold text-sm rounded-lg transition-colors disabled:opacity-50"
             >
               <i className="fas fa-undo mr-1"></i> Undo
             </button>
             <button 
               onClick={handleReset}
               className={`flex-1 py-2 font-bold text-sm rounded-lg transition-colors ${hasFailed ? 'bg-red-500 text-white hover:bg-red-600 animate-pulse' : 'bg-red-50 hover:bg-red-100 text-red-500'}`}
               title="New Puzzle"
             >
               {hasFailed ? 'Retry' : 'Reset'}
             </button>
           </div>
           
           {/* Hint Section */}
           <div className="mt-3 min-h-[40px]">
               {attempts >= 3 && !hasWon && !showHint && !hasFailed && (
                   <button 
                     onClick={() => setShowHint(true)}
                     className="w-full py-1.5 bg-blue-50 text-blue-600 text-xs font-bold rounded-md animate-pulse hover:bg-blue-100 transition-colors"
                   >
                       Show Hint
                   </button>
               )}
               
               {showHint && !hasWon && !hasFailed && (
                   <div className="bg-blue-50 p-2 rounded-lg border border-blue-100 animate-in fade-in slide-in-from-top-2">
                       <p className="text-[10px] text-blue-400 font-bold uppercase mb-1">Solution:</p>
                       <div className="text-xs text-blue-800 font-mono">
                           {Object.entries(hintCounts).map(([size, count]) => (
                               <span key={size} className="block">
                                   {count} x {size}
                               </span>
                           ))}
                       </div>
                   </div>
               )}
           </div>

           <button 
              onClick={generateRound}
              className="w-full mt-2 text-gray-400 text-xs font-bold hover:text-gray-600 transition-colors"
           >
             <i className="fas fa-arrow-left mr-1"></i> Back
           </button>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#fdfaf0] p-6 selection:bg-yellow-200">
      {activeLevel ? renderGame() : renderLevelSelect()}
    </div>
  );
};

export default KernelLogicGame;
