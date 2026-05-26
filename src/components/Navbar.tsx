import { useState, useEffect } from 'react';
import { 
  Maximize2, 
  Minimize2, 
  History, 
  Coffee,
  HelpCircle
} from 'lucide-react';

interface NavbarProps {
  onToggleHistory: () => void;
  historyCount: number;
  onHelpOpen: () => void;
}

export function Navbar({ onToggleHistory, historyCount, onHelpOpen }: NavbarProps) {
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch (err) {
      console.error('Error toggling fullscreen:', err);
    }
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-40 bg-zinc-950/20 backdrop-blur-md border-b border-white/5 px-4 py-3 text-white">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        {/* APP ID Brand */}
        <div id="nav-brand" className="flex items-center gap-2.5">
          <div className="p-2 bg-amber-500 rounded-xl text-amber-950 shadow-md transform hover:rotate-12 transition-transform duration-300">
            <Coffee id="icon-brand-coffee" className="w-[20px] h-[20px]" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight border-b-0 border-none">
              휴식시간입니다. <span className="text-amber-400 text-xs px-1.5 py-0.5 rounded-md bg-amber-400/10 border border-amber-400/25 ml-1">EduBreak</span>
            </h1>
          </div>
        </div>

        {/* Global Controls */}
        <div className="flex items-center gap-3">
          
          {/* Help Button */}
          <button
            id="nav-btn-help"
            onClick={onHelpOpen}
            className="flex items-center gap-1 text-sm bg-white/5 hover:bg-white/10 active:scale-95 border border-white/10 rounded-lg px-2.5 py-1.5 transition-all cursor-pointer"
            title="사용 방법"
          >
            <HelpCircle className="w-4 h-4 text-emerald-400" />
            <span className="hidden sm:inline">사용 안내</span>
          </button>

          {/* Fullscreen Button */}
          <button
            id="nav-btn-fullscreen"
            onClick={toggleFullscreen}
            className="flex items-center gap-1 text-sm bg-white/5 hover:bg-white/10 active:scale-95 border border-white/10 rounded-lg px-2.5 py-1.5 transition-all cursor-pointer"
            title={isFullscreen ? "전체화면 해제 (Esc)" : "전체화면 보기"}
          >
            {isFullscreen ? (
              <Minimize2 className="w-4 h-4 text-orange-400" />
            ) : (
              <Maximize2 className="w-4 h-4 text-amber-400" />
            )}
            <span className="hidden sm:inline">{isFullscreen ? "창 모드" : "전체화면"}</span>
          </button>

          {/* History Button */}
          <button
            id="nav-btn-history"
            onClick={onToggleHistory}
            className="flex items-center gap-1.5 text-sm bg-white/5 hover:bg-white/10 active:scale-95 border border-white/10 rounded-lg px-3 py-1.5 transition-all relative cursor-pointer"
          >
            <History className="w-4 h-4 text-blue-400" />
            <span className="hidden sm:inline">휴식 히스토리</span>
            {historyCount > 0 && (
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-500 text-[10px] font-bold text-white shadow-sm ring-1 ring-white/20">
                {historyCount}
              </span>
            )}
          </button>

        </div>
      </div>
    </nav>
  );
}
