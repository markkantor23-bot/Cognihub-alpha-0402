
import React, { useState } from 'react';
import ImpulseControlGame from './ImpulseControlGame';
import CountdownGame from './CountdownGame';
import KernelLogicGame from './KernelLogicGame';
import TicWhaToeGame from './TicWhaToeGame';
import NeuroSprintGame from './NeuroSprintGame';

interface ImpulseControlHubProps {
  onBackToMain: () => void;
}

type GameMode = 'menu' | 'basketball' | 'countdown' | 'kernel-logic' | 'tic-wha-toe' | 'neuro-sprint';

// Custom Kiwi Bird SVG for the Menu Card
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

const ImpulseControlHub: React.FC<ImpulseControlHubProps> = ({ onBackToMain }) => {
  const [activeMode, setActiveMode] = useState<GameMode>('menu');

  if (activeMode === 'basketball') {
    return <ImpulseControlGame onExit={() => setActiveMode('menu')} />;
  }

  if (activeMode === 'countdown') {
    return <CountdownGame onExit={() => setActiveMode('menu')} />;
  }

  if (activeMode === 'kernel-logic') {
    return <KernelLogicGame onExit={() => setActiveMode('menu')} />;
  }

  if (activeMode === 'tic-wha-toe') {
    return <TicWhaToeGame onExit={() => setActiveMode('menu')} />;
  }
  
  if (activeMode === 'neuro-sprint') {
    return <NeuroSprintGame onExit={() => setActiveMode('menu')} />;
  }

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 animate-in fade-in zoom-in-95 duration-700">
      <div className="text-center mb-6 sm:mb-8">
        <h1 className="text-3xl sm:text-5xl font-black text-gray-800 tracking-tight">Impulse Control Hub</h1>
        <p className="text-gray-500 mt-2 sm:mt-4 text-sm sm:text-lg">Select a specialized exercise to train your inhibitory control and focus.</p>
      </div>

      {/* Grid updated to accommodate smaller cards - 5 columns on large screens */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4 max-w-7xl mx-auto">
        {/* Game 1: Basketball */}
        <button 
          onClick={() => setActiveMode('basketball')}
          className="group relative bg-slate-900 rounded-[1.5rem] overflow-hidden shadow-xl transition-all hover:-translate-y-1 hover:shadow-orange-200/50"
        >
          <div className="absolute inset-0 opacity-40 group-hover:opacity-60 transition-opacity">
            <img 
              src="https://images.unsplash.com/photo-1544919982-b61976f0ba43?q=80&w=800&auto=format&fit=crop" 
              alt="Basketball Court" 
              className="w-full h-full object-cover"
            />
          </div>
          <div className="relative p-3 flex flex-col items-center text-center text-white h-[225px] justify-end bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent">
            <div className="w-12 h-12 bg-orange-500 rounded-xl flex items-center justify-center mb-2 shadow-lg group-hover:scale-110 transition-transform">
              <i className="fas fa-basketball-ball text-xl"></i>
            </div>
            <h3 className="text-base font-bold mb-1">Cognitive Court</h3>
            <p className="text-slate-300 text-xs leading-tight mb-2 line-clamp-2">Train Go/No-Go inhibition targets.</p>
            <div className="px-3 py-1 bg-white/10 rounded-full text-[0.6rem] font-bold tracking-widest uppercase backdrop-blur-md border border-white/20">
              Start
            </div>
          </div>
        </button>

        {/* Game 2: Countdown */}
        <button 
          onClick={() => setActiveMode('countdown')}
          className="group relative bg-slate-900 rounded-[1.5rem] overflow-hidden shadow-xl transition-all hover:-translate-y-1 hover:shadow-pink-200/50"
        >
          <div className="absolute inset-0 opacity-40 group-hover:opacity-60 transition-opacity">
            <img 
              src="https://images.unsplash.com/photo-1518133910546-b6c2fb7d79e3?q=80&w=800&auto=format&fit=crop" 
              alt="Background showing various numbers" 
              className="w-full h-full object-cover"
            />
          </div>
          <div className="relative p-3 flex flex-col items-center text-center text-white h-[225px] justify-end bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent">
            <div className="w-12 h-12 bg-pink-600 rounded-xl flex items-center justify-center mb-2 shadow-lg group-hover:scale-110 transition-transform">
              <i className="fas fa-history text-xl"></i>
            </div>
            <h3 className="text-base font-bold mb-1">Countdown</h3>
            <p className="text-slate-300 text-xs leading-tight mb-2 line-clamp-2">Sequence processing & search.</p>
            <div className="px-3 py-1 bg-white/10 rounded-full text-[0.6rem] font-bold tracking-widest uppercase backdrop-blur-md border border-white/20">
              Start
            </div>
          </div>
        </button>

        {/* Game 3: Corn on the Cog */}
        <button 
          onClick={() => setActiveMode('kernel-logic')}
          className="group relative bg-slate-900 rounded-[1.5rem] overflow-hidden shadow-xl transition-all hover:-translate-y-1 hover:shadow-yellow-200/50"
        >
          <div className="absolute inset-0 opacity-70 group-hover:opacity-80 transition-opacity bg-yellow-950">
             <img 
               src="https://images.unsplash.com/photo-1551754655-cd27e38d2076?q=80&w=800&auto=format&fit=crop" 
               alt="Corn Field" 
               className="w-full h-full object-cover"
             />
          </div>
          <div className="relative p-3 flex flex-col items-center text-center text-white h-[225px] justify-end bg-gradient-to-t from-slate-900 via-slate-900/60 to-transparent">
            <div className="w-12 h-12 bg-yellow-500 rounded-xl flex items-center justify-center mb-2 shadow-lg group-hover:scale-110 transition-transform">
              <i className="fas fa-cubes text-xl"></i>
            </div>
            <h3 className="text-base font-bold mb-1">Corn on the Cog</h3>
            <p className="text-slate-200 text-xs leading-tight mb-2 line-clamp-2">Exact-fit logic puzzles.</p>
            <div className="px-3 py-1 bg-white/10 rounded-full text-[0.6rem] font-bold tracking-widest uppercase backdrop-blur-md border border-white/20">
              Start
            </div>
          </div>
        </button>

        {/* Game 4: Tic Wha Toe */}
        <button 
          onClick={() => setActiveMode('tic-wha-toe')}
          className="group relative bg-slate-900 rounded-[1.5rem] overflow-hidden shadow-xl transition-all hover:-translate-y-1 hover:shadow-green-200/50"
        >
          <div className="absolute inset-0 opacity-50 group-hover:opacity-70 transition-opacity">
             <img 
               src="https://images.unsplash.com/photo-1668901382969-8c73e450a1f5?q=80&w=800&auto=format&fit=crop" 
               alt="Tic Tac Toe Board" 
               className="w-full h-full object-cover"
             />
          </div>
          <div className="relative p-3 flex flex-col items-center text-center text-white h-[225px] justify-end bg-gradient-to-t from-slate-900 via-slate-900/60 to-transparent">
            <div className="w-12 h-12 bg-green-500 rounded-xl flex items-center justify-center mb-2 shadow-lg group-hover:scale-110 transition-transform text-lg">
              <KiwiBirdSVG className="w-8 h-8" />
            </div>
            <h3 className="text-base font-bold mb-1">Tic Whā Toe</h3>
            <p className="text-slate-200 text-xs leading-tight mb-2 line-clamp-2">4x4 Strategy Challenge.</p>
            <div className="px-3 py-1 bg-white/10 rounded-full text-[0.6rem] font-bold tracking-widest uppercase backdrop-blur-md border border-white/20">
              Start
            </div>
          </div>
        </button>

        {/* Game 5: Neurosprint */}
        <button 
          onClick={() => setActiveMode('neuro-sprint')}
          className="group relative bg-slate-900 rounded-[1.5rem] overflow-hidden shadow-xl transition-all hover:-translate-y-1 hover:shadow-indigo-200/50"
        >
          <div className="absolute inset-0 opacity-40 group-hover:opacity-60 transition-opacity">
            <img 
              src="https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?q=80&w=800&auto=format&fit=crop" 
              alt="Person going for a jog on a path" 
              className="w-full h-full object-cover"
            />
          </div>
          <div className="relative p-3 flex flex-col items-center text-center text-white h-[225px] justify-end bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent">
            <div className="w-12 h-12 bg-indigo-500 rounded-xl flex items-center justify-center mb-2 shadow-lg group-hover:scale-110 transition-transform">
              <i className="fas fa-tachometer-alt text-xl"></i>
            </div>
            <h3 className="text-base font-bold mb-1">Neurosprint</h3>
            <p className="text-slate-300 text-xs leading-tight mb-2 line-clamp-2">Fast-paced reaction trainer.</p>
            <div className="px-3 py-1 bg-white/10 rounded-full text-[0.6rem] font-bold tracking-widest uppercase backdrop-blur-md border border-white/20">
              Start
            </div>
          </div>
        </button>
      </div>

      <div className="mt-8 sm:mt-12 flex justify-center">
        <button 
          onClick={onBackToMain}
          className="flex items-center gap-2 text-gray-400 hover:text-gray-800 font-bold uppercase text-[0.6rem] sm:text-xs tracking-widest transition-colors"
        >
          <i className="fas fa-chevron-left"></i>
          Back to Main Dashboard
        </button>
      </div>
    </div>
  );
};

export default ImpulseControlHub;
