
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { saveGameRecord } from '../utils/storage';

interface CountdownGameProps {
  onExit?: () => void;
}

interface GameItem {
  id: number;
  value: number | string;
  isNumber: boolean;
  x: number;
  y: number;
  clicked: boolean;
}

const CountdownGame: React.FC<CountdownGameProps> = ({ onExit }) => {
  const [gameState, setGameState] = useState<'start' | 'playing' | 'gameover'>('start');
  const [score, setScore] = useState(0);
  const [targetNumber, setTargetNumber] = useState(10);
  const [items, setItems] = useState<GameItem[]>([]);
  const [timer, setTimer] = useState(30);
  const [highScore, setHighScore] = useState(parseInt(localStorage.getItem('cognihub_countdown_highscore') || '0'));
  const [maxTargetReached, setMaxTargetReached] = useState(10);
  
  const timerInterval = useRef<ReturnType<typeof setInterval> | null>(null);

  const generateLevel = useCallback((max: number) => {
    const newItems: GameItem[] = [];
    const usedPositions: { x: number; y: number }[] = [];

    const isTooClose = (x: number, y: number) => {
      return usedPositions.some(p => Math.sqrt(Math.pow(p.x - x, 2) + Math.pow(p.y - y, 2)) < 12);
    };

    // Add numbers from max down to 1
    for (let i = 1; i <= max; i++) {
      let x, y;
      do {
        x = 10 + Math.random() * 80;
        y = 15 + Math.random() * 70;
      } while (isTooClose(x, y));
      usedPositions.push({ x, y });
      newItems.push({ id: i, value: i, isNumber: true, x, y, clicked: false });
    }

    // Add distractors
    const distractorCount = Math.floor(max / 2) + 5;
    const symbols = ['?', '!', '#', '@', '$', '&', '%', 'X'];
    for (let i = 0; i < distractorCount; i++) {
      let x, y;
      do {
        x = 10 + Math.random() * 80;
        y = 15 + Math.random() * 70;
      } while (isTooClose(x, y));
      usedPositions.push({ x, y });
      newItems.push({ 
        id: max + i + 1, 
        value: symbols[Math.floor(Math.random() * symbols.length)], 
        isNumber: false, 
        x, 
        y, 
        clicked: false 
      });
    }

    setItems(newItems);
    setTargetNumber(max);
    setMaxTargetReached(max);
  }, []);

  const startGame = () => {
    setScore(0);
    setTimer(30);
    setGameState('playing');
    generateLevel(10);
  };

  const handleItemClick = (item: GameItem) => {
    if (gameState !== 'playing') return;

    if (item.isNumber && item.value === targetNumber) {
      // Correct click
      setItems(prev => prev.map(i => i.id === item.id ? { ...i, clicked: true } : i));
      const nextTarget = targetNumber - 1;
      setTargetNumber(nextTarget);
      setScore(s => s + 50);

      if (nextTarget === 0) {
        // Level complete
        setScore(s => s + timer * 10); // Time bonus
        const nextMax = Math.min(25, items.filter(i => i.isNumber).length + 5);
        generateLevel(nextMax);
      }
    } else {
      // Penalty for wrong click
      setScore(s => Math.max(0, s - 20));
      setTimer(t => Math.max(0, t - 2));
    }
  };

  useEffect(() => {
    if (gameState === 'playing') {
      timerInterval.current = setInterval(() => {
        setTimer(t => {
          if (t <= 1) {
            setGameState('gameover');
            return 0;
          }
          return t - 1;
        });
      }, 1000);
    } else {
      if (timerInterval.current) clearInterval(timerInterval.current);
    }
    return () => {
      if (timerInterval.current) clearInterval(timerInterval.current);
    };
  }, [gameState]);

  useEffect(() => {
    if (gameState === 'gameover') {
      // Save record
      if (score > 0) {
          saveGameRecord({
              gameType: 'countdown',
              score: score,
              level: maxTargetReached
          });
      }

      if (score > highScore) {
        setHighScore(score);
        localStorage.setItem('cognihub_countdown_highscore', score.toString());
      }
    }
  }, [gameState, score, highScore, maxTargetReached]);

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-6 flex flex-col items-center select-none">
      <div className="w-full bg-slate-900 rounded-[2.5rem] p-2 sm:p-8 text-white relative overflow-hidden shadow-2xl h-[500px] sm:h-[600px] flex flex-col border-4 sm:border-8 border-slate-800">
        
        {/* Game UI */}
        <div className="flex justify-between items-center mb-2 sm:mb-6 z-20 bg-black/40 p-2 sm:p-4 rounded-2xl backdrop-blur-md border border-white/10">
          <div className="flex flex-col w-20 sm:w-24">
            <span className="text-cyan-400 text-[0.55rem] sm:text-[0.65rem] font-black uppercase tracking-widest">Score</span>
            <span className="text-2xl sm:text-3xl font-mono text-cyan-50">{score}</span>
          </div>
          
          <div className="text-center flex-1">
            <span className="text-pink-400 text-[0.55rem] sm:text-[0.65rem] font-black uppercase tracking-widest block mb-1">Target</span>
            <div className="text-2xl sm:text-4xl font-black bg-pink-500/20 px-4 sm:px-6 py-1 rounded-xl border border-pink-500/40 animate-pulse inline-block">
              {targetNumber}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <div className="flex flex-col items-end">
              <span className="text-yellow-400 text-[0.55rem] sm:text-[0.65rem] font-black uppercase tracking-widest">Time</span>
              <span className={`text-2xl sm:text-3xl font-mono ${timer < 10 ? 'text-red-500 animate-bounce' : 'text-yellow-100'}`}>
                {timer}s
              </span>
            </div>

            {/* Exit Button during gameplay */}
            {gameState === 'playing' && onExit && (
              <button 
                onClick={onExit}
                className="ml-1 sm:ml-2 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-slate-800/50 hover:bg-red-500/80 text-white/50 hover:text-white flex items-center justify-center transition-all border border-white/10 hover:border-red-400"
                title="Quit to Menu"
              >
                <i className="fas fa-times text-xs sm:text-base"></i>
              </button>
            )}
          </div>
        </div>

        {/* Game Canvas */}
        <div className="flex-1 relative rounded-2xl overflow-hidden bg-slate-950 border border-white/5 shadow-inner">
          {/* Grid Background */}
          <div className="absolute inset-0 opacity-10" style={{ 
            backgroundImage: 'linear-gradient(#4f46e5 1px, transparent 1px), linear-gradient(90deg, #4f46e5 1px, transparent 1px)',
            backgroundSize: '40px 40px'
          }} />

          {gameState === 'playing' ? (
            items.map((item) => (
              !item.clicked && (
                <button
                  key={item.id}
                  onClick={() => handleItemClick(item)}
                  className={`absolute transform -translate-x-1/2 -translate-y-1/2 w-10 h-10 sm:w-14 sm:h-14 rounded-xl flex items-center justify-center font-black text-lg sm:text-xl transition-all hover:scale-110 active:scale-90
                    ${item.isNumber 
                      ? 'bg-blue-600/20 border-2 border-blue-500 text-blue-100 shadow-[0_0_15px_rgba(59,130,246,0.3)]' 
                      : 'bg-slate-800/40 border-2 border-slate-700 text-slate-500 opacity-60'
                    }`}
                  style={{ top: `${item.y}%`, left: `${item.x}%` }}
                >
                  {item.value}
                </button>
              )
            ))
          ) : (
            <div className="absolute inset-0 bg-slate-900/90 flex flex-col items-center justify-center z-30 backdrop-blur-md">
              <div className="relative mb-4 sm:mb-8 text-center">
                <i className="fas fa-clock text-5xl sm:text-7xl text-pink-500 mb-2 sm:mb-4"></i>
                <h3 className="text-2xl sm:text-4xl font-black tracking-tighter">COUNTDOWN</h3>
              </div>
              
              <p className="text-slate-400 mb-6 sm:mb-10 max-w-sm text-center px-4 sm:px-6 leading-relaxed text-sm sm:text-base">
                {gameState === 'gameover' 
                  ? `Time's up! You scored ${score} points.` 
                  : "Click the numbers in descending order (highest to lowest) while ignoring the distractors."}
              </p>
              
              <div className="flex flex-col items-center gap-3 sm:gap-4 w-full px-8 sm:px-12">
                <button 
                  onClick={startGame}
                  className="w-full max-w-xs px-8 py-3 sm:px-12 sm:py-5 bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 rounded-full font-black text-base sm:text-xl transition-all hover:scale-105 shadow-[0_0_30px_rgba(236,72,153,0.3)] active:scale-95"
                >
                  {gameState === 'gameover' ? "TRY AGAIN" : "START SESSION"}
                </button>
                
                {onExit && (
                  <button 
                    onClick={onExit}
                    className="w-full max-w-xs px-8 py-3 sm:px-12 sm:py-4 bg-slate-800 hover:bg-slate-700 rounded-full font-bold text-sm sm:text-lg text-slate-300 transition-all active:scale-95 flex items-center justify-center gap-2 sm:gap-3 border border-slate-700"
                  >
                    <i className="fas fa-sign-out-alt"></i>
                    EXIT MENU
                  </button>
                )}

                <div className="text-slate-500 text-[0.6rem] sm:text-xs uppercase font-bold tracking-widest mt-1 sm:mt-2">
                   BEST PERFORMANCE: {highScore}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Info */}
        <div className="mt-4 sm:mt-6 flex justify-between items-center text-[0.55rem] sm:text-[0.65rem] font-bold tracking-widest text-slate-500 w-full px-2">
            <div className="flex gap-2 sm:gap-4 italic">
              <span>HIGHEST FIRST</span>
              <span className="text-slate-700">|</span>
              <span>DESCENDING</span>
            </div>
            <div className="flex items-center gap-1 sm:gap-2">
                <i className="fas fa-brain text-pink-500"></i>
                <span className="hidden sm:inline">COGNITIVE FLEXIBILITY</span>
                <span className="sm:hidden">FLEXIBILITY</span>
            </div>
        </div>
      </div>
    </div>
  );
};

export default CountdownGame;
