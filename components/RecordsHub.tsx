
import React, { useState, useEffect, useMemo } from 'react';
import { GameRecord, GameType } from '../types';
import { getGameRecords, clearRecords } from '../utils/storage';

interface RecordsHubProps {
  onBack: () => void;
}

const formatDate = (ts: number) => {
  return new Date(ts).toLocaleString('en-US', {
    month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit'
  });
};

const RecordsHub: React.FC<RecordsHubProps> = ({ onBack }) => {
  const [activeTab, setActiveTab] = useState<GameType>('basketball');
  const [records, setRecords] = useState<GameRecord[]>([]);
  const [viewMode, setViewMode] = useState<'chart' | 'list'>('chart');

  useEffect(() => {
    setRecords(getGameRecords());
  }, []);

  const filteredRecords = useMemo(() => {
    return records.filter(r => r.gameType === activeTab);
  }, [records, activeTab]);

  const stats = useMemo(() => {
    const total = filteredRecords.length;
    if (total === 0) return { total: 0, best: 0, avg: 0, winRate: 0 };

    if (activeTab === 'tic-wha-toe') {
      const wins = filteredRecords.filter(r => r.result === 'win').length;
      const draws = filteredRecords.filter(r => r.result === 'draw').length;
      return {
        total,
        winRate: Math.round((wins / total) * 100),
        drawRate: Math.round((draws / total) * 100)
      };
    } else if (activeTab === 'kernel-logic') {
        const maxLevel = Math.max(...filteredRecords.map(r => r.level || 0));
        return { total, best: maxLevel, avg: 0 }; 
    } else {
      const scores = filteredRecords.map(r => r.score || 0);
      const max = Math.max(...scores);
      const avg = Math.round(scores.reduce((a, b) => a + b, 0) / total);
      return { total, best: max, avg };
    }
  }, [filteredRecords, activeTab]);

  const handlePrint = () => {
    // Delay print slightly to ensure UI is ready and prevent event blocking
    setTimeout(() => {
        window.print();
    }, 100);
  };

  // --- CHART COMPONENTS ---
  
  const SimpleBarChart = ({ data }: { data: GameRecord[] }) => {
    if (data.length === 0) return <div className="h-64 flex items-center justify-center text-gray-400">No data available</div>;
    
    // Take last 20 records for readability, reverse to show chronological left-to-right
    const chartData = [...data].slice(0, 20).reverse();
    const maxVal = Math.max(...chartData.map(d => d.score || d.level || 0)) || 100;
    
    return (
      <div className="h-64 flex items-end gap-2 sm:gap-4 p-4 border-b border-l border-gray-200 print:h-auto print:border-none">
        {chartData.map((d, i) => {
          const val = d.score || d.level || 0;
          const heightPct = (val / maxVal) * 80; // Max 80% height
          return (
            <div key={i} className="flex-1 flex flex-col items-center group relative">
               <div 
                 className={`w-full rounded-t-md transition-all duration-500 group-hover:opacity-80 relative print:bg-slate-300 ${
                    activeTab === 'basketball' ? 'bg-orange-400' :
                    activeTab === 'countdown' ? 'bg-pink-500' : 
                    activeTab === 'neuro-sprint' ? 'bg-indigo-500' :
                    'bg-yellow-400'
                 }`}
                 style={{ height: `${Math.max(5, heightPct)}%`, minHeight: '4px' }}
               >
                 <div className="opacity-0 group-hover:opacity-100 absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-xs py-1 px-2 rounded pointer-events-none whitespace-nowrap z-10 print:hidden">
                    {val} {activeTab === 'kernel-logic' ? 'level' : 'pts'}
                 </div>
                 {/* Always show value in print */}
                 <div className="hidden print:block absolute -top-4 left-1/2 -translate-x-1/2 text-[8px] font-bold text-black">
                     {val}
                 </div>
               </div>
               <div className="text-[10px] text-gray-400 mt-2 rotate-45 origin-left truncate w-full print:text-black">
                  {new Date(d.timestamp).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}
               </div>
            </div>
          );
        })}
      </div>
    );
  };

  const TicTacPieChart = ({ data }: { data: GameRecord[] }) => {
    if (data.length === 0) return <div className="h-64 flex items-center justify-center text-gray-400">No data available</div>;
    
    const wins = data.filter(r => r.result === 'win').length;
    const losses = data.filter(r => r.result === 'loss').length;
    const draws = data.filter(r => r.result === 'draw').length;
    const total = wins + losses + draws;

    // Calculate stroke dashes for simple SVG pie
    const circ = 2 * Math.PI * 40; // r=40
    const winDash = (wins / total) * circ;
    const lossDash = (losses / total) * circ;
    const drawDash = (draws / total) * circ;

    let offset = 0;
    const segments = [
        { dash: winDash, color: '#22c55e', label: 'Wins' },   // Green
        { dash: lossDash, color: '#ef4444', label: 'Losses' }, // Red
        { dash: drawDash, color: '#94a3b8', label: 'Draws' }   // Gray
    ];

    return (
        <div className="h-64 flex items-center justify-center gap-8">
            <div className="relative w-48 h-48">
                <svg viewBox="0 0 100 100" className="rotate-[-90deg]">
                    {segments.map((seg, i) => {
                        const strokeDasharray = `${seg.dash} ${circ - seg.dash}`;
                        const strokeDashoffset = -offset;
                        offset += seg.dash;
                        return seg.dash > 0 && (
                            <circle 
                                key={i} cx="50" cy="50" r="40" 
                                fill="transparent" stroke={seg.color} strokeWidth="20"
                                strokeDasharray={strokeDasharray} strokeDashoffset={strokeDashoffset}
                            />
                        );
                    })}
                    {total === 0 && <circle cx="50" cy="50" r="40" fill="transparent" stroke="#e2e8f0" strokeWidth="20" />}
                </svg>
            </div>
            <div className="flex flex-col gap-2 text-sm font-bold">
                <div className="flex items-center gap-2"><div className="w-3 h-3 bg-green-500 rounded-full print:border print:border-black"></div> Wins: {wins}</div>
                <div className="flex items-center gap-2"><div className="w-3 h-3 bg-red-500 rounded-full print:border print:border-black"></div> Losses: {losses}</div>
                <div className="flex items-center gap-2"><div className="w-3 h-3 bg-slate-400 rounded-full print:border print:border-black"></div> Draws: {draws}</div>
            </div>
        </div>
    );
  };

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-8 animate-in fade-in duration-500 print:animate-none print:opacity-100">
      <div className="flex flex-col sm:flex-row justify-between items-center mb-8 print:hidden">
        <div>
          <h1 className="text-3xl font-black text-slate-800 tracking-tight">Performance Records</h1>
          <p className="text-slate-500">Track your cognitive training progress.</p>
        </div>
        <div className="flex gap-2 mt-4 sm:mt-0">
           <button 
             type="button"
             onClick={handlePrint}
             className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg flex items-center gap-2 transition-colors active:bg-slate-300"
           >
             <i className="fas fa-file-pdf"></i> Print / Save PDF
           </button>
           <button 
             type="button"
             onClick={onBack}
             className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-lg transition-colors"
           >
             Back
           </button>
        </div>
      </div>

      {/* Title for Print View Only */}
      <div className="hidden print:block mb-8">
          <h1 className="text-3xl font-black text-black">CogniHub Records</h1>
          <p className="text-gray-600">Generated Report - {new Date().toLocaleDateString()}</p>
          <div className="mt-2 text-sm font-bold uppercase tracking-widest text-black/50">
             Game: {activeTab.replace('-', ' ')}
          </div>
      </div>

      {/* Game Tabs */}
      <div className="flex overflow-x-auto gap-2 mb-8 pb-2 scrollbar-hide print:hidden">
        {[
            { id: 'basketball', label: 'Cognitive Court', icon: 'fa-basketball-ball', color: 'bg-orange-500' },
            { id: 'countdown', label: 'Countdown', icon: 'fa-history', color: 'bg-pink-600' },
            { id: 'kernel-logic', label: 'Corn Logic', icon: 'fa-cubes', color: 'bg-yellow-500' },
            { id: 'tic-wha-toe', label: 'Tic Whā Toe', icon: 'fa-chess-board', color: 'bg-green-600' },
            { id: 'neuro-sprint', label: 'NeuroSprint', icon: 'fa-tachometer-alt', color: 'bg-indigo-500' }
        ].map((game) => (
            <button
              key={game.id}
              onClick={() => setActiveTab(game.id as GameType)}
              className={`
                px-4 py-3 rounded-xl font-bold text-sm whitespace-nowrap transition-all flex items-center gap-2
                ${activeTab === game.id ? 'bg-white shadow-md text-slate-800 ring-2 ring-slate-100' : 'bg-transparent text-slate-400 hover:text-slate-600'}
              `}
            >
               <div className={`w-6 h-6 rounded-full ${game.color} text-white flex items-center justify-center text-xs`}>
                 <i className={`fas ${game.icon}`}></i>
               </div>
               {game.label}
            </button>
        ))}
      </div>

      {/* STATS SUMMARY CARDS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
         <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 print:border-black print:shadow-none">
            <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1 print:text-black">Total Games</div>
            <div className="text-3xl font-black text-slate-800 print:text-black">{stats.total}</div>
         </div>
         {activeTab === 'tic-wha-toe' ? (
             <>
                <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 print:border-black print:shadow-none">
                    <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1 print:text-black">Win Rate</div>
                    <div className="text-3xl font-black text-green-500 print:text-black">{stats.winRate}%</div>
                </div>
                <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 print:border-black print:shadow-none">
                    <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1 print:text-black">Draw Rate</div>
                    <div className="text-3xl font-black text-slate-500 print:text-black">{stats.drawRate}%</div>
                </div>
             </>
         ) : (
             <>
                <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 print:border-black print:shadow-none">
                    <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1 print:text-black">
                        {activeTab === 'kernel-logic' ? 'Highest Level' : 'High Score'}
                    </div>
                    <div className="text-3xl font-black text-indigo-600 print:text-black">{stats.best}</div>
                </div>
                {activeTab !== 'kernel-logic' && (
                    <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 print:border-black print:shadow-none">
                        <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1 print:text-black">
                           Avg Score
                        </div>
                        <div className="text-3xl font-black text-slate-600 print:text-black">
                           {stats.avg}
                        </div>
                    </div>
                )}
             </>
         )}
      </div>

      {/* Main Content Area */}
      <div className="bg-white rounded-3xl shadow-lg border border-slate-100 overflow-hidden print:shadow-none print:border-none print:overflow-visible">
         {/* Toggle View */}
         <div className="flex border-b border-slate-100 px-6 py-4 justify-between items-center print:hidden">
            <h3 className="font-bold text-slate-700">Detailed Analysis</h3>
            <div className="bg-slate-100 p-1 rounded-lg flex text-xs font-bold">
               <button 
                 onClick={() => setViewMode('chart')}
                 className={`px-3 py-1.5 rounded-md transition-all ${viewMode === 'chart' ? 'bg-white shadow text-slate-800' : 'text-slate-400'}`}
               >
                 <i className="fas fa-chart-bar mr-1"></i> Visuals
               </button>
               <button 
                 onClick={() => setViewMode('list')}
                 className={`px-3 py-1.5 rounded-md transition-all ${viewMode === 'list' ? 'bg-white shadow text-slate-800' : 'text-slate-400'}`}
               >
                 <i className="fas fa-list mr-1"></i> History
               </button>
            </div>
         </div>
         
         {/* Print specific header for content */}
         <div className="hidden print:block px-6 pt-4 text-xl font-bold border-b border-black">
             {viewMode === 'chart' ? 'Visual Analysis' : 'History Log'}
         </div>

         <div className="p-6">
            {viewMode === 'chart' ? (
                <div className="animate-in fade-in duration-300 print:animate-none">
                    {activeTab === 'tic-wha-toe' ? (
                        <TicTacPieChart data={filteredRecords} />
                    ) : (
                        <SimpleBarChart data={filteredRecords} />
                    )}
                    <div className="text-center text-xs text-gray-400 mt-4 italic print:hidden">
                        Visualizing most recent 20 sessions
                    </div>
                </div>
            ) : (
                <div className="overflow-x-auto animate-in fade-in duration-300 print:animate-none print:overflow-visible">
                    <table className="w-full text-sm text-left">
                        <thead className="text-xs text-gray-400 uppercase bg-gray-50 print:bg-transparent print:text-black print:border-b print:border-black">
                            <tr>
                                <th className="px-6 py-3 rounded-l-lg print:rounded-none">Date</th>
                                <th className="px-6 py-3">Result / Score</th>
                                <th className="px-6 py-3 rounded-r-lg print:rounded-none">Details</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredRecords.length === 0 ? (
                                <tr><td colSpan={3} className="px-6 py-8 text-center text-gray-400">No records found. Start playing!</td></tr>
                            ) : (
                                filteredRecords.slice().reverse().map((record) => (
                                    <tr key={record.id} className="bg-white border-b hover:bg-gray-50 print:border-gray-300">
                                        <td className="px-6 py-4 font-medium text-gray-900">
                                            {formatDate(record.timestamp)}
                                        </td>
                                        <td className="px-6 py-4">
                                            {activeTab === 'tic-wha-toe' ? (
                                                <span className={`font-bold px-2 py-1 rounded text-xs uppercase print:border print:border-black print:bg-transparent print:text-black
                                                    ${record.result === 'win' ? 'bg-green-100 text-green-700' : 
                                                      record.result === 'loss' ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-600'}
                                                `}>
                                                    {record.result}
                                                </span>
                                            ) : activeTab === 'kernel-logic' ? (
                                                <span className="font-bold text-yellow-600 print:text-black">Level {record.level}</span>
                                            ) : (
                                                <span className="font-bold">{record.score} pts</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-gray-500 text-xs print:text-black">
                                            {activeTab === 'basketball' && `Misses: ${record.misses}`}
                                            {activeTab === 'tic-wha-toe' && `Difficulty: ${record.difficulty}`}
                                            {activeTab === 'kernel-logic' && (
                                                record.result === 'loss' 
                                                ? <span className="font-bold text-red-500">Failed</span> 
                                                : <span className="font-bold text-green-500">Completed</span>
                                            )}
                                            {activeTab === 'countdown' && `Target Reached: ${record.level || 'N/A'}`}
                                            {activeTab === 'neuro-sprint' && `Accuracy: ${record.accuracy || 0}%`}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            )}
         </div>
      </div>
      
      {/* Print-only footer for PDF */}
      <div className="hidden print:block text-center mt-8 text-gray-400 text-sm">
        Generated by CogniHub - ADHD Support Platform
      </div>
    </div>
  );
};

export default RecordsHub;
