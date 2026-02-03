import React, { useEffect, useState } from 'react';
import { X, Star, Download, PlayCircle } from 'lucide-react';

interface AdSimulatorProps {
  isOpen: boolean;
  type: 'rewarded' | 'interstitial';
  onComplete: () => void;
  onClose: () => void;
}

export const AdSimulator: React.FC<AdSimulatorProps> = ({ isOpen, type, onComplete, onClose }) => {
  const [timeLeft, setTimeLeft] = useState(5);
  const [canClose, setCanClose] = useState(false);
  const AD_LINK = "https://www.effectivegatecpm.com/u5fpzqmkme?key=90bdeffd60c27e2cdad8bc9e54ca6aab";

  useEffect(() => {
    if (isOpen) {
      setCanClose(false);
      setTimeLeft(type === 'rewarded' ? 10 : 5); // Rewarded ads are longer
      
      const timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            setCanClose(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [isOpen, type]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/95 backdrop-blur-md px-4">
      <div className="relative w-full max-w-[360px] bg-slate-900 rounded-3xl overflow-hidden shadow-2xl border border-slate-700/50 flex flex-col h-[520px] animate-[bounce_0.5s_ease-out_reverse]">
        
        {/* Ad Header / Top Bar */}
        <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-start z-20 bg-gradient-to-b from-black/80 to-transparent">
          <div className="bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-yellow-400 animate-pulse"></span>
            <span className="text-[10px] font-bold text-white/90 uppercase tracking-wider">
              {type === 'rewarded' ? 'Reward Ad' : 'Ad'} · 0:{timeLeft.toString().padStart(2, '0')}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {!canClose ? (
               <div className="w-9 h-9 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center border border-white/10">
                 <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
               </div>
            ) : (
              <button 
                onClick={() => type === 'rewarded' ? onComplete() : onClose()}
                className="group w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur-md flex items-center justify-center text-white transition-all active:scale-90 border border-white/10"
              >
                <X className="w-5 h-5 group-hover:rotate-90 transition-transform" />
              </button>
            )}
          </div>
        </div>

        {/* Main Visual Content (Simulating a Video/Game) */}
        <a 
          href={AD_LINK}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 relative bg-slate-800 group overflow-hidden cursor-pointer"
        >
             {/* Background Image / Gradient */}
             <div className="absolute inset-0 bg-gradient-to-br from-indigo-600 via-purple-700 to-pink-600">
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-30 mix-blend-overlay"></div>
             </div>
             
             {/* Animated Elements inside the ad */}
             <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center z-10">
                 <div className="w-24 h-24 bg-white/10 backdrop-blur-sm rounded-full flex items-center justify-center mb-6 ring-4 ring-white/20 transform group-hover:scale-110 transition-transform duration-500">
                     <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-lg">
                        <PlayCircle className="w-8 h-8 text-indigo-600 fill-indigo-100 ml-1" />
                     </div>
                 </div>
                 <h2 className="text-4xl font-black text-white mb-3 drop-shadow-[0_2px_10px_rgba(0,0,0,0.3)] tracking-tight">
                    EPIC WIN!
                 </h2>
                 <p className="text-indigo-100 font-medium text-sm max-w-[220px] leading-relaxed drop-shadow-md">
                    Tap to install and claim your exclusive welcome bonus reward now.
                 </p>
             </div>
             
             {/* Shiny effect */}
             <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite] skew-x-12 pointer-events-none" />

             {/* Bottom Progress Line */}
             <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-black/30">
                <div 
                  className="h-full bg-yellow-400 shadow-[0_0_10px_rgba(250,204,21,0.5)] transition-all duration-1000 ease-linear"
                  style={{ width: `${((type === 'rewarded' ? 10 : 5) - timeLeft) / (type === 'rewarded' ? 10 : 5) * 100}%` }}
                />
             </div>
        </a>

        {/* Bottom Call To Action Area */}
        <div className="bg-white p-5 pt-4 z-10 relative">
             <div className="flex items-center gap-4 mb-5">
                 <div className="w-14 h-14 bg-gradient-to-tr from-amber-400 to-orange-500 rounded-2xl flex items-center justify-center shadow-lg shrink-0 text-white font-bold text-2xl border-2 border-orange-200">
                    🎁
                 </div>
                 <div className="flex-1 min-w-0">
                     <h3 className="font-bold text-slate-900 text-lg truncate leading-tight">Claim Reward</h3>
                     <div className="flex items-center gap-1.5 mt-1">
                        <div className="flex text-amber-400">
                            {[1,2,3,4,5].map(i => <Star key={i} className="w-3 h-3 fill-current" />)}
                        </div>
                        <span className="text-[10px] font-bold text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">4.9</span>
                     </div>
                 </div>
             </div>

             <a 
               href={AD_LINK}
               target="_blank"
               rel="noopener noreferrer"
               className="block w-full group"
             >
                <button className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-base shadow-xl shadow-indigo-200 flex items-center justify-center gap-2 transition-all active:scale-[0.98] animate-pulse group-hover:animate-none">
                    <span>INSTALL NOW</span>
                    <Download className="w-5 h-5" />
                </button>
             </a>
             
             <div className="mt-3 flex justify-between items-center px-1">
                 <p className="text-[10px] text-slate-400 font-medium">Sponsored</p>
                 <div className="w-4 h-4 rounded bg-slate-100 border border-slate-200 flex items-center justify-center">
                    <span className="text-[8px] font-bold text-slate-400">i</span>
                 </div>
             </div>
        </div>

      </div>
    </div>
  );
};