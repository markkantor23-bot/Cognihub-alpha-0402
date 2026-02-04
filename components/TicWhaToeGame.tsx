
import React, { useState, useEffect, useCallback } from 'react';
import { saveGameRecord } from '../utils/storage';

interface TicWhaToeGameProps {
  onExit: () => void;
}

type Player = 'X' | 'O' | null;
type Difficulty = 'easy' | 'medium' | 'hard';

const WINNING_COMBINATIONS = [
  // Rows
  [0, 1, 2, 3], [4, 5, 6, 7], [8, 9, 10, 11], [12, 13, 14, 15],
  // Columns
  [0, 4, 8, 12], [1, 5, 9, 13], [2, 6, 10, 14], [3, 7, 11, 15],
  // Diagonals
  [0, 5, 10, 15], [3, 6, 9, 12]
];

// Custom Kiwi Bird SVG Component
const KiwiBirdSVG = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 120 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
    <title>Kiwi Bird</title>
    {/* Legs */}
    <path d="M45 85 L45 95 L40 95 M50 95 L45 95" stroke="#3E2723" strokeWidth="3" strokeLinecap="round" />
    <path d="M65 85 L65 95 L60 95 M70 95 L65 95" stroke="#3E2723" strokeWidth="3" strokeLinecap="round" />

    {/* Long Beak - Straight (Shortened) */}
    <path d="M85 45 L 100 65" stroke="#F0E68C" strokeWidth="2" fill="none" strokeLinecap="round" />

    {/* Body - shaggy ellipse base */}
    <ellipse cx="55" cy="60" rx="35" ry="28" fill="#8D6E63" />
    
    {/* Shaggy Feathers - Lines simulating hair */}
    <g stroke="#5D4037" strokeWidth="1.5" strokeLinecap="round">
        <path d="M25 50 L30 45" /> <path d="M35 40 L40 35" /> <path d="M50 35 L55 30" />
        <path d="M20 60 L25 55" /> <path d="M30 70 L35 65" /> <path d="M45 80 L50 75" />
        <path d="M60 85 L65 80" /> <path d="M75 75 L80 70" /> <path d="M80 55 L85 50" />
        <path d="M40 55 L45 50" /> <path d="M55 50 L60 45" /> <path d="M65 40 L70 35" />
        <path d="M55 65 L60 60" /> <path d="M70 60 L75 55" />
        {/* Extra shagginess on back */}
        <path d="M30 38 L35 32" /> <path d="M45 32 L50 28" /> <path d="M60 32 L65 28" />
    </g>

    {/* Eye */}
    <circle cx="80" cy="42" r="2.5" fill="#212121" />
  </svg>
);

const TicWhaToeGame: React.FC<TicWhaToeGameProps> = ({ onExit }) => {
  const [board, setBoard] = useState<Player[]>(Array(16).fill(null));
  const [isPlayerTurn, setIsPlayerTurn] = useState(true); // Player is X (Kiwi)
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [winner, setWinner] = useState<Player | 'draw' | null>(null);
  const [winningLine, setWinningLine] = useState<number[]>([]);
  const [scores, setScores] = useState({ player: 0, cpu: 0, draws: 0 });
  const [isThinking, setIsThinking] = useState(false);

  // --- Game Logic ---

  const checkWinner = (squares: Player[]): { winner: Player | 'draw' | null, line: number[] } => {
    for (const combo of WINNING_COMBINATIONS) {
      const [a, b, c, d] = combo;
      if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c] && squares[a] === squares[d]) {
        return { winner: squares[a], line: combo };
      }
    }
    if (!squares.includes(null)) {
      return { winner: 'draw', line: [] };
    }
    return { winner: null, line: [] };
  };

  const handleSquareClick = (index: number) => {
    if (board[index] || winner || !isPlayerTurn || isThinking) return;

    const newBoard = [...board];
    newBoard[index] = 'X';
    setBoard(newBoard);
    
    const result = checkWinner(newBoard);
    if (result.winner) {
      endGame(result.winner, result.line);
    } else {
      setIsPlayerTurn(false);
    }
  };

  const endGame = (winState: Player | 'draw', line: number[]) => {
    setWinner(winState);
    setWinningLine(line);
    if (winState === 'X') setScores(s => ({ ...s, player: s.player + 1 }));
    else if (winState === 'O') setScores(s => ({ ...s, cpu: s.cpu + 1 }));
    else setScores(s => ({ ...s, draws: s.draws + 1 }));

    // SAVE RECORD
    saveGameRecord({
        gameType: 'tic-wha-toe',
        result: winState === 'X' ? 'win' : winState === 'O' ? 'loss' : 'draw',
        difficulty: difficulty
    });
  };

  const resetGame = () => {
    setBoard(Array(16).fill(null));
    setWinner(null);
    setWinningLine([]);
    setIsPlayerTurn(true);
    setIsThinking(false);
  };

  // --- AI Logic ---

  const getBestMove = useCallback((currentBoard: Player[], diff: Difficulty): number => {
    const emptyIndices = currentBoard.map((val, idx) => val === null ? idx : -1).filter(idx => idx !== -1);
    
    // Easy: Random
    if (diff === 'easy') {
      return emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
    }

    // Medium: Block immediate loss or take immediate win, else random
    if (diff === 'medium') {
      // Check for win
      for (let idx of emptyIndices) {
        const temp = [...currentBoard];
        temp[idx] = 'O';
        if (checkWinner(temp).winner === 'O') return idx;
      }
      // Check for block
      for (let idx of emptyIndices) {
        const temp = [...currentBoard];
        temp[idx] = 'X';
        if (checkWinner(temp).winner === 'X') return idx;
      }
      return emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
    }

    // Hard: Minimax with Alpha-Beta Pruning and Heuristics (Depth Limited)
    // 4x4 is too big for full minimax, so we limit depth.
    if (diff === 'hard') {
      const MAX_DEPTH = 3; // Keep it responsive
      
      const evaluate = (b: Player[]): number => {
        let score = 0;
        // Simple heuristic: count potential lines
        for (const line of WINNING_COMBINATIONS) {
           const [a, b, c, d] = line;
           const cells = [b[a], b[b], b[c], b[d]];
           const cpuCount = cells.filter(x => x === 'O').length;
           const playerCount = cells.filter(x => x === 'X').length;
           
           if (cpuCount === 4) return 10000; // Win
           if (playerCount === 4) return -10000; // Loss
           
           if (playerCount === 0) {
              if (cpuCount === 3) score += 100;
              if (cpuCount === 2) score += 10;
              if (cpuCount === 1) score += 1;
           }
           if (cpuCount === 0) {
              if (playerCount === 3) score -= 100;
              if (playerCount === 2) score -= 10;
              if (playerCount === 1) score -= 1;
           }
        }
        return score;
      };

      const minimax = (b: Player[], depth: number, alpha: number, beta: number, isMax: boolean): number => {
        const result = checkWinner(b);
        if (result.winner === 'O') return 10000 - depth; // Prefer faster wins
        if (result.winner === 'X') return -10000 + depth; // Prefer slower losses
        if (result.winner === 'draw') return 0;
        if (depth >= MAX_DEPTH) return evaluate(b);

        const available = b.map((v, i) => v === null ? i : -1).filter(i => i !== -1);

        if (isMax) {
          let maxEval = -Infinity;
          for (const move of available) {
            b[move] = 'O';
            const ev = minimax(b, depth + 1, alpha, beta, false);
            b[move] = null;
            maxEval = Math.max(maxEval, ev);
            alpha = Math.max(alpha, ev);
            if (beta <= alpha) break;
          }
          return maxEval;
        } else {
          let minEval = Infinity;
          for (const move of available) {
            b[move] = 'X';
            const ev = minimax(b, depth + 1, alpha, beta, true);
            b[move] = null;
            minEval = Math.min(minEval, ev);
            beta = Math.min(beta, ev);
            if (beta <= alpha) break;
          }
          return minEval;
        }
      };

      let bestScore = -Infinity;
      let move = emptyIndices[0];

      // Shuffle empty indices to add variety if scores are equal
      const shuffledIndices = emptyIndices.sort(() => Math.random() - 0.5);

      for (const idx of shuffledIndices) {
        currentBoard[idx] = 'O';
        const score = minimax(currentBoard, 0, -Infinity, Infinity, false);
        currentBoard[idx] = null;
        if (score > bestScore) {
          bestScore = score;
          move = idx;
        }
      }
      return move;
    }

    return 0; // Fallback
  }, []);

  // CPU Turn Effect
  useEffect(() => {
    if (!isPlayerTurn && !winner) {
      setIsThinking(true);
      // Small delay for realism
      const timer = setTimeout(() => {
        const move = getBestMove([...board], difficulty);
        const newBoard = [...board];
        newBoard[move] = 'O';
        setBoard(newBoard);
        setIsThinking(false);
        
        const result = checkWinner(newBoard);
        if (result.winner) {
          endGame(result.winner, result.line);
        } else {
          setIsPlayerTurn(true);
        }
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [isPlayerTurn, winner, board, difficulty, getBestMove]);

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-8 flex flex-col items-center animate-in fade-in duration-500">
      {/* Header */}
      <div className="w-full max-w-2xl flex justify-between items-center mb-8">
        <div>
           <h1 className="text-4xl font-black text-slate-800 tracking-tight">Tic Whā Toe</h1>
           <p className="text-slate-500 text-sm flex items-center">
             4-in-a-row strategy | 
             <span className="text-[#8D6E63] font-bold mx-1 flex items-center"><KiwiBirdSVG className="w-5 h-5 mr-1" /> Kiwi</span> 
             vs 
             <span className="text-blue-600 font-bold ml-1">🐑 Sheep</span>
           </p>
        </div>
        <button 
           onClick={onExit}
           className="px-4 py-2 bg-slate-200 hover:bg-slate-300 rounded-lg text-slate-600 font-bold transition-colors"
        >
           Exit
        </button>
      </div>

      <div className="w-full max-w-4xl flex flex-col md:flex-row gap-8 items-start justify-center">
        
        {/* Left: Controls & Score */}
        <div className="w-full md:w-64 flex flex-col gap-4">
           {/* Difficulty Card */}
           <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 block">CPU Difficulty</label>
              <div className="flex flex-col gap-2">
                 {(['easy', 'medium', 'hard'] as const).map(d => (
                    <button
                       key={d}
                       onClick={() => { setDifficulty(d); resetGame(); }}
                       className={`w-full py-2 px-4 rounded-lg text-left text-sm font-bold capitalize transition-all border-2 ${
                          difficulty === d 
                          ? 'border-blue-500 bg-blue-50 text-blue-700' 
                          : 'border-transparent hover:bg-slate-50 text-slate-600'
                       }`}
                    >
                       <div className="flex justify-between items-center">
                          {d}
                          {difficulty === d && <i className="fas fa-check-circle"></i>}
                       </div>
                    </button>
                 ))}
              </div>
           </div>

           {/* Score Card */}
           <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 block">Scoreboard</label>
              <div className="space-y-3">
                 <div className="flex justify-between items-center">
                    <span className="flex items-center gap-2 font-bold text-slate-700">
                      <KiwiBirdSVG className="w-6 h-6" /> Wins
                    </span>
                    <span className="text-xl font-mono font-black text-green-600">{scores.player}</span>
                 </div>
                 <div className="flex justify-between items-center">
                    <span className="flex items-center gap-2 font-bold text-slate-700"><span className="text-xl">🐑</span> Losses</span>
                    <span className="text-xl font-mono font-black text-red-500">{scores.cpu}</span>
                 </div>
                 <div className="flex justify-between items-center">
                    <span className="flex items-center gap-2 font-bold text-slate-500">
                       <i className="fas fa-handshake w-6 text-center"></i> Draws
                    </span>
                    <span className="text-xl font-mono font-black text-slate-500">{scores.draws}</span>
                 </div>
              </div>
           </div>

           <button 
             onClick={resetGame}
             className="w-full py-3 bg-slate-800 text-white font-bold rounded-xl hover:bg-slate-700 shadow-lg shadow-slate-200 transition-all active:scale-95"
           >
             Reset Game
           </button>
        </div>

        {/* Right: The Grid */}
        <div className="relative">
           {/* Status Banner */}
           <div className={`mb-4 text-center py-2 px-6 rounded-full font-bold text-sm shadow-sm transition-colors border flex items-center justify-center gap-2 ${
              winner 
                ? winner === 'draw' ? 'bg-slate-100 text-slate-600 border-slate-200' : 'bg-yellow-100 text-yellow-700 border-yellow-200'
                : isPlayerTurn ? 'bg-green-100 text-green-700 border-green-200' : 'bg-blue-100 text-blue-700 border-blue-200'
           }`}>
              {winner ? (
                 winner === 'draw' ? "It's a Draw!" : (winner === 'X' ? <><KiwiBirdSVG className="w-5 h-5" /> Kiwi Wins!</> : <><span className="text-xl">🐑</span>Sheep Wins!</>)
              ) : (
                 isPlayerTurn ? <><span className="mr-1">Your Turn</span><KiwiBirdSVG className="w-5 h-5" /></> : "CPU Thinking..."
              )}
           </div>

           <div className="bg-white p-3 sm:p-4 rounded-2xl shadow-xl border-4 border-slate-200">
              <div className="grid grid-cols-4 gap-2 sm:gap-3 w-[300px] h-[300px] sm:w-[400px] sm:h-[400px]">
                 {board.map((cell, idx) => {
                    const isWinningCell = winningLine.includes(idx);
                    return (
                       <button
                          key={idx}
                          onClick={() => handleSquareClick(idx)}
                          disabled={!!cell || !!winner || !isPlayerTurn}
                          className={`
                             rounded-xl flex items-center justify-center transition-all duration-300
                             ${cell ? 'bg-slate-50 shadow-inner' : 'bg-slate-100 hover:bg-slate-200'}
                             ${isWinningCell ? 'bg-yellow-200 scale-105 shadow-lg border-2 border-yellow-400 z-10' : ''}
                             ${!cell && isPlayerTurn && !winner ? 'cursor-pointer' : 'cursor-default'}
                          `}
                       >
                          <span className={`transform transition-all duration-300 w-full h-full p-2 flex items-center justify-center ${cell ? 'scale-100 opacity-100' : 'scale-0 opacity-0'}`}>
                             {cell === 'X' ? <KiwiBirdSVG className="w-full h-full drop-shadow-md" /> : cell === 'O' ? <span className="text-3xl sm:text-5xl">🐑</span> : ''}
                          </span>
                       </button>
                    );
                 })}
              </div>
           </div>

           {/* Winner Overlay Animation */}
           {winner && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
                 <div className="text-9xl animate-bounce drop-shadow-2xl">
                    {winner === 'X' ? <KiwiBirdSVG className="w-32 h-32" /> : winner === 'O' ? '🐑' : '🤝'}
                 </div>
              </div>
           )}
        </div>

      </div>
    </div>
  );
};

export default TicWhaToeGame;
