// =================== 基础类型定义 ===================
export type Platform = 'Facebook' | 'Zalo' | 'TikTok' | 'Instagram' | 'YouTube';
export type IntentLevel = 'hot' | 'warm' | 'cool';
export type District =
  | '胡志明市'
  | 'Quận 1' | 'Quận 3' | 'Quận 5' | 'Quận 7' | 'Quận 10'
  | 'Bình Thạnh' | 'Phú Nhuận' | 'Thủ Đức' | 'Gò Vấp' | 'Tân Bình';

export interface CustomerLead {
  id: string;
  name: string;
  platform: Platform;
  platformHandle: string;
  district: District;
  intentLevel: IntentLevel;
  intentScore: number;
  keywords: string[];
  postContent: string;
  postTime: string;
  phone?: string | null;      // 实时提取的真实手机号
  profileUrl?: string;        // 用户的真实社交主页链接（演示数据可缺省）
  avatar: string;
  isBookmarked: boolean;
  isContacted: boolean;
  email?: string | null;
  followers?: number;
}

export type DateRangePreset = 'today' | '3days' | 'week' | 'month';

export interface SearchFilter {
  query: string;
  platforms: Platform[];
  districts: District[];
  intentLevels: IntentLevel[];
  dateRange: DateRangePreset;
}

// =================== 核心常量 ===================
export const ALL_DISTRICTS: District[] = [
  'Quận 1', 'Quận 3', 'Quận 5', 'Quận 7', 'Quận 10',
  'Bình Thạnh', 'Phú Nhuận', 'Thủ Đức', 'Gò Vấp', 'Tân Bình',
]; // 「全胡志明市」用选项 all，映射为类型「胡志明市」

export const HOTPOT_KEYWORDS = [
  'lẩu ngon', 'thèm lẩu', 'quán lẩu hcm', 'buffet lẩu', '火锅'
];

export const ALL_PLATFORMS: Platform[] = ['Facebook', 'Zalo', 'TikTok', 'Instagram', 'YouTube'];

export const PLATFORM_COLORS: Record<Platform, string> = {
  Facebook: '#1877F2',
  Zalo: '#0068FF',
  TikTok: '#000000',
  Instagram: '#E4405F',
  YouTube: '#FF0000',
};

export const INTENT_CONFIG: Record<
  IntentLevel,
  { emoji: string; label: string; bg: string; color: string }
> = {
  hot: { emoji: '🔥', label: '高意向', bg: 'bg-red-500/10', color: 'text-red-400' },
  warm: { emoji: '♨️', label: '中意向', bg: 'bg-amber-500/10', color: 'text-amber-400' },
  cool: { emoji: '💧', label: '低意向', bg: 'bg-blue-500/10', color: 'text-blue-400' },
};

export function formatTime(postTime: string): string {
  const d = new Date(postTime);
  const t = d.getTime();
  if (Number.isNaN(t)) return postTime;
  const diffMs = Date.now() - t;
  const diffM = Math.floor(diffMs / 60000);
  if (diffM < 1) return '刚刚';
  if (diffM < 60) return `${diffM} 分钟前`;
  const diffH = Math.floor(diffM / 60);
  if (diffH < 24) return `${diffH} 小时前`;
  const diffD = Math.floor(diffH / 24);
  if (diffD < 7) return `${diffD} 天前`;
  return d.toLocaleDateString('zh-CN');
}

export function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}

// =================== 工具函数 ===================
/**
 * 生成 Zalo 直连链接
 * 逻辑：越南手机号转 Zalo.me 链接
 */
export function getZaloUrl(phone?: string | null): string | null {
  if (!phone) return null;
  const cleanPhone = phone.replace(/\s/g, '');
  return `https://zalo.me/${cleanPhone}`;
}
