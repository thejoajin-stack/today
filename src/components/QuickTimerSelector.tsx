import { useState, useEffect } from 'react';
import { Clock, Plus, Minus, Type } from 'lucide-react';

interface QuickTimerSelectorProps {
  onSetDuration: (seconds: number) => void;
  currentDuration: number; // in seconds
  disabled: boolean;
  topic: string;
  onSetTopic: (topic: string) => void;
}

export function QuickTimerSelector({
  onSetDuration,
  currentDuration,
  disabled,
  topic,
  onSetTopic,
}: QuickTimerSelectorProps) {
  const [minInput, setMinInput] = useState(Math.floor(currentDuration / 60));
  const [secInput, setSecInput] = useState(currentDuration % 60);

  // Sync state if external duration changes
  useEffect(() => {
    setMinInput(Math.floor(currentDuration / 60));
    setSecInput(currentDuration % 60);
  }, [currentDuration]);

  const presets = [
    { label: '3분 (간이)', value: 180 },
    { label: '5분 (스트레칭)', value: 300 },
    { label: '10분 (정규휴식)', value: 600 },
    { label: '15분 (중간대기)', value: 900 },
    { label: '20분 (집중휴식)', value: 1200 },
    { label: '30분 (점심/특정)', value: 1800 },
  ];

  const handleApplyCustom = (m: number, s: number) => {
    let finalSec = Math.max(0, m * 60 + s);
    if (finalSec > 86400) finalSec = 86400; // Cap at 24 hrs
    onSetDuration(finalSec);
  };

  const adjustMinutes = (val: number) => {
    const nextMin = Math.max(0, minInput + val);
    setMinInput(nextMin);
    handleApplyCustom(nextMin, secInput);
  };

  const adjustSeconds = (val: number) => {
    let nextSec = secInput + val;
    let nextMin = minInput;

    if (nextSec >= 60) {
      nextMin += Math.floor(nextSec / 60);
      nextSec = nextSec % 60;
    } else if (nextSec < 0) {
      if (nextMin > 0) {
        nextMin -= 1;
        nextSec = 50; // default turn back by 10s step
      } else {
        nextSec = 0;
      }
    }
    setMinInput(nextMin);
    setSecInput(nextSec);
    handleApplyCustom(nextMin, nextSec);
  };

  return (
    <div className="flex flex-col gap-4 bg-slate-950/40 backdrop-blur-md border border-white/10 p-5 rounded-2xl text-white shadow-xl">
      
      {/* Title */}
      <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 border-b border-white/5 pb-2">
        <Clock className="w-3.5 h-3.5 text-amber-400" />
        <span>휴식 옵션 & 시간 설정</span>
      </h3>

      {/* Preset Buttons */}
      <div className="flex flex-col gap-1.5">
        <span className="text-[11px] text-slate-400 font-medium">추천 휴식 프리셋</span>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {presets.map((p) => {
            const isSelected = currentDuration === p.value;
            return (
              <button
                id={`preset-btn-${p.value}`}
                key={p.value}
                disabled={disabled}
                onClick={() => onSetDuration(p.value)}
                className={`py-2 px-2.5 text-center text-xs font-semibold rounded-xl border transition-all cursor-pointer ${
                  disabled
                    ? 'opacity-40 cursor-not-allowed'
                    : isSelected
                    ? 'bg-amber-500/15 border-amber-400 text-amber-200'
                    : 'bg-white/5 border-white/10 hover:bg-white/10 text-white/90'
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        
        {/* Custom Duration Adjusters (Interactive buttons) */}
        <div className="flex flex-col gap-2">
          <span className="text-[11px] text-slate-400 font-medium">수동 시간 설정</span>
          <div className="flex items-center gap-3 bg-white/5 border border-white/10 p-2.5 rounded-xl justify-center">
            
            {/* Minutes Controller */}
            <div className="flex flex-col items-center">
              <span className="text-[9px] uppercase tracking-wider text-slate-500 mb-1">Minutes</span>
              <div className="flex items-center gap-1.5">
                <button
                  id="dec-min-btn"
                  onClick={() => adjustMinutes(-1)}
                  disabled={disabled || minInput === 0}
                  className="p-1 bg-white/10 hover:bg-white/15 rounded-lg active:scale-90 disabled:opacity-30 cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <div className="w-12 text-center text-lg font-bold font-mono">
                  {String(minInput).padStart(2, '0')}
                </div>
                <button
                  id="inc-min-btn"
                  onClick={() => adjustMinutes(1)}
                  disabled={disabled}
                  className="p-1 bg-white/10 hover:bg-white/15 rounded-lg active:scale-90 disabled:opacity-30 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="text-xl font-bold font-mono text-slate-500 pt-3">:</div>

            {/* Seconds Controller */}
            <div className="flex flex-col items-center">
              <span className="text-[9px] uppercase tracking-wider text-slate-500 mb-1">Seconds</span>
              <div className="flex items-center gap-1.5">
                <button
                  id="dec-sec-btn"
                  onClick={() => adjustSeconds(-10)}
                  disabled={disabled || (minInput === 0 && secInput < 10)}
                  className="p-1 bg-white/10 hover:bg-white/15 rounded-lg active:scale-90 disabled:opacity-30 cursor-pointer"
                  title="-10초"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <div className="w-12 text-center text-lg font-bold font-mono">
                  {String(secInput).padStart(2, '0')}
                </div>
                <button
                  id="inc-sec-btn"
                  onClick={() => adjustSeconds(10)}
                  disabled={disabled}
                  className="p-1 bg-white/10 hover:bg-white/15 rounded-lg active:scale-90 disabled:opacity-30 cursor-pointer"
                  title="+10초"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

          </div>
        </div>

        {/* Break Message/Topic customized field */}
        <div className="flex flex-col gap-2">
          <label htmlFor="custom-topic-input" className="text-[11px] text-slate-400 font-medium flex items-center gap-1">
            <Type className="w-3.5 h-3.5 text-amber-500" />
            <span>화면 안내 메시지 입력</span>
          </label>
          <input
            id="custom-topic-input"
            type="text"
            value={topic}
            placeholder="예: 물 마시고 가벼운 스트레이칭을 해요!"
            onChange={(e) => onSetTopic(e.target.value)}
            disabled={disabled}
            className="w-full bg-white/5 border border-white/10 focus:border-amber-400 font-medium focus:ring-1 focus:ring-amber-400/20 text-white rounded-xl px-3.5 py-3 text-sm focus:outline-none transition-all placeholder-white/30"
          />
          <span className="text-[9px] text-slate-500">※ 타이머 작동 시 대형 화면 한가운데에 한글 글꼴로 가시성 높게 표시됩니다.</span>
        </div>

      </div>

    </div>
  );
}
