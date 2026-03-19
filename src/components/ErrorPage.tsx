import React from 'react';
import { motion } from 'motion/react';
import { AlertTriangle, RefreshCcw, Home } from 'lucide-react';

interface ErrorPageProps {
  message?: string;
  onRetry?: () => void;
  onHome?: () => void;
}

export const ErrorPage: React.FC<ErrorPageProps> = ({ 
  message = "A critical system error has occurred during market analysis.", 
  onRetry,
  onHome 
}) => {
  return (
    <div className="min-h-screen bg-[#E4E3E0] flex items-center justify-center p-6">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-xl bg-[#DCDAD5] border border-[#141414] p-12 shadow-2xl relative overflow-hidden"
      >
        {/* Decorative background element */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-[#141414] opacity-[0.03] -mr-16 -mt-16 rounded-full" />
        
        <div className="flex items-start gap-6 mb-10">
          <div className="w-16 h-16 bg-red-600 flex items-center justify-center rounded-sm shrink-0 shadow-lg">
            <AlertTriangle className="text-[#E4E3E0] w-10 h-10" />
          </div>
          <div>
            <h1 className="font-serif italic text-3xl text-[#141414] mb-2">System Interruption</h1>
            <p className="text-[10px] uppercase tracking-[0.2em] opacity-50 font-mono">Error Code: ERR_INTEL_FAILURE_0X44</p>
          </div>
        </div>

        <div className="border-l-2 border-red-600 pl-6 mb-10">
          <p className="font-mono text-sm leading-relaxed text-[#141414] opacity-80">
            {message}
          </p>
          <p className="mt-4 font-mono text-[11px] opacity-40 uppercase tracking-wider">
            The intelligence engine encountered an unexpected response from the data provider. This may be due to network congestion or API rate limits.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {onRetry && (
            <button
              onClick={onRetry}
              className="flex items-center justify-center gap-3 py-4 bg-[#141414] text-[#E4E3E0] font-mono text-xs uppercase tracking-widest hover:bg-opacity-90 transition-all"
            >
              <RefreshCcw className="w-4 h-4" />
              Retry Analysis
            </button>
          )}
          <button
            onClick={onHome}
            className="flex items-center justify-center gap-3 py-4 border border-[#141414] text-[#141414] font-mono text-xs uppercase tracking-widest hover:bg-[#141414] hover:text-[#E4E3E0] transition-all"
          >
            <Home className="w-4 h-4" />
            Return to Dashboard
          </button>
        </div>

        <div className="mt-12 pt-6 border-t border-[#141414] border-opacity-10">
          <div className="flex justify-between items-center font-mono text-[9px] opacity-30 uppercase tracking-widest">
            <span>India Trade Insights v1.0.4</span>
            <span>Status: Offline</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
