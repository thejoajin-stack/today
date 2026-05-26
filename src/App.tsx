import { useState, useEffect, useRef } from 'react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Plus, 
  Minus, 
  Volume2, 
  VolumeX, 
  Coffee, 
  Tv, 
  Sparkles, 
  HelpCircle, 
  Clock, 
  AlertTriangle,
  Info
} from 'lucide-react';
import { Navbar } from './components/Navbar';
import { ThemeSelector } from './components/ThemeSelector';
import { QuickTimerSelector } from './components/QuickTimerSelector';
import { HistoryPanel } from './components/HistoryPanel';
import { useBreakHistory } from './hooks/useBreakHistory';
import { THEMES } from './constants/themes';
import { startAmbient, stopAmbient, setAmbientVolume, playChime } from './utils/audio';

export default function App() {
  // Sync history hooks
  const { 
    history, 
    loading: historyLoading, 
    addBreakLog, 
    deleteBreakLog 
  } = useBreakHistory();

  // App settings
  const [activeThemeId, setActiveThemeId] = useState('cafe');
  const [isMuted, setIsMuted] = useState(false);
  const [ambientVolume, setAmbientVolumeState] = useState(0.4);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isPresentMode, setIsPresentMode] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);

  // Timer states
  const [initialSeconds, setInitialSeconds] = useState(600); // Default 10 mins (600s)
  const [secondsLeft, setSecondsLeft] = useState(600);
  const [timerState, setTimerState] = useState<'idle' | 'running' | 'paused' | 'finished'>('idle');
  const [breakTopic, setBreakTopic] = useState('물 마시고 눈 피로 풀기');

  // Live wall clock state
  const [nowTime, setNowTime] = useState(new Date());

  // Refs for tracking timer interval
  const timerIntervalRef = useRef<number | null>(null);

  // Active theme configuration
  const currentTheme = THEMES.find(t => t.id === activeThemeId) || THEMES[0];

  // Live Wall Clock Effects
  useEffect(() => {
    const interval = window.setInterval(() => {
      setNowTime(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Sync ambient sound node on change
  useEffect(() => {
    if (timerState === 'running' && !isMuted) {
      startAmbient(currentTheme.soundType, ambientVolume);
    } else {
      stopAmbient();
    }
    return () => stopAmbient();
  }, [timerState, activeThemeId, isMuted, ambientVolume]);

  // Clean timer on unmount
  useEffect(() => {
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, []);

  // Main Timer Tick Logic
  const startTimer = () => {
    if (timerState === 'running') return;

    if (timerState === 'idle' || timerState === 'finished') {
      setSecondsLeft(initialSeconds);
    }

    setTimerState('running');
    
    // Play sound activation helper
    if (!isMuted) {
      startAmbient(currentTheme.soundType, ambientVolume);
    }

    timerIntervalRef.current = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          // Timer finished
          if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
          setTimerState('finished');
          playChime(); // Synthesize completion chime
          
          // Log complete history (sync to cloud or localStorage automatically)
          addBreakLog({
            duration: initialSeconds,
            note: breakTopic || '쉬는 시간',
            theme: activeThemeId,
            completed: true,
          });

          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const pauseTimer = () => {
    if (timerState !== 'running') return;
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
    setTimerState('paused');
    stopAmbient();
  };

  const resetTimer = (completedLog = false) => {
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
    
    // Log cancelled break to stats history if was running or paused
    if ((timerState === 'running' || timerState === 'paused') && !completedLog) {
      const activeDuration = initialSeconds - secondsLeft;
      if (activeDuration >= 5) { // Only log if they carried out the break for at least 5s
        addBreakLog({
          duration: activeDuration,
          note: `${breakTopic || '쉬는 시간'} (미시행 종료)`,
          theme: activeThemeId,
          completed: false, // marked as incomplete!
        });
      }
    }

    setSecondsLeft(initialSeconds);
    setTimerState('idle');
    stopAmbient();
  };

  // Adjust timers in increments during active runs
  const modifyTimeDuringRun = (offsetSeconds: number) => {
    setSecondsLeft((prev) => {
      const target = prev + offsetSeconds;
      if (target <= 0) return 0;
      return target;
    });
  };

  // Changing timing preset
  const setDurationAndReset = (sec: number) => {
    setInitialSeconds(sec);
    setSecondsLeft(sec);
    setTimerState('idle');
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
    stopAmbient();
  };

  const handleToggleMute = () => {
    setIsMuted(!isMuted);
  };

  const handleVolumeChange = (vol: number) => {
    setAmbientVolumeState(vol);
    setAmbientVolume(vol);
  };

  // Circular progress calculations
  const progressRatio = secondsLeft / initialSeconds;
  const strokeDashoffset = 2 * Math.PI * 130 * (1 - progressRatio); // SVG path radius=130

  // Format Helper
  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  return (
    <div 
      id="app-container"
      className="relative min-h-screen bg-zinc-950 font-sans select-none overflow-x-hidden transition-all duration-700 text-white"
    >
      {/* 1. Large Ambient HD Wallpaper Background with dynamic brightness adjustment */}
      <div 
        id="wallpaper-bg"
        className="absolute inset-0 bg-cover bg-center transition-all duration-1000 z-0 saturate-[1.1]"
        style={{ 
          backgroundImage: `url(${currentTheme.url})`,
          filter: timerState === 'finished' ? 'brightness(0.2) blur(8px)' : 'brightness(0.35)'
        }}
      />

      {/* 2. Top-level floating Header Navigation bar */}
      <Navbar 
        onToggleHistory={() => setIsHistoryOpen(!isHistoryOpen)} 
        historyCount={history.length}
        onHelpOpen={() => setIsHelpOpen(true)}
      />

      {/* 3. Main Dashboard body layout */}
      <main className="relative z-20 pt-20 px-4 pb-12 max-w-7xl mx-auto flex flex-col items-center justify-center min-h-[calc(100vh-80px)] gap-6">
        
        {/* TOP TOPIC DISPLAY OVERLAY */}
        {timerState !== 'finished' && (
          <div className="text-center mt-3 z-10 transition-all max-w-xl animate-fade-in">
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 backdrop-blur-md mb-2">
              <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
              <span className="text-xs font-semibold uppercase tracking-widest text-slate-300">
                {currentTheme.name} 실행 중
              </span>
            </div>
            
            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white drop-shadow-md leading-snug">
              {breakTopic ? `“ ${breakTopic} ”` : '포근하고 따뜻한 디저트 약속'}
            </h2>
            <p className="text-xs text-white/60 font-medium tracking-wide mt-1 drop-shadow-sm">
              {currentTheme.ambientText}
            </p>
          </div>
        )}

        {/* COMPLETED OVERLAY HERO */}
        {timerState === 'finished' && (
          <div className="flex flex-col items-center justify-center text-center max-w-lg p-8 rounded-3xl bg-emerald-950/45 border border-emerald-500/20 backdrop-blur-lg shadow-2xl drop-shadow-2xl my-6 animate-in zoom-in-95 duration-500">
            <div className="relative mb-5 p-4 bg-emerald-500 text-emerald-950 rounded-full animate-bounce">
              <Coffee className="w-12 h-12" />
              <span className="absolute -top-1 -right-1 flex h-4 w-4">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-4 w-4 bg-amber-500"></span>
              </span>
            </div>
            <h1 className="text-3xl font-extrabold text-emerald-100 tracking-tight leading-normal">
              휴식 종료 시간입니다!
            </h1>
            <p className="text-sm text-slate-300 font-medium leading-relaxed mt-2.5 max-w-sm">
              상쾌한 몸과 마음으로 다시 즐겁게 학습할 시간입니다. <br/>
              자리로 돌아와 강사님의 지도에 맞추어 주시기 바랍니다.
            </p>
            <div className="mt-6 flex flex-col xs:flex-row gap-3 w-full">
              <button
                id="finished-reset-btn"
                onClick={() => resetTimer(true)}
                className="flex-1 py-3 px-5 bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-bold rounded-xl active:scale-95 transition-all shadow-lg cursor-pointer"
              >
                메뉴로 돌아가기
              </button>
              <button
                id="finished-restart-btn"
                onClick={() => {
                  resetTimer(true);
                  setTimeout(() => {
                    startTimer();
                  }, 100);
                }}
                className="flex-1 py-3 px-5 bg-white/10 hover:bg-white/15 border border-white/20 font-bold rounded-xl active:scale-95 transition-all cursor-pointer"
              >
                타이머 연장 켜기 (재작동)
              </button>
            </div>
          </div>
        )}

        {/* TIMER DIAL CONTAINER */}
        {timerState !== 'finished' && (
          <div className="flex flex-col items-center justify-center relative w-full max-w-sm">
            
            {/* SVG Interactive Ring Progress Circle */}
            <div className="relative flex items-center justify-center">
              <svg className="w-72 h-72 sm:w-80 sm:h-80 transform -rotate-90">
                <circle 
                  cx="50%" 
                  cy="50%" 
                  r="130" 
                  className="stroke-white/10 fill-transparent stroke-[8]" 
                />
                <circle 
                  cx="50%" 
                  cy="50%" 
                  r="130" 
                  id="timer-progress-circle"
                  strokeDasharray={`${2 * Math.PI * 130}`}
                  strokeDashoffset={strokeDashoffset}
                  className="stroke-amber-400 fill-transparent stroke-[10] transition-all duration-1000 ease-linear"
                  strokeLinecap="round"
                />
              </svg>

              {/* Central Clock Display */}
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                
                {/* Visual Status Indicator Icon */}
                <div className="mb-0 text-slate-400 font-semibold tracking-widest text-[10px] uppercase">
                  {timerState === 'running' && <span className="text-emerald-400 animate-pulse">● 휴식시간 진행중</span>}
                  {timerState === 'paused' && <span className="text-amber-500">일시 정지됨</span>}
                  {timerState === 'idle' && <span className="text-slate-500">대기중</span>}
                </div>

                {/* Big MM:SS Text Grid */}
                <span 
                  id="timer-text"
                  className="text-6xl sm:text-[68px] font-black tracking-tighter text-white font-mono leading-none drop-shadow-lg"
                >
                  {formatTime(secondsLeft)}
                </span>

                {/* Live Classroom wall-clock underneath, helping students track their break against schedule */}
                <div id="wall-clock" className="mt-2.5 flex items-center gap-1 text-[11px] font-semibold text-slate-300 bg-white/5 border border-white/10 rounded-full px-3 py-1 backdrop-blur-sm drop-shadow-sm">
                  <Clock className="w-3.5 h-3.5 text-amber-400 animate-spin duration-[60000ms]" />
                  <span>현재 시각: {nowTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
                </div>

                {/* Increments Buttons for Live timer offsets (+1m, -1m, +10s, -10s) */}
                {timerState === 'running' && (
                  <div className="flex items-center gap-1.5 mt-3">
                    <button
                      id="live-adjust-sub-1m"
                      onClick={() => modifyTimeDuringRun(-60)}
                      className="px-2 py-0.5 text-[9px] font-bold bg-black/35 hover:bg-black/50 border border-white/5 hover:border-red-500/20 text-red-300 rounded cursor-pointer"
                      title="-1분"
                    >
                      -1분
                    </button>
                    <button
                      id="live-adjust-sub-10s"
                      onClick={() => modifyTimeDuringRun(-10)}
                      className="px-1.5 py-0.5 text-[9px] font-bold bg-black/35 hover:bg-black/50 border border-white/5 text-red-200 rounded cursor-pointer"
                      title="-10초"
                    >
                      -10초
                    </button>
                    <button
                      id="live-adjust-add-10s"
                      onClick={() => modifyTimeDuringRun(10)}
                      className="px-1.5 py-0.5 text-[9px] font-bold bg-black/35 hover:bg-black/50 border border-white/5 text-emerald-200 rounded cursor-pointer"
                      title="+10초"
                    >
                      +10초
                    </button>
                    <button
                      id="live-adjust-add-1m"
                      onClick={() => modifyTimeDuringRun(60)}
                      className="px-2 py-0.5 text-[9px] font-bold bg-black/35 hover:bg-black/50 border border-white/5 hover:border-emerald-500/20 text-emerald-300 rounded cursor-pointer"
                      title="+1분"
                    >
                      +1분
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* MECHANICAL MAIN CONTROL BUTTON PANEL */}
            <div className="flex items-center gap-4 mt-6 z-10">
              
              {/* Reset / Stop Button */}
              {(timerState === 'running' || timerState === 'paused' || initialSeconds !== secondsLeft) && (
                <button
                  id="control-reset-btn"
                  onClick={() => resetTimer(false)}
                  className="flex items-center justify-center p-4 bg-slate-950/50 hover:bg-red-500/10 border border-white/10 hover:border-red-500/20 hover:text-red-400 rounded-full active:scale-90 transition-all cursor-pointer shadow-lg shadow-black/30"
                  title="초기화 및 중지"
                >
                  <RotateCcw className="w-5 h-5" />
                </button>
              )}

              {/* Main Play / Pause Trigger */}
              {timerState === 'running' ? (
                <button
                  id="control-toggle-pause"
                  onClick={pauseTimer}
                  className="flex items-center justify-center p-5 bg-amber-500 text-amber-950 hover:bg-amber-400 rounded-full active:scale-95 transition-all cursor-pointer shadow-xl shadow-amber-500/20"
                  title="일시 정지"
                >
                  <Pause className="w-7 h-7 fill-amber-950 stroke-none" />
                </button>
              ) : (
                <button
                  id="control-toggle-play"
                  onClick={startTimer}
                  className="flex items-center justify-center p-5 bg-amber-500 text-amber-950 hover:bg-amber-400 rounded-full active:scale-95 transition-all cursor-pointer shadow-xl shadow-amber-500/20"
                  title="휴식 시작"
                >
                  <Play className="w-7 h-7 fill-amber-950 stroke-none ml-0.5" />
                </button>
              )}

              {/* Projector Presentation View Toggler (Hides config side options) */}
              <button
                id="control-presentation-btn"
                onClick={() => setIsPresentMode(!isPresentMode)}
                className={`p-4 rounded-full border transition-all active:scale-90 cursor-pointer shadow-lg shadow-black/30 ${
                  isPresentMode
                    ? 'bg-amber-500/20 border-amber-400 text-amber-400'
                    : 'bg-slate-950/50 hover:bg-white/10 border-white/10 text-white'
                }`}
                title={isPresentMode ? "컨트롤 패널 보이기" : "발표 모드 (타이머 집중 보기)"}
              >
                <Tv className="w-5 h-5" />
              </button>
            </div>

          </div>
        )}

        {/* Dynamic Warning Alert banner for class when less than 1 min remains! */}
        {timerState === 'running' && secondsLeft <= 60 && secondsLeft > 0 && (
          <div className="z-10 animate-pulse bg-amber-500/10 border border-amber-500/20 rounded-xl px-4 py-2.5 max-w-sm text-center text-xs font-semibold text-amber-300 drop-shadow flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 text-amber-500" />
            <span>휴식 시간이 1분 미만 남았습니다! 자리를 정돈해 주세요.</span>
          </div>
        )}

        {/* 4. CONFIGURATION SETTING BOXES (Visible unless PresentMode is checked) */}
        {!isPresentMode && timerState !== 'finished' && (
          <div className="w-full max-w-3xl flex flex-col gap-4 mt-4 animate-in fade-in duration-500">
            <QuickTimerSelector
              onSetDuration={setDurationAndReset}
              currentDuration={initialSeconds}
              disabled={timerState === 'running'}
              topic={breakTopic}
              onSetTopic={setBreakTopic}
            />

            <ThemeSelector
              activeThemeId={activeThemeId}
              onSelectTheme={setActiveThemeId}
            />
          </div>
        )}

        {/* Floating Indicator when Present Mode is Active, helping user exit */}
        {isPresentMode && timerState !== 'finished' && (
          <button
            id="exit-presentation-btn"
            onClick={() => setIsPresentMode(false)}
            className="flex items-center gap-1.5 px-4 py-2 bg-slate-950/60 border border-white/10 rounded-full hover:bg-slate-950/80 hover:border-amber-400 text-slate-300 hover:text-white transition-all text-xs font-bold active:scale-95 cursor-pointer z-30"
          >
            <Info className="w-3.5 h-3.5 text-amber-400 animate-bounce" />
            <span>화면 상단 프레젠테이션 모드 해제하기</span>
          </button>
        )}

      </main>

      {/* 5. Collapsible Break History Log Drawer (Side-panel overlay) */}
      <HistoryPanel
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        history={history}
        onDelete={deleteBreakLog}
        isLoading={historyLoading}
      />

      {/* 6. Simple Help Guidance Modal Tutorial overlay */}
      {isHelpOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-white/15 p-6 rounded-3xl text-white max-w-md w-full flex flex-col gap-4 animate-in zoom-in-95 duration-200">
            <h3 className="text-lg font-bold text-amber-400 flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-amber-400" />
              <span>EduBreak 사용 설명서</span>
            </h3>
            
            <div className="text-xs text-slate-300 leading-relaxed flex flex-col gap-3">
              <p>
                본 앱은 원활하고 정돈된 <strong>교육 현장(수업, 강의, 컨퍼런스)</strong>을 위해 디자인된 휴식시간 타이머입니다.
              </p>
              
              <div className="space-y-1.5 bg-slate-950/40 p-3 rounded-xl border border-white/5">
                <div className="flex gap-2.5">
                  <span className="font-bold text-amber-400">1.</span>
                  <span>시간 프리셋(5분/10분 등) 선택 후 수동 조절기로 맞춤식 설정이 가능합니다.</span>
                </div>
                <div className="flex gap-2.5">
                  <span className="font-bold text-amber-400">2.</span>
                  <span><strong>안내 메시지</strong>를 적어 둔 후 시작하면 학생들에게 대형 폰트로 노출됩니다.</span>
                </div>
                <div className="flex gap-2.5">
                  <span className="font-bold text-amber-400">3.</span>
                  <span>로컬 브라우저 캐시에 내역이 저장되어, 브라우저를 닫아도 과거의 최근 휴식 내역을 손쉽게 조회할 수 있습니다.</span>
                </div>
                <div className="flex gap-2.5">
                  <span className="font-bold text-amber-400">4.</span>
                  <span>아름다운 고화질 휴식 테마 배경화면을 선택해 최적의 휴식 분위기를 조성해 보세요!</span>
                </div>
              </div>

              <p className="text-slate-400 bg-amber-500/5 text-[11px] p-2 rounded-lg text-center font-medium">
                💡 <strong>팁: 프로젝터(발표 모드)</strong> 버튼을 누르면 다른 제어 영역을 깔끔하게 숨겨 대형 모니터의 번인을 막고 타이머 가시성을 최대로 고정해줍니다!
              </p>
            </div>

            <button
              id="help-modal-close"
              onClick={() => setIsHelpOpen(false)}
              className="mt-2 w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-amber-950 font-bold rounded-xl text-xs transition-all active:scale-95 cursor-pointer"
            >
              확인하였습니다
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
