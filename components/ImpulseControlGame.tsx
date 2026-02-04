
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { GameState } from '../types';
import { saveGameRecord } from '../utils/storage';

interface ImpulseControlGameProps {
  onExit?: () => void;
}

const BALL_TYPES = [
  { type: 'basketball', color: '#f97316', points: 10, isTarget: true, icon: 'fa-basketball-ball' },
  { type: 'bowlingball', color: '#334155', points: -25, isTarget: false, icon: 'fa-bowling-ball' },
  { type: 'tennisball', color: '#bef264', points: -15, isTarget: false, icon: 'fa-volleyball-ball' },
];

const ImpulseControlGame: React.FC<ImpulseControlGameProps> = ({ onExit }) => {
  const [gameState, setGameState] = useState<GameState>({
    score: 0,
    misses: 0,
    isActive: false,
    message: 'Focus: Tap only Basketballs!',
    highScore: parseInt(localStorage.getItem('cognihub_game_highscore') || '0'),
  });

  const [currentBall, setCurrentBall] = useState<number | null>(null);
  const [showBall, setShowBall] = useState(false);
  const [ballPosition, setBallPosition] = useState({ top: '50%', left: '50%' });
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const spawnBall = useCallback(() => {
    if (!gameState.isActive) return;

    setShowBall(false);
    
    // Random delay between balls (0.8s to 2.3s)
    const delay = 800 + Math.random() * 1500;
    
    timerRef.current = setTimeout(() => {
      const randomIndex = Math.floor(Math.random() * BALL_TYPES.length);
      setCurrentBall(randomIndex);
      
      // Random position within the court
      const randomTop = 20 + Math.random() * 50; // 20% to 70%
      const randomLeft = 20 + Math.random() * 60; // 20% to 80%
      setBallPosition({ top: `${randomTop}%`, left: `${randomLeft}%` });
      
      setShowBall(true);

      // Ball disappears faster as score increases to add difficulty
      const timeLimit = Math.max(600, 1100 - (gameState.score / 2));
      
      timerRef.current = setTimeout(() => {
        setShowBall((prev) => {
          if (prev && BALL_TYPES[randomIndex].isTarget) {
            setGameState(s => ({ ...s, misses: s.misses + 1 }));
          }
          return false;
        });
        spawnBall();
      }, timeLimit);
    }, delay);
  }, [gameState.isActive, gameState.score]);

  const handleAction = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!gameState.isActive) return;

    if (!showBall || currentBall === null) {
      // Punish clicking empty court
      setGameState(s => ({ ...s, score: Math.max(0, s.score - 5) }));
      return;
    };

    const ball = BALL_TYPES[currentBall];
    if (ball.isTarget) {
      setGameState(s => ({ ...s, score: s.score + ball.points }));
    } else {
      setGameState(s => ({ ...s, score: Math.max(0, s.score + ball.points), misses: s.misses + 1 }));
    }
    
    setShowBall(false);
  };

  const startGame = () => {
    setGameState({
      ...gameState,
      score: 0,
      misses: 0,
      isActive: true,
      message: 'Go! Go! Go!',
    });
  };

  const stopGame = useCallback(() => {
    setGameState(s => {
      // SAVE RECORD HERE
      if (s.score > 0 || s.misses > 0) {
          saveGameRecord({
              gameType: 'basketball',
              score: s.score,
              misses: s.misses
          });
      }

      const newHigh = Math.max(s.score, s.highScore);
      localStorage.setItem('cognihub_game_highscore', newHigh.toString());
      return {
        ...s,
        isActive: false,
        highScore: newHigh,
        message: `Training Complete! Score: ${s.score}`
      };
    });
    if (timerRef.current) clearTimeout(timerRef.current);
    setShowBall(false);
  }, []);

  useEffect(() => {
    if (gameState.isActive) {
      spawnBall();
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [gameState.isActive, spawnBall]);

  useEffect(() => {
    if (gameState.misses >= 5) {
      stopGame();
    }
  }, [gameState.misses, stopGame]);

  return (
    <div className="max-w-2xl mx-auto p-4 flex flex-col items-center select-none">
      <div className="w-full bg-slate-900 rounded-[2rem] p-3 text-white relative overflow-hidden shadow-xl h-[350px] sm:h-[400px] flex flex-col border-4 border-slate-800">
        
        {/* Top UI Bar */}
        <div className="flex justify-between items-center mb-2 z-20 bg-slate-900/40 p-2 rounded-xl backdrop-blur-md">
          <div className="flex flex-col w-16 sm:w-20">
            <span className="text-blue-400 text-[0.45rem] sm:text-[0.55rem] font-black uppercase tracking-[0.2em]">Score</span>
            <span className="text-xl sm:text-2xl font-mono leading-none">{gameState.score}</span>
          </div>
          
          <div className="hidden md:block text-center px-4 flex-1">
            <h2 className={`text-sm sm:text-base font-bold transition-all ${gameState.isActive ? 'text-green-400 animate-pulse' : 'text-slate-400'}`}>
              {gameState.message}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex flex-col items-end">
              <span className="text-red-400 text-[0.45rem] sm:text-[0.55rem] font-black uppercase tracking-[0.2em] mb-1">Misses</span>
              <div className="flex gap-1">
                {[...Array(5)].map((_, i) => (
                  <div 
                    key={i} 
                    className={`w-2 h-2 sm:w-3 sm:h-3 rounded-sm rotate-45 border-2 transition-all duration-300 ${
                      i < gameState.misses 
                      ? 'bg-red-500 border-red-400 shadow-[0_0_10px_rgba(239,68,68,0.8)]' 
                      : 'bg-slate-800 border-slate-700'
                    }`} 
                  />
                ))}
              </div>
            </div>

            {/* Exit Button during gameplay */}
            {gameState.isActive && onExit && (
              <button 
                onClick={(e) => { e.stopPropagation(); stopGame(); onExit(); }}
                className="ml-2 w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-slate-800 hover:bg-red-500/80 text-white/50 hover:text-white flex items-center justify-center transition-all border border-slate-700 hover:border-red-400"
                title="Quit to Menu"
              >
                <i className="fas fa-times text-[0.6rem] sm:text-xs"></i>
              </button>
            )}
          </div>
        </div>

        {/* The Basketball Court Area */}
        <div 
          className="flex-1 relative rounded-xl overflow-hidden shadow-inner group cursor-crosshair"
          onClick={handleAction}
          style={{
            backgroundImage: 'url("https://images.unsplash.com/photo-1544919982-b61976f0ba43?q=80&w=2000&auto=format&fit=crop")',
            backgroundSize: 'cover',
            backgroundPosition: 'center'
          }}
        >
          {/* Court Overlay to dim background for better visibility */}
          <div className="absolute inset-0 bg-blue-950/30 backdrop-brightness-75 pointer-events-none" />

          {/* Perspective Hoop - Scaled Down */}
          <div className="absolute top-4 sm:top-8 left-1/2 -translate-x-1/2 w-16 h-16 sm:w-24 sm:h-24 flex flex-col items-center pointer-events-none opacity-80 scale-75 sm:scale-90 origin-top">
            <div className="w-24 h-14 border-4 border-slate-200/50 rounded-md flex items-center justify-center bg-white/10 backdrop-blur-sm">
                <div className="w-8 h-6 border-2 border-red-500/50 mt-2" />
            </div>
            <div className="w-12 h-1.5 bg-red-600 rounded-full -mt-0.5" />
            <div className="w-10 h-12 bg-white/20 border-x-2 border-b-2 border-dashed border-white/40 rounded-b-lg" 
                 style={{ clipPath: 'polygon(0% 0%, 100% 0%, 80% 100%, 20% 100%)' }} />
          </div>
          
          {/* Target Element */}
          {showBall && currentBall !== null && (
            <div 
              className="absolute w-12 h-12 sm:w-16 sm:h-16 rounded-full flex items-center justify-center transition-all animate-in zoom-in-50 duration-200 drop-shadow-[0_10px_10px_rgba(0,0,0,0.5)]"
              style={{ 
                top: ballPosition.top, 
                left: ballPosition.left,
                transform: 'translate(-50%, -50%)',
                backgroundColor: BALL_TYPES[currentBall].color,
                border: '2px solid rgba(255,255,255,0.2)'
              }}
            >
              <i className={`fas ${BALL_TYPES[currentBall].icon} text-xl sm:text-3xl text-black/30`}></i>
              
              {/* Ripple Effect for high attention */}
              <div className="absolute inset-0 rounded-full animate-ping border-2 border-white/20 opacity-20 pointer-events-none" />
            </div>
          )}

          {/* Start/Game Over Screen Overlay */}
          {!gameState.isActive && (
            <div className="absolute inset-0 bg-slate-900/90 flex flex-col items-center justify-center z-30 backdrop-blur-md">
              <div className="relative mb-2 sm:mb-4">
                <i className="fas fa-basketball-ball text-4xl sm:text-6xl text-orange-500 animate-bounce"></i>
                <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-8 sm:w-12 h-1.5 bg-black/40 blur-sm rounded-full" />
              </div>
              
              <h3 className="text-lg sm:text-2xl font-black mb-1 sm:mb-2 tracking-tight text-center">COGNITIVE COURT</h3>
              <p className="text-slate-400 mb-4 sm:mb-6 max-w-[200px] sm:max-w-xs text-center px-4 leading-relaxed text-xs sm:text-sm">
                {gameState.score > 0 ? `Score: ${gameState.score}` : "Tap basketballs. Avoid others."}
              </p>
              
              <div className="flex flex-col items-center gap-2 sm:gap-3 w-full px-8">
                <button 
                  onClick={(e) => { e.stopPropagation(); startGame(); }}
                  className="w-full max-w-[200px] px-6 py-2 sm:px-8 sm:py-3 bg-gradient-to-r from-orange-600 to-orange-400 hover:from-orange-500 hover:to-orange-300 rounded-full font-black text-sm sm:text-base transition-all hover:scale-105 shadow-[0_0_20px_rgba(249,115,22,0.4)] active:scale-95"
                >
                  {gameState.score > 0 ? "RETRY" : "START"}
                </button>
                
                {onExit && (
                  <button 
                    onClick={(e) => { e.stopPropagation(); onExit(); }}
                    className="w-full max-w-[200px] px-6 py-2 sm:px-8 sm:py-2 bg-slate-800 hover:bg-slate-700 rounded-full font-bold text-xs sm:text-sm text-slate-300 transition-all active:scale-95 flex items-center justify-center gap-2 border border-slate-700"
                  >
                    <i className="fas fa-sign-out-alt"></i>
                    EXIT
                  </button>
                )}

                <div className="text-slate-500 text-[0.5rem] sm:text-[0.6rem] uppercase font-bold tracking-widest mt-1">
                   Best: {gameState.highScore}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Legend */}
        <div className="mt-2 sm:mt-4 flex justify-between items-center text-[0.45rem] sm:text-[0.55rem] font-bold tracking-widest text-slate-500 w-full px-2">
            <div className="flex gap-2 sm:gap-3">
              <div className="flex items-center gap-1">
                <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-orange-500" />
                <span>TAP</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-slate-600" />
                <span>AVOID</span>
              </div>
            </div>
            <div className="flex items-center gap-1">
                <i className="fas fa-history text-blue-500 text-[0.5rem]"></i>
                <span>RAMPS UP</span>
            </div>
        </div>
      </div>

      {/* Benefits Info - Smaller */}
      <div className="mt-4 sm:mt-6 grid grid-cols-1 md:grid-cols-3 gap-3 w-full max-w-2xl">
        <div className="bg-white p-3 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-3 hover:shadow-md transition-shadow">
          <div className="w-8 h-8 bg-orange-100 text-orange-600 rounded-xl flex items-center justify-center shrink-0">
            <i className="fas fa-stop-circle text-sm"></i>
          </div>
          <div>
            <h4 className="font-bold text-slate-800 text-xs">Inhibitory</h4>
            <p className="text-[0.6rem] text-slate-500 leading-tight">Stop automatic responses.</p>
          </div>
        </div>
        <div className="bg-white p-3 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-3 hover:shadow-md transition-shadow">
          <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center shrink-0">
            <i className="fas fa-bolt text-sm"></i>
          </div>
          <div>
            <h4 className="font-bold text-slate-800 text-xs">Speed</h4>
            <p className="text-[0.6rem] text-slate-500 leading-tight">Faster classification.</p>
          </div>
        </div>
        <div className="bg-white p-3 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-3 hover:shadow-md transition-shadow">
          <div className="w-8 h-8 bg-green-100 text-green-600 rounded-xl flex items-center justify-center shrink-0">
            <i className="fas fa-bullseye text-sm"></i>
          </div>
          <div>
            <h4 className="font-bold text-slate-800 text-xs">Attention</h4>
            <p className="text-[0.6rem] text-slate-500 leading-tight">Filter out "noise".</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImpulseControlGame;
