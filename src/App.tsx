import React, { useState, useEffect } from 'react';
import { Search, FileText, TrendingUp, Shield, Clock, Download, Loader2, AlertCircle, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';
import { analyzeSector } from './services/geminiService';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { ErrorPage } from './components/ErrorPage';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [accessKey, setAccessKey] = useState('');
  const [sector, setSector] = useState('');
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showErrorPage, setShowErrorPage] = useState(false);
  const [history, setHistory] = useState<{ sector: string; timestamp: string }[]>([]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchHistory();
    }
  }, [isAuthenticated]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // Simple guest auth: any key works for demo, or a specific one
    if (accessKey.trim().length >= 4) {
      setIsAuthenticated(true);
    } else {
      setError('Access key must be at least 4 characters.');
    }
  };

  const fetchHistory = async () => {
    try {
      const res = await fetch('/api/history');
      if (res.ok) {
        const data = await res.json();
        setHistory(data);
      }
    } catch (err) {
      console.error('Failed to fetch history');
    }
  };

  const handleAnalyze = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!sector.trim()) return;

    setLoading(true);
    setError(null);
    setReport(null);

    try {
      const result = await analyzeSector(sector);
      setReport(result || 'No report generated.');
      
      // Log to backend
      await fetch('/api/log-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sector, timestamp: new Date().toISOString() })
      });
      
      fetchHistory();
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred during analysis.');
    } finally {
      setLoading(false);
    }
  };

  const downloadReport = () => {
    if (!report) return;
    const blob = new Blob([report], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${sector.toLowerCase().replace(/\s+/g, '-')}-analysis.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setAccessKey('');
    setReport(null);
    setSector('');
    setShowErrorPage(false);
  };

  const simulateError = () => {
    setError("Simulated system failure for demonstration.");
    setShowErrorPage(true);
  };

  if (showErrorPage) {
    return (
      <ErrorPage 
        message={error || "An unexpected system error occurred."}
        onRetry={() => {
          setShowErrorPage(false);
          setError(null);
        }}
        onHome={handleLogout}
      />
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#E4E3E0] flex items-center justify-center p-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md bg-[#DCDAD5] border border-[#141414] p-10 shadow-2xl"
        >
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 bg-[#141414] flex items-center justify-center rounded-sm">
              <TrendingUp className="text-[#E4E3E0] w-6 h-6" />
            </div>
            <div>
              <h1 className="font-serif italic text-xl leading-none">Trade Insights</h1>
              <p className="text-[10px] uppercase tracking-widest opacity-50 font-mono mt-1">Market Intelligence System</p>
            </div>
          </div>

          <h2 className="text-2xl font-serif italic mb-6">System Access</h2>
          <form onSubmit={handleLogin} className="flex flex-col gap-6">
            <div className="relative">
              <label className="font-mono text-[10px] uppercase tracking-widest opacity-50 block mb-2">Access Key</label>
              <input
                type="password"
                value={accessKey}
                onChange={(e) => setAccessKey(e.target.value)}
                placeholder="Enter Guest Key (min 4 chars)"
                className="w-full bg-transparent border-b border-[#141414] py-2 focus:outline-none focus:border-opacity-50 font-mono text-sm"
              />
              <Shield className="absolute right-0 bottom-2 w-4 h-4 opacity-30" />
            </div>
            {error && <p className="text-red-600 text-[10px] font-mono uppercase tracking-wider">{error}</p>}
            <button
              className="w-full py-4 bg-[#141414] text-[#E4E3E0] font-mono text-xs uppercase tracking-widest hover:bg-opacity-90 transition-all"
            >
              Initialize Session
            </button>
          </form>
          <p className="mt-8 text-[9px] font-mono opacity-40 leading-relaxed uppercase tracking-wider">
            By accessing this system, you agree to the terms of market intelligence usage and data privacy.
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b border-[#141414] p-6 flex justify-between items-center bg-[#E4E3E0] sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#141414] flex items-center justify-center rounded-sm">
            <TrendingUp className="text-[#E4E3E0] w-6 h-6" />
          </div>
          <div>
            <h1 className="font-serif italic text-xl leading-none">Trade Opportunities API</h1>
            <p className="text-[10px] uppercase tracking-widest opacity-50 font-mono mt-1">Market Intelligence System v1.0</p>
          </div>
        </div>
        
        <div className="flex items-center gap-6 font-mono text-[11px] uppercase tracking-wider">
          <div className="flex items-center gap-2">
            <Shield className="w-3 h-3" />
            <span>Secure Session</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-3 h-3" />
            <span>{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} UTC</span>
          </div>
          <button 
            onClick={simulateError}
            className="ml-4 px-3 py-1 border border-red-600 text-red-600 hover:bg-red-600 hover:text-[#E4E3E0] transition-all"
          >
            Debug Error
          </button>
          <button 
            onClick={handleLogout}
            className="ml-4 px-3 py-1 border border-[#141414] hover:bg-[#141414] hover:text-[#E4E3E0] transition-all"
          >
            Logout
          </button>
        </div>
      </header>

      <main className="flex-1 grid grid-cols-1 lg:grid-cols-[350px_1fr] overflow-hidden">
        {/* Sidebar Controls */}
        <aside className="border-r border-[#141414] p-8 flex flex-col gap-8 bg-[#DCDAD5]">
          <section>
            <label className="font-serif italic text-xs uppercase opacity-50 block mb-4">Analysis Parameters</label>
            <form onSubmit={handleAnalyze} className="flex flex-col gap-4">
              <div className="relative">
                <input
                  type="text"
                  value={sector}
                  onChange={(e) => setSector(e.target.value)}
                  placeholder="Enter Sector (e.g. Solar Energy)"
                  className="w-full bg-transparent border-b border-[#141414] py-2 pl-8 focus:outline-none focus:border-opacity-50 font-mono text-sm"
                />
                <Search className="absolute left-0 top-1/2 -translate-y-1/2 w-4 h-4 opacity-50" />
              </div>
              <button
                disabled={loading || !sector.trim()}
                className={cn(
                  "w-full py-4 px-6 flex items-center justify-center gap-2 transition-all duration-200",
                  "bg-[#141414] text-[#E4E3E0] hover:bg-opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
                )}
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span className="font-mono text-xs uppercase tracking-widest">Analyzing...</span>
                  </>
                ) : (
                  <>
                    <TrendingUp className="w-4 h-4" />
                    <span className="font-mono text-xs uppercase tracking-widest">Generate Report</span>
                  </>
                )}
              </button>
            </form>
          </section>

          <section className="flex-1 overflow-hidden flex flex-col">
            <label className="font-serif italic text-xs uppercase opacity-50 block mb-4">Recent Activity</label>
            <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
              {history.length === 0 ? (
                <p className="text-xs opacity-40 italic font-serif">No recent analyses found.</p>
              ) : (
                <div className="flex flex-col gap-2">
                  {history.map((item, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setSector(item.sector);
                        // Optional: trigger analysis or just set sector
                      }}
                      className="group text-left p-3 border border-[#141414] border-opacity-10 hover:bg-[#141414] hover:text-[#E4E3E0] transition-all duration-200"
                    >
                      <div className="flex justify-between items-start mb-1">
                        <span className="font-mono text-[10px] opacity-50 group-hover:opacity-70">0{history.length - idx}</span>
                        <span className="font-mono text-[9px] opacity-40 group-hover:opacity-60">
                          {new Date(item.timestamp).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium truncate">{item.sector}</span>
                        <ChevronRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </section>

          <section className="pt-6 border-t border-[#141414] border-opacity-10">
            <div className="p-4 bg-[#141414] bg-opacity-5 rounded-sm">
              <div className="flex items-center gap-2 mb-2">
                <AlertCircle className="w-3 h-3" />
                <span className="font-mono text-[10px] uppercase tracking-wider font-bold">System Status</span>
              </div>
              <p className="text-[10px] leading-relaxed opacity-70">
                AI Engine: Gemini 3 Flash<br />
                Data Source: Live Web Search<br />
                Region: India Market Focus
              </p>
            </div>
          </section>
        </aside>

        {/* Content Area */}
        <section className="bg-[#E4E3E0] overflow-y-auto p-8 lg:p-12 relative">
          <AnimatePresence mode="wait">
            {!report && !loading && !error && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="h-full flex flex-col items-center justify-center text-center max-w-2xl mx-auto"
              >
                <div className="w-20 h-20 border border-[#141414] flex items-center justify-center mb-8 rounded-full">
                  <FileText className="w-8 h-8 opacity-20" />
                </div>
                <h2 className="text-4xl font-serif italic mb-6">Awaiting Parameters</h2>
                <p className="text-lg opacity-60 leading-relaxed">
                  Enter an industrial or commercial sector to generate a structured trade opportunity report. 
                  Our system will analyze current market trends, regulatory shifts, and competitive landscapes in India.
                </p>
                <div className="mt-12 grid grid-cols-3 gap-8 w-full">
                  {['Pharmaceuticals', 'FinTech', 'Renewables'].map((s) => (
                    <button
                      key={s}
                      onClick={() => { setSector(s); }}
                      className="p-4 border border-[#141414] border-opacity-10 hover:border-opacity-100 transition-all font-mono text-[10px] uppercase tracking-widest"
                    >
                      Try {s}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {loading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="h-full flex flex-col items-center justify-center"
              >
                <div className="relative">
                  <div className="w-24 h-24 border-2 border-[#141414] border-opacity-10 rounded-full animate-pulse" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Loader2 className="w-8 h-8 animate-spin" />
                  </div>
                </div>
                <p className="mt-8 font-mono text-xs uppercase tracking-[0.2em] animate-pulse">Scanning Market Data...</p>
                <div className="mt-4 w-48 h-[1px] bg-[#141414] bg-opacity-10 overflow-hidden">
                  <motion.div
                    className="h-full bg-[#141414]"
                    initial={{ x: '-100%' }}
                    animate={{ x: '100%' }}
                    transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
                  />
                </div>
              </motion.div>
            )}

            {error && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto"
              >
                <div className="w-16 h-16 bg-red-500 bg-opacity-10 text-red-600 flex items-center justify-center rounded-full mb-6">
                  <AlertCircle className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold mb-2">Analysis Failed</h3>
                <p className="text-sm opacity-70 mb-8">{error}</p>
                <button
                  onClick={() => handleAnalyze()}
                  className="px-6 py-2 border border-[#141414] font-mono text-[10px] uppercase tracking-widest hover:bg-[#141414] hover:text-[#E4E3E0] transition-all"
                >
                  Retry Analysis
                </button>
              </motion.div>
            )}

            {report && !loading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="max-w-4xl mx-auto"
              >
                <div className="flex justify-between items-end mb-12 border-b border-[#141414] pb-8">
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-widest opacity-50">Report Generated</span>
                    <h2 className="text-5xl font-serif italic mt-2">{sector}</h2>
                  </div>
                  <button
                    onClick={downloadReport}
                    className="flex items-center gap-2 px-6 py-3 bg-[#141414] text-[#E4E3E0] hover:bg-opacity-90 transition-all font-mono text-[10px] uppercase tracking-widest"
                  >
                    <Download className="w-4 h-4" />
                    Download .MD
                  </button>
                </div>
                
                <div className="markdown-body">
                  <Markdown>{report}</Markdown>
                </div>

                <footer className="mt-20 pt-8 border-t border-[#141414] border-opacity-10 flex justify-between items-center text-[10px] font-mono opacity-40 uppercase tracking-widest">
                  <span>© 2026 Trade Insights API</span>
                  <span>Confidential Market Intelligence</span>
                  <span>End of Report</span>
                </footer>
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      </main>
    </div>
  );
}
