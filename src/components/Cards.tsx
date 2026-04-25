import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, X, Filter, Phone, Mail, Bookmark, BookmarkCheck,
  MessageCircle, ExternalLink, ChevronDown, Users, Zap,
  MapPin, Clock, Hash, Star, CheckCircle2, SlidersHorizontal
} from 'lucide-react';
import { SiFacebook, SiZalo, SiTiktok, SiInstagram, SiYoutube } from 'react-icons/si';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { springPresets, fadeInUp, staggerContainer, staggerItem } from '@/lib/motion';
import {
  PLATFORM_COLORS, INTENT_CONFIG, ALL_PLATFORMS, ALL_DISTRICTS, HOTPOT_KEYWORDS,
  formatTime, formatNumber,
  type CustomerLead, type Platform, type District, type IntentLevel, type SearchFilter
} from '@/lib/index';

// ===================== Platform Icon =====================
function PlatformIcon({ platform, size = 16 }: { platform: Platform; size?: number }) {
  const props = { size, color: PLATFORM_COLORS[platform] };
  switch (platform) {
    case 'Facebook':  return <SiFacebook {...props} />;
    case 'Zalo':      return <SiZalo {...props} />;
    case 'TikTok':    return <SiTiktok {...props} />;
    case 'Instagram': return <SiInstagram {...props} />;
    case 'YouTube':   return <SiYoutube {...props} />;
  }
}

// ===================== Intent Badge =====================
function IntentBadge({ level, score }: { level: IntentLevel; score: number }) {
  const config = INTENT_CONFIG[level];
  return (
    <span className={cn(
      "inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full",
      config.bg, config.color
    )}>
      <span>{config.emoji}</span>
      <span>{config.label}</span>
      <span className="font-mono">{score}</span>
    </span>
  );
}

// ===================== Stats Bar =====================
export function StatsBar({ leads }: { leads: CustomerLead[] }) {
  const hot  = leads.filter(l => l.intentLevel === 'hot').length;
  const warm = leads.filter(l => l.intentLevel === 'warm').length;
  const cool = leads.filter(l => l.intentLevel === 'cool').length;
  const contacted = leads.filter(l => l.isContacted).length;

  const stats = [
    { label: '捕捉总数', value: leads.length, icon: <Users className="w-4 h-4" />, color: 'text-foreground' },
    { label: '🔥 高意向', value: hot,  icon: null, color: 'text-red-400'   },
    { label: '♨️ 中意向', value: warm, icon: null, color: 'text-amber-400' },
    { label: '💧 低意向', value: cool, icon: null, color: 'text-blue-400'  },
    { label: '✅ 已联系', value: contacted, icon: null, color: 'text-green-400' },
  ];

  return (
    <div className="grid grid-cols-5 gap-3 mb-5">
      {stats.map((s) => (
        <motion.div
          key={s.label}
          variants={fadeInUp}
          className="bg-card border border-border rounded-xl px-4 py-3 text-center"
          style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
        >
          <p className={cn("text-2xl font-bold font-mono", s.color)}>{s.value}</p>
          <p className="text-xs text-muted-foreground mt-0.5">{s.label}</p>
        </motion.div>
      ))}
    </div>
  );
}

// ===================== Search & Filter Bar =====================
interface SearchBarProps {
  filter: SearchFilter;
  onFilterChange: (f: SearchFilter) => void;
  isSearching: boolean;
  onSearch: () => void;
}

export function SearchBar({ filter, onFilterChange, isSearching, onSearch }: SearchBarProps) {
  const [showFilters, setShowFilters] = useState(false);

  const togglePlatform = (p: Platform) => {
    const next = filter.platforms.includes(p)
      ? filter.platforms.filter(x => x !== p)
      : [...filter.platforms, p];
    onFilterChange({ ...filter, platforms: next });
  };

  const toggleDistrict = (d: District) => {
    const next = filter.districts.includes(d)
      ? filter.districts.filter(x => x !== d)
      : [...filter.districts, d];
    onFilterChange({ ...filter, districts: next });
  };

  const addKeyword = (kw: string) => {
    if (!filter.query.includes(kw)) {
      onFilterChange({ ...filter, query: filter.query ? `${filter.query} ${kw}` : kw });
    }
  };

  return (
    <div className="bg-card border border-border rounded-xl p-4 mb-4"
      style={{ boxShadow: '0 2px 12px rgba(0,0,0,0.08)' }}>
      {/* Main search row */}
      <div className="flex gap-2 mb-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            value={filter.query}
            onChange={e => onFilterChange({ ...filter, query: e.target.value })}
            onKeyDown={e => e.key === 'Enter' && onSearch()}
            placeholder="搜索关键词: lẩu, hotpot, 火锅, ăn lẩu..."
            className="pl-9 pr-4 bg-secondary border-0 focus-visible:ring-1 focus-visible:ring-primary"
          />
          {filter.query && (
            <button
              onClick={() => onFilterChange({ ...filter, query: '' })}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
        <Select
          value={filter.dateRange}
          onValueChange={v => onFilterChange({ ...filter, dateRange: v as SearchFilter['dateRange'] })}
        >
          <SelectTrigger className="w-28 bg-secondary border-0 text-sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="today">今天</SelectItem>
            <SelectItem value="3days">3天内</SelectItem>
            <SelectItem value="week">本周</SelectItem>
            <SelectItem value="month">本月</SelectItem>
          </SelectContent>
        </Select>
        <Button
          onClick={() => setShowFilters(!showFilters)}
          variant="outline"
          className="gap-1.5 text-sm"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          筛选
          {(filter.platforms.length > 0 || filter.districts.length > 0) && (
            <Badge className="bg-primary text-primary-foreground px-1 h-4 text-xs">
              {filter.platforms.length + filter.districts.length}
            </Badge>
          )}
          <ChevronDown className={cn("w-3 h-3 transition-transform", showFilters && "rotate-180")} />
        </Button>
        <Button
          onClick={onSearch}
          disabled={isSearching}
          className="gap-1.5 text-sm bg-primary hover:bg-primary/90"
        >
          {isSearching ? (
            <><div className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />搜索中...</>
          ) : (
            <><Zap className="w-3.5 h-3.5" />精准捕捉</>
          )}
        </Button>
      </div>

      {/* Keyword chips */}
      <div className="flex flex-wrap gap-1.5 mb-3">
        {HOTPOT_KEYWORDS.slice(0, 10).map(kw => (
          <button
            key={kw}
            onClick={() => addKeyword(kw)}
            className={cn(
              "text-xs px-2.5 py-1 rounded-full border transition-all duration-150",
              filter.query.includes(kw)
                ? "bg-primary/20 border-primary/40 text-primary font-medium"
                : "bg-secondary border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
            )}
          >
            <Hash className="inline w-2.5 h-2.5 mr-0.5" />{kw}
          </button>
        ))}
      </div>

      {/* Extended filters */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={springPresets.gentle}
            className="overflow-hidden"
          >
            <div className="pt-3 border-t border-border space-y-3">
              {/* Platform filter */}
              <div>
                <p className="text-xs text-muted-foreground mb-2 font-medium">平台筛选</p>
                <div className="flex flex-wrap gap-2">
                  {ALL_PLATFORMS.map(p => (
                    <button
                      key={p}
                      onClick={() => togglePlatform(p)}
                      className={cn(
                        "flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border transition-all",
                        filter.platforms.includes(p)
                          ? "bg-primary/10 border-primary/40 text-primary"
                          : "bg-secondary border-border text-muted-foreground hover:border-primary/30"
                      )}
                    >
                      <PlatformIcon platform={p} size={12} />
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              {/* District filter */}
              <div>
                <p className="text-xs text-muted-foreground mb-2 font-medium">区域筛选 (TP.HCM)</p>
                <div className="flex flex-wrap gap-2">
                  {ALL_DISTRICTS.map(d => (
                    <button
                      key={d}
                      onClick={() => toggleDistrict(d)}
                      className={cn(
                        "text-xs px-2.5 py-1 rounded-lg border transition-all",
                        filter.districts.includes(d)
                          ? "bg-primary/10 border-primary/40 text-primary"
                          : "bg-secondary border-border text-muted-foreground hover:border-primary/30"
                      )}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              {/* Clear filters */}
              {(filter.platforms.length > 0 || filter.districts.length > 0) && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onFilterChange({ ...filter, platforms: [], districts: [] })}
                  className="text-xs text-muted-foreground h-7"
                >
                  <X className="w-3 h-3 mr-1" />清除所有筛选
                </Button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ===================== Lead Card =====================
interface LeadCardProps {
  lead: CustomerLead;
  onBookmark: (id: string) => void;
  onContact: (id: string) => void;
  onView: (lead: CustomerLead) => void;
}

export function LeadCard({ lead, onBookmark, onContact, onView }: LeadCardProps) {
  const intent = INTENT_CONFIG[lead.intentLevel];

  return (
    <motion.div
      variants={staggerItem}
      layout
      className={cn(
        "bg-card border rounded-xl p-4 cursor-pointer group transition-all duration-200",
        "hover:border-primary/30 hover:shadow-lg",
        lead.intentLevel === 'hot' && "border-red-500/20"
      )}
      style={{
        boxShadow: lead.intentLevel === 'hot'
          ? '0 0 0 1px rgba(239,68,68,0.1), 0 4px 12px rgba(0,0,0,0.08)'
          : '0 2px 8px rgba(0,0,0,0.06)'
      }}
      onClick={() => onView(lead)}
    >
      {/* Header row */}
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="flex items-center gap-2.5">
          <div className="relative flex-shrink-0">
            <img
              src={lead.avatar}
              alt={lead.name}
              className="w-10 h-10 rounded-full bg-secondary"
              onError={(e) => { (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(lead.name)}&background=random`; }}
            />
            <span
              className="absolute -bottom-0.5 -right-0.5 w-4.5 h-4.5 rounded-full flex items-center justify-center bg-card border border-border"
              style={{ width: 18, height: 18 }}
            >
              <PlatformIcon platform={lead.platform} size={10} />
            </span>
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground leading-tight">{lead.name}</p>
            <p className="text-xs text-muted-foreground font-mono">{lead.platformHandle}</p>
          </div>
        </div>
        <IntentBadge level={lead.intentLevel} score={lead.intentScore} />
      </div>

      {/* Post content */}
      <p className="text-sm text-muted-foreground line-clamp-2 mb-3 leading-relaxed">
        {lead.postContent}
      </p>

      {/* Keywords matched */}
      <div className="flex flex-wrap gap-1 mb-3">
        {lead.keywords.map(kw => (
          <span key={kw} className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full font-medium">
            #{kw}
          </span>
        ))}
      </div>

      {/* Meta row */}
      <div className="flex items-center gap-3 text-xs text-muted-foreground mb-3">
        <span className="flex items-center gap-1">
          <MapPin className="w-3 h-3" />
          {lead.district}
        </span>
        <span className="flex items-center gap-1">
          <Clock className="w-3 h-3" />
          {formatTime(lead.postTime)}
        </span>
        {lead.followers !== undefined && (
          <span className="flex items-center gap-1">
            <Users className="w-3 h-3" />
            {formatNumber(lead.followers)}
          </span>
        )}
        {lead.isContacted && (
          <span className="flex items-center gap-1 text-green-500">
            <CheckCircle2 className="w-3 h-3" />已联系
          </span>
        )}
      </div>

      {/* Action row */}
      <div className="flex items-center gap-2 pt-2 border-t border-border" onClick={e => e.stopPropagation()}>
        {lead.phone && (
          <a href={`tel:${lead.phone}`} className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors">
            <Phone className="w-3.5 h-3.5" />
            <span className="font-mono">{lead.phone}</span>
          </a>
        )}
        {!lead.phone && lead.email && (
          <a href={`mailto:${lead.email}`} className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors">
            <Mail className="w-3.5 h-3.5" />
            <span className="truncate max-w-28">{lead.email}</span>
          </a>
        )}
        <div className="ml-auto flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={() => onBookmark(lead.id)}
          >
            {lead.isBookmarked
              ? <BookmarkCheck className="w-3.5 h-3.5 text-primary" />
              : <Bookmark className="w-3.5 h-3.5" />}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={() => onContact(lead.id)}
          >
            <MessageCircle className={cn("w-3.5 h-3.5", lead.isContacted ? "text-green-500" : "")} />
          </Button>
          <Button variant="ghost" size="icon" className="h-7 w-7">
            <ExternalLink className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>
    </motion.div>
  );
}

// ===================== Lead List (with stagger) =====================
interface LeadListProps {
  leads: CustomerLead[];
  onBookmark: (id: string) => void;
  onContact: (id: string) => void;
  onView: (lead: CustomerLead) => void;
  sortBy: 'time' | 'score';
  onSortChange: (s: 'time' | 'score') => void;
}

export function LeadList({ leads, onBookmark, onContact, onView, sortBy, onSortChange }: LeadListProps) {
  return (
    <div>
      {/* Sort bar */}
      <div className="flex items-center justify-between mb-3">
        <p className="text-sm text-muted-foreground">
          共找到 <span className="font-semibold text-foreground font-mono">{leads.length}</span> 位潜在客户
        </p>
        <div className="flex items-center gap-1 bg-secondary rounded-lg p-0.5">
          <button
            onClick={() => onSortChange('time')}
            className={cn(
              "text-xs px-3 py-1.5 rounded-md transition-all",
              sortBy === 'time' ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
            )}
          >
            最新发布
          </button>
          <button
            onClick={() => onSortChange('score')}
            className={cn(
              "text-xs px-3 py-1.5 rounded-md transition-all",
              sortBy === 'score' ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
            )}
          >
            <Star className="inline w-3 h-3 mr-0.5" />意向评分
          </button>
        </div>
      </div>

      {leads.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <Search className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p className="text-sm font-medium">暂无匹配客户</p>
          <p className="text-xs mt-1">尝试调整关键词或筛选条件</p>
        </div>
      ) : (
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3"
        >
          {leads.map(lead => (
            <LeadCard
              key={lead.id}
              lead={lead}
              onBookmark={onBookmark}
              onContact={onContact}
              onView={onView}
            />
          ))}
        </motion.div>
      )}
    </div>
  );
}

// ===================== Detail Modal =====================
interface LeadDetailProps {
  lead: CustomerLead | null;
  onClose: () => void;
  onBookmark: (id: string) => void;
  onContact: (id: string) => void;
}

export function LeadDetailModal({ lead, onClose, onBookmark, onContact }: LeadDetailProps) {
  if (!lead) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          transition={springPresets.gentle}
          className="bg-card border border-border rounded-2xl w-full max-w-lg p-6 shadow-2xl"
          onClick={e => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <img
                src={lead.avatar}
                alt={lead.name}
                className="w-14 h-14 rounded-full bg-secondary"
                onError={(e) => { (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(lead.name)}&background=random`; }}
              />
              <div>
                <h3 className="text-base font-bold text-foreground">{lead.name}</h3>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <PlatformIcon platform={lead.platform} size={13} />
                  <span className="text-xs text-muted-foreground font-mono">{lead.platformHandle}</span>
                </div>
                <div className="flex items-center gap-1.5 mt-1">
                  <IntentBadge level={lead.intentLevel} score={lead.intentScore} />
                </div>
              </div>
            </div>
            <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Info grid */}
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div className="bg-secondary rounded-lg p-3">
              <p className="text-xs text-muted-foreground mb-1">区域</p>
              <p className="text-sm font-medium flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-primary" />{lead.district}
              </p>
            </div>
            <div className="bg-secondary rounded-lg p-3">
              <p className="text-xs text-muted-foreground mb-1">发布时间</p>
              <p className="text-sm font-medium flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-primary" />{formatTime(lead.postTime)}
              </p>
            </div>
            {lead.phone && (
              <div className="bg-secondary rounded-lg p-3">
                <p className="text-xs text-muted-foreground mb-1">电话</p>
                <a href={`tel:${lead.phone}`} className="text-sm font-mono text-primary hover:underline">
                  {lead.phone}
                </a>
              </div>
            )}
            {lead.email && (
              <div className="bg-secondary rounded-lg p-3">
                <p className="text-xs text-muted-foreground mb-1">邮箱</p>
                <a href={`mailto:${lead.email}`} className="text-sm text-primary hover:underline truncate block">
                  {lead.email}
                </a>
              </div>
            )}
            {lead.followers !== undefined && (
              <div className="bg-secondary rounded-lg p-3">
                <p className="text-xs text-muted-foreground mb-1">粉丝数</p>
                <p className="text-sm font-semibold font-mono">{formatNumber(lead.followers)}</p>
              </div>
            )}
          </div>

          {/* Post content */}
          <div className="bg-secondary rounded-lg p-3 mb-4">
            <p className="text-xs text-muted-foreground mb-2 font-medium">原始内容</p>
            <p className="text-sm text-foreground leading-relaxed">{lead.postContent}</p>
          </div>

          {/* Matched keywords */}
          <div className="mb-4">
            <p className="text-xs text-muted-foreground mb-2 font-medium">匹配关键词</p>
            <div className="flex flex-wrap gap-1.5">
              {lead.keywords.map(kw => (
                <span key={kw} className="text-xs bg-primary/10 text-primary px-2.5 py-1 rounded-full font-medium">
                  #{kw}
                </span>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2">
            <Button
              variant="outline"
              className="flex-1 gap-1.5"
              onClick={() => onBookmark(lead.id)}
            >
              {lead.isBookmarked ? <BookmarkCheck className="w-4 h-4 text-primary" /> : <Bookmark className="w-4 h-4" />}
              {lead.isBookmarked ? '已收藏' : '收藏'}
            </Button>
            <Button
              className="flex-1 gap-1.5 bg-primary hover:bg-primary/90"
              onClick={() => { onContact(lead.id); }}
            >
              {lead.isContacted ? <CheckCircle2 className="w-4 h-4" /> : <MessageCircle className="w-4 h-4" />}
              {lead.isContacted ? '已联系' : '标记联系'}
            </Button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
