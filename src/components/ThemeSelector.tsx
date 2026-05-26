import { THEMES } from '../constants/themes';
import { Sparkles } from 'lucide-react';

interface ThemeSelectorProps {
  activeThemeId: string;
  onSelectTheme: (id: string) => void;
}

export function ThemeSelector({
  activeThemeId,
  onSelectTheme,
}: ThemeSelectorProps) {
  return (
    <div className="flex flex-col gap-3.5 bg-slate-950/40 backdrop-blur-md border border-white/10 p-4 rounded-2xl text-white shadow-xl">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>휴식 테마 선택</span>
        </h3>
      </div>

      <div className="grid grid-cols-2 xs:grid-cols-3 sm:grid-cols-5 gap-2.5">
        {THEMES.map((theme) => {
          const isActive = theme.id === activeThemeId;
          return (
            <button
              id={`theme-btn-${theme.id}`}
              key={theme.id}
              onClick={() => onSelectTheme(theme.id)}
              className={`group relative overflow-hidden rounded-xl border p-2 text-left transition-all hover:scale-[1.02] active:scale-95 cursor-pointer ${
                isActive 
                  ? 'border-amber-400 ring-2 ring-amber-400/20 shadow-lg shadow-amber-500/5' 
                  : 'border-white/10 hover:border-white/20'
              }`}
            >
              {/* Wallpaper Thumbnail Preview */}
              <div className="absolute inset-0 z-0 bg-cover bg-center brightness-[0.35] group-hover:brightness-[0.45] transition-all" style={{ backgroundImage: `url(${theme.url})` }} />
              
              {/* Content overlays */}
              <div className="relative z-10 flex flex-col justify-end min-h-[50px] leading-tight">
                <span className="text-xs font-bold text-white truncate">{theme.name}</span>
                <span className="text-[9px] text-white/50 truncate mt-0.5">배경 화면</span>
              </div>

              {isActive && (
                <div className="absolute top-1 right-1 h-1.5 w-1.5 rounded-full bg-amber-400" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
