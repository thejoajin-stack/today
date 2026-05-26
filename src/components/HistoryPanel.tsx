import React from 'react';
import { X, Trash2, Calendar, Clock, Award, Coffee } from 'lucide-react';
import { BreakHistoryItem } from '../types';

interface HistoryPanelProps {
  isOpen: boolean;
  onClose: () => void;
  history: BreakHistoryItem[];
  onDelete: (id: string) => void;
  isLoading: boolean;
}

export function HistoryPanel({
  isOpen,
  onClose,
  history,
  onDelete,
  isLoading,
}: HistoryPanelProps) {
  if (!isOpen) return null;

  // Stats 계산
  const totalBreaks = history.length;
  const completedCount = history.filter(h => h.completed).length;
  const totalSeconds = history.reduce((acc, curr) => acc + (curr.completed ? curr.duration : 0), 0);
  const totalMinutes = Math.round(totalSeconds / 60);

  // 한국식 날짜 반환 포맷터
  const formatDateKorean = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return '방금 전';
      const month = d.getMonth() + 1;
      const date = d.getDate();
      const hour = String(d.getHours()).padStart(2, '0');
      const min = String(d.getMinutes()).padStart(2, '0');
      return `${month}월 ${date}일 ${hour}:${min}`;
    } catch (_) {
      return '알 수 없는 시점';
    }
  };

  const formatDurationKorean = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const secs = sec % 60;
    if (mins > 0) {
      return `${mins}분 ${secs > 0 ? `${secs}초` : ''}`;
    }
    return `${secs}초`;
  };

  return (
    <>
      {/* 백드롭 */}
      <div 
        onClick={onClose}
        className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm transition-all"
      />

      {/* 드로어 */}
      <div className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-md bg-slate-900 border-l border-white/10 text-white flex flex-col shadow-2xl p-0 animate-in slide-in-from-right duration-300">
        
        {/* 헤더 */}
        <div className="p-4 border-b border-white/10 flex items-center justify-between bg-slate-950/60 font-sans">
          <div className="flex items-center gap-2">
            <HistoryIcon className="w-5 h-5 text-amber-400" />
            <h2 className="text-base font-bold">휴식 타임라인</h2>
          </div>
          <button 
            id="history-btn-close"
            onClick={onClose}
            className="p-1.5 hover:bg-white/10 rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5 text-slate-400 hover:text-white" />
          </button>
        </div>

        {/* 컨텐츠 영역 */}
        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-5">
          
          {/* 통계 대시보드 */}
          <div className="grid grid-cols-2 gap-2.5 bg-slate-950/40 border border-white/5 p-4 rounded-xl">
            <div className="flex flex-col items-center justify-center p-3 text-center bg-white/2 bg-gradient-to-br from-amber-500/5 to-transparent rounded-xl">
              <Award className="w-5 h-5 text-amber-400 mb-1" />
              <span className="text-[10px] text-slate-400 leading-tight">누적 휴식 횟수</span>
              <span className="text-xl font-black text-amber-200 mt-1">{totalBreaks}회</span>
              <span className="text-[9px] text-slate-500 mt-0.5">완료 {completedCount}회</span>
            </div>
            
            <div className="flex flex-col items-center justify-center p-3 text-center bg-white/2 bg-gradient-to-br from-blue-500/5 to-transparent rounded-xl">
              <Clock className="w-5 h-5 text-blue-400 mb-1" />
              <span className="text-[10px] text-slate-400 leading-tight">실제 휴식 시간</span>
              <span className="text-xl font-black text-blue-300 mt-1">{totalMinutes}분</span>
              <span className="text-[9px] text-slate-500 mt-0.5">({totalSeconds.toLocaleString()}초)</span>
            </div>
          </div>

          {/* 히스토리 리스트 */}
          <div className="flex flex-col gap-3">
            <h3 className="text-xs font-bold text-slate-400">최근 실행 내역 ({history.length}건)</h3>
            
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-10 gap-2">
                <div className="h-6 w-6 border-2 border-amber-400 border-t-transparent animate-spin rounded-full" />
                <span className="text-xs text-slate-400">히스토리를 불러오는 중...</span>
              </div>
            ) : history.length === 0 ? (
              <div className="text-center py-12 px-4 border border-dashed border-white/10 rounded-xl flex flex-col items-center gap-3">
                <Coffee className="w-8 h-8 text-slate-600 animate-bounce duration-1000" />
                <div className="text-xs text-slate-500 leading-normal">
                  아직 완료 또는 취소된 휴식 기록이 없습니다.<br />
                  시간 설정 후 <strong>시작하기</strong>를 눌러 타이머를 작동해주세요!
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-2.5">
                {history.map((item) => {
                  return (
                    <div 
                      key={item.id} 
                      className={`p-3.5 rounded-xl border flex justify-between items-start transition-all relative overflow-hidden group ${
                        item.completed 
                          ? 'bg-slate-950/55 border-white/5 hover:border-emerald-500/20' 
                          : 'bg-slate-950/30 border-red-950/20 opacity-70 hover:opacity-100'
                      }`}
                    >
                      {/* 상세 내역 */}
                      <div className="flex flex-col gap-1 z-10 pr-6">
                        
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-[10px] font-mono text-slate-400">{formatDateKorean(item.createdAt)}</span>
                          
                          {item.completed ? (
                            <span className="text-[9px] px-1.5 py-0.2 bg-emerald-500/10 border border-emerald-500/20 rounded font-bold text-emerald-400">완료</span>
                          ) : (
                            <span className="text-[9px] px-1.5 py-0.2 bg-red-500/10 border border-red-500/20 rounded font-bold text-red-400">리셋됨</span>
                          )}

                          <span className="text-[9px] px-1.5 py-0.2 bg-white/5 border border-white/10 rounded font-mono text-slate-300">
                            {formatThemeName(item.theme)}
                          </span>
                        </div>

                        <span className="text-sm font-semibold tracking-tight mt-1 text-slate-100">
                          {item.note || `${formatDurationKorean(item.duration)} 휴식`}
                        </span>

                        {item.note && (
                          <span className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5 leading-tight">
                            <Clock className="w-3" />
                            <span>총 설정 시간: {formatDurationKorean(item.duration)}</span>
                          </span>
                        )}
                      </div>

                      {/* 삭제 버튼 */}
                      <button
                        id={`delete-history-btn-${item.id}`}
                        onClick={() => onDelete(item.id)}
                        className="p-1.5 hover:bg-red-500/10 text-slate-500 hover:text-red-400 rounded-lg active:scale-90 transition-all z-20 cursor-pointer"
                        title="기록 삭제"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>

      </div>
    </>
  );
}

// 아이콘 헬퍼
function HistoryIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/></svg>
  );
}

function formatThemeName(id: string) {
  switch (id) {
    case 'cafe': return '☕ 카페';
    case 'forest': return '🌱 숲';
    case 'sunset': return '🌅 노을';
    case 'meditation': return '🧘 명상';
    case 'night': return '🌌 밤하늘';
    default: return '🎨 무제';
  }
}
