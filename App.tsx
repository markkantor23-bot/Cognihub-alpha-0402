
import React, { useState, useEffect } from 'react';
import Logo from './components/Logo';
import Introduction from './components/Introduction';
import StudyTechniques from './components/StudyTechniques';
import ImpulseControlHub from './components/ImpulseControlHub';
import RecordsHub from './components/RecordsHub';
import { View, AppTheme } from './types';

const DEFAULT_THEME: AppTheme = {
  primaryColor: '#1d5fb1', // Original Blue
  secondaryColor: '#8cc63f', // Original Green
  accentColor: '#ffb74d', // Warm Orange/Amber Accent
  logoTextPrimary: 'Cogni',
  logoTextSecondary: 'Hub',
  fontFamily: 'Inter, sans-serif'
};

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>(View.Home);
  const [isDevOpen, setIsDevOpen] = useState(false);
  const [theme, setTheme] = useState<AppTheme>(() => {
    const saved = localStorage.getItem('cognihub_theme');
    // If the saved theme looks like the Indigo/Pink one (checking primary color), revert it to default for this request
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.primaryColor === '#4f46e5') return DEFAULT_THEME;
      return parsed;
    }
    return DEFAULT_THEME;
  });

  useEffect(() => {
    localStorage.setItem('cognihub_theme', JSON.stringify(theme));
  }, [theme]);

  const updateTheme = (updates: Partial<AppTheme>) => {
    setTheme(prev => ({ ...prev, ...updates }));
  };

  const resetTheme = () => {
    setTheme(DEFAULT_THEME);
  };

  const renderView = () => {
    switch (currentView) {
      case View.Home:
        return (
          <div className="flex flex-col items-center justify-center min-h-[70vh] space-y-12 px-4 animate-in fade-in duration-1000">
            <div className="text-center">
              <Logo 
                size="xl" 
                primaryColor={theme.primaryColor} 
                secondaryColor={theme.secondaryColor}
                textPrimary={theme.logoTextPrimary}
                textSecondary={theme.logoTextSecondary}
              />
              <p className="text-gray-500 mt-10 text-xl max-w-lg mx-auto leading-relaxed">
                Empowering ADHD minds with cognitive tools, interactive learning, and brain training.
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 w-full max-w-6xl">
              <button 
                onClick={() => setCurrentView(View.Introduction)}
                className="group p-8 bg-white hover:bg-slate-50 rounded-[2.5rem] shadow-xl transition-all hover:-translate-y-2 border border-slate-100"
              >
                <div 
                  className="w-16 h-16 rounded-3xl flex items-center justify-center mb-6 mx-auto group-hover:scale-110 transition-transform"
                  style={{ backgroundColor: `${theme.primaryColor}15`, color: theme.primaryColor }}
                >
                  <i className="fas fa-book-open text-2xl"></i>
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">Learning & Memory</h3>
                <p className="text-gray-500 text-xs leading-relaxed">Understand the cognitive foundations.</p>
              </button>

              <button 
                onClick={() => setCurrentView(View.StudyTechniques)}
                className="group p-8 bg-white hover:bg-slate-50 rounded-[2.5rem] shadow-xl transition-all hover:-translate-y-2 border border-slate-100"
              >
                <div 
                  className="w-16 h-16 rounded-3xl flex items-center justify-center mb-6 mx-auto group-hover:scale-110 transition-transform"
                  style={{ backgroundColor: `${theme.secondaryColor}15`, color: theme.secondaryColor }}
                >
                  <i className="fas fa-brain text-2xl"></i>
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">Study Techniques</h3>
                <p className="text-gray-500 text-xs leading-relaxed">Interactive productivity hacks.</p>
              </button>

              <button 
                onClick={() => setCurrentView(View.ImpulseControl)}
                className="group p-8 bg-white hover:bg-slate-50 rounded-[2.5rem] shadow-xl transition-all hover:-translate-y-2 border border-slate-100"
              >
                <div 
                  className="w-16 h-16 rounded-3xl flex items-center justify-center mb-6 mx-auto group-hover:scale-110 transition-transform"
                  style={{ backgroundColor: `${theme.accentColor}15`, color: theme.accentColor }}
                >
                  <i className="fas fa-fire-alt text-2xl"></i>
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">Impulse Control</h3>
                <p className="text-gray-500 text-xs leading-relaxed">Challenge inhibitory control.</p>
              </button>

              <button 
                onClick={() => setCurrentView(View.Records)}
                className="group p-8 bg-white hover:bg-slate-50 rounded-[2.5rem] shadow-xl transition-all hover:-translate-y-2 border border-slate-100"
              >
                <div 
                  className="w-16 h-16 rounded-3xl flex items-center justify-center mb-6 mx-auto group-hover:scale-110 transition-transform bg-slate-100 text-slate-600"
                >
                  <i className="fas fa-chart-line text-2xl"></i>
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">Records & Stats</h3>
                <p className="text-gray-500 text-xs leading-relaxed">Track progress and view charts.</p>
              </button>
            </div>
          </div>
        );
      case View.Introduction:
        return <Introduction />;
      case View.StudyTechniques:
        return <StudyTechniques />;
      case View.ImpulseControl:
        return <ImpulseControlHub onBackToMain={() => setCurrentView(View.Home)} />;
      case View.Records:
        return <RecordsHub onBack={() => setCurrentView(View.Home)} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen pb-20 selection:bg-blue-100" style={{ fontFamily: theme.fontFamily }}>
      {/* Developer Panel Overlay */}
      {isDevOpen && (
        <div className="fixed inset-0 z-[100] bg-black/40 backdrop-blur-sm flex justify-end animate-in fade-in duration-200">
          <div className="w-80 h-full bg-white shadow-2xl p-6 overflow-y-auto animate-in slide-in-from-right duration-300">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-xl font-black uppercase tracking-tighter">Developer Settings</h2>
              <button onClick={() => setIsDevOpen(false)} className="text-gray-400 hover:text-black">
                <i className="fas fa-times text-xl"></i>
              </button>
            </div>

            <div className="space-y-6">
              <section>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Logo Text Primary</label>
                <input 
                  type="text" 
                  value={theme.logoTextPrimary} 
                  onChange={(e) => updateTheme({ logoTextPrimary: e.target.value })}
                  className="w-full p-2 border rounded-lg focus:ring-2 ring-blue-500 outline-none"
                />
              </section>
              <section>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Logo Text Secondary</label>
                <input 
                  type="text" 
                  value={theme.logoTextSecondary} 
                  onChange={(e) => updateTheme({ logoTextSecondary: e.target.value })}
                  className="w-full p-2 border rounded-lg focus:ring-2 ring-blue-500 outline-none"
                />
              </section>
              <section>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Primary Color</label>
                <div className="flex gap-2">
                  <input 
                    type="color" 
                    value={theme.primaryColor} 
                    onChange={(e) => updateTheme({ primaryColor: e.target.value })}
                    className="h-10 w-12 rounded cursor-pointer"
                  />
                  <input 
                    type="text" 
                    value={theme.primaryColor} 
                    onChange={(e) => updateTheme({ primaryColor: e.target.value })}
                    className="flex-1 p-2 border rounded-lg text-sm font-mono"
                  />
                </div>
              </section>
              <section>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Secondary Color</label>
                <div className="flex gap-2">
                  <input 
                    type="color" 
                    value={theme.secondaryColor} 
                    onChange={(e) => updateTheme({ secondaryColor: e.target.value })}
                    className="h-10 w-12 rounded cursor-pointer"
                  />
                  <input 
                    type="text" 
                    value={theme.secondaryColor} 
                    onChange={(e) => updateTheme({ secondaryColor: e.target.value })}
                    className="flex-1 p-2 border rounded-lg text-sm font-mono"
                  />
                </div>
              </section>
              <section>
                <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Accent Color</label>
                <div className="flex gap-2">
                  <input 
                    type="color" 
                    value={theme.accentColor} 
                    onChange={(e) => updateTheme({ accentColor: e.target.value })}
                    className="h-10 w-12 rounded cursor-pointer"
                  />
                  <input 
                    type="text" 
                    value={theme.accentColor} 
                    onChange={(e) => updateTheme({ accentColor: e.target.value })}
                    className="flex-1 p-2 border rounded-lg text-sm font-mono"
                  />
                </div>
              </section>

              <div className="pt-6 border-t space-y-3">
                <button 
                  onClick={resetTheme}
                  className="w-full py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl transition-colors"
                >
                  Reset to Default
                </button>
                <button 
                  onClick={() => setIsDevOpen(false)}
                  className="w-full py-2 bg-black text-white font-bold rounded-xl transition-colors"
                >
                  Apply & Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Navigation Header */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100 px-6 py-4 print:hidden">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div 
            className="flex items-center gap-2 cursor-pointer group"
            onClick={() => setCurrentView(View.Home)}
          >
            <Logo 
              size="sm" 
              showText={false} 
              primaryColor={theme.primaryColor} 
              secondaryColor={theme.secondaryColor} 
            />
            <div className="hidden sm:block">
              <span className="font-bold text-xl transition-colors" style={{ color: theme.primaryColor }}>{theme.logoTextPrimary}</span>
              <span className="font-bold text-xl transition-colors" style={{ color: theme.secondaryColor }}>{theme.logoTextSecondary}</span>
            </div>
          </div>

          <div className="flex gap-1 sm:gap-4 overflow-x-auto scrollbar-hide">
            <button 
              onClick={() => setCurrentView(View.Introduction)}
              className="px-6 py-2 rounded-full text-sm font-bold transition-all whitespace-nowrap"
              style={currentView === View.Introduction ? { backgroundColor: theme.primaryColor, color: 'white', boxShadow: `0 10px 15px -3px ${theme.primaryColor}33` } : { color: '#6b7280' }}
            >
              Learning
            </button>
            <button 
              onClick={() => setCurrentView(View.StudyTechniques)}
              className="px-6 py-2 rounded-full text-sm font-bold transition-all whitespace-nowrap"
              style={currentView === View.StudyTechniques ? { backgroundColor: theme.secondaryColor, color: 'white', boxShadow: `0 10px 15px -3px ${theme.secondaryColor}33` } : { color: '#6b7280' }}
            >
              Study
            </button>
            <button 
              onClick={() => setCurrentView(View.ImpulseControl)}
              className="px-6 py-2 rounded-full text-sm font-bold transition-all whitespace-nowrap"
              style={currentView === View.ImpulseControl ? { backgroundColor: theme.accentColor, color: 'white', boxShadow: `0 10px 15px -3px ${theme.accentColor}33` } : { color: '#6b7280' }}
            >
              Impulse
            </button>
            <button 
              onClick={() => setCurrentView(View.Records)}
              className="px-6 py-2 rounded-full text-sm font-bold transition-all whitespace-nowrap"
              style={currentView === View.Records ? { backgroundColor: '#334155', color: 'white', boxShadow: `0 10px 15px -3px #334155` } : { color: '#6b7280' }}
            >
              Records
            </button>
          </div>
          
          <button 
            onClick={() => setIsDevOpen(true)}
            className="p-2 text-gray-300 hover:text-gray-600 transition-colors ml-4"
            title="Developer Settings"
          >
            <i className="fas fa-cog"></i>
          </button>
        </div>
      </nav>

      <main className="pt-8">
        {renderView()}
      </main>
    </div>
  );
};

export default App;
