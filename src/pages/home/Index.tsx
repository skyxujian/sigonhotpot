import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Flame, Search, MapPin, Zap, Download, Bookmark, BookmarkCheck, Users, MessageSquare, ExternalLink } from 'lucide-react';
import { SiZalo, SiInstagram } from 'react-icons/si';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { staggerContainer, staggerItem } from '@/lib/motion';
import { ALL_DISTRICTS, getZaloUrl, type CustomerLead } from '@/lib/index';
import { fetchRealLeads } from '@/api/leads';

export default function Dashboard() {
  const [query, setQuery] = useState('');
  const [leads, setLeads] = useState<CustomerLead[]>([]); // 关键：初始为空，不显示模拟数据
  const [selectedDistrict, setSelectedDistrict] = useState<string>('all');
  const [isSearching, setIsSearching] = useState(false);
  const [statusText, setStatusText] = useState('⌛️ 等待搜索任务');

  const handleSearch = async () => {
    setIsSearching(true);
    setStatusText(query.trim() ? '🔄 正在抓取，若无结果会自动回退热门标签' : '🔄 正在使用热门标签抓取');
    const result = await fetchRealLeads(query, selectedDistrict);
    setIsSearching(false);
    if (result.leads === null) {
      setStatusText('🔐 鉴权失败：请检查 Token');
      return;
    }
    setLeads(result.leads);
    if (result.state === 'ok' && result.leads.length > 0) {
      setStatusText(`✅ 已连接真实数据流（${result.leads.length} 条）`);
      toast.success(`成功捕捉 ${result.leads.length} 条真实线索`);
      return;
    }
    if (result.state === 'auth_error' || result.state === 'token_missing') {
      setStatusText('🔐 鉴权失败：请检查 Token 并重启 dev');
      return;
    }
    if (result.state === 'rate_limited') {
      setStatusText('⏳ 频控中（429）：请稍后再试');
      return;
    }
    if (result.state === 'no_data') {
      setStatusText('🧪 已自动回退热门标签，仍无匹配结果');
      return;
    }
    setStatusText(`⚠️ 抓取异常：${result.message ?? '请查看控制台'}`);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-background flex">
      {/* 侧边栏 */}
      <aside className="w-64 border-r border-border p-6 bg-card flex flex-col gap-8 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/20"><Flame className="text-white" size={24} /></div>
          <h1 className="font-bold text-lg leading-tight">获客雷达 PRO</h1>
        </div>
        <nav className="space-y-1">
          <Button variant="secondary" className="w-full justify-start gap-3 h-11"><Zap size={18} className="text-primary" /> 实时捕捉</Button>
        </nav>
      </aside>

      {/* 主内容 */}
      <main className="flex-1 overflow-auto p-8">
        <header className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">胡志明市真实获客控制台</h2>
            <p className="text-muted-foreground text-sm">当前状态: {statusText}</p>
          </div>
        </header>

        {/* 搜索控制台 */}
        <div className="bg-card border border-border rounded-2xl p-4 mb-8 shadow-sm">
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
              <Input value={query} onChange={e => setQuery(e.target.value)} placeholder="输入胡志明市标签：laungon, foodyhcm, themlau..." className="pl-10 h-12 bg-secondary/50 border-0" />
            </div>
            <select value={selectedDistrict} onChange={e => setSelectedDistrict(e.target.value)} className="bg-secondary/50 px-4 rounded-xl border border-border/50 text-sm focus:outline-none h-12">
              <option value="all">全胡志明市</option>
              {ALL_DISTRICTS.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
            <Button onClick={handleSearch} disabled={isSearching} className="h-12 px-8 bg-primary hover:bg-primary/90 gap-2 font-bold shadow-md">
              {isSearching ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Zap size={18} />} 立即抓取真线索
            </Button>
          </div>
        </div>

        {/* 结果列表 */}
        <div className="space-y-4">
          {leads.length === 0 && !isSearching ? (
            <div className="py-32 text-center border-2 border-dashed border-border rounded-3xl bg-white/50">
              <div className="bg-slate-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"><Search className="opacity-20" size={32} /></div>
              <p className="text-muted-foreground font-medium">当前列表为空，点击「立即抓取」获取真实社交数据</p>
            </div>
          ) : (
            <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {leads.map(lead => (
                <LeadCard key={lead.id} lead={lead} />
              ))}
            </motion.div>
          )}
        </div>
      </main>
    </div>
  );
}

// 内部卡片组件
function LeadCard({ lead }: { lead: CustomerLead }) {
  const zaloUrl = getZaloUrl(lead.phone);
  return (
    <motion.div variants={staggerItem} className="bg-card border rounded-2xl p-5 border-border shadow-sm hover:shadow-lg transition-all">
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => window.open(lead.profileUrl, '_blank')}>
          <img src={lead.avatar} className="w-12 h-12 rounded-full bg-secondary border border-border" alt={lead.name} />
          <div>
            <h3 className="text-sm font-bold flex items-center gap-1 hover:text-primary">{lead.name} <ExternalLink size={12} className="opacity-50" /></h3>
            <p className="text-[10px] text-muted-foreground uppercase font-mono">{lead.platformHandle}</p>
          </div>
        </div>
        <Badge className={lead.phone ? "bg-green-500/10 text-green-600" : "bg-blue-500/10 text-blue-500"}>
          {lead.phone ? '✅ 真实电话' : '🔎 待私信'}
        </Badge>
      </div>
      <div className="bg-secondary/30 rounded-xl p-3 mb-4 min-h-[80px] border border-border/10 text-sm italic">"{lead.postContent}"</div>
      <div className="flex gap-2">
        {lead.phone ? (
          <Button className="flex-1 h-10 bg-[#0068FF] hover:bg-[#0055D4] gap-2 text-xs text-white font-bold" onClick={() => window.open(zaloUrl!, '_blank')}><SiZalo size={16} /> 加 Zalo 联系</Button>
        ) : (
          <Button variant="outline" className="flex-1 h-10 gap-2 text-xs" onClick={() => window.open(lead.profileUrl, '_blank')}><MessageSquare size={14} /> 去私信要 Zalo</Button>
        )}
      </div>
    </motion.div>
  );
}
