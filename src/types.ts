export interface ThemeConfig {
  id: string;
  name: string;
  url: string;
  textColor: string;
  cardBg: string;
  accentColor: string;
  soundType: 'cafe' | 'rain' | 'waves' | 'meditation' | 'none';
  ambientText: string;
}

export interface BreakHistoryItem {
  id: string;
  userId: string;
  userEmail?: string;
  duration: number; // in seconds
  note: string;
  theme: string;
  completed: boolean;
  createdAt: string; // ISO string
}
