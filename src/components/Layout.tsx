import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Flame, Search, BarChart2, Bookmark, Settings, Bell,
  ChevronLeft, ChevronRight, Radio, Zap
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { springPresets } from '@/lib/motion';

interface NavItem {
  icon: React.ReactNode;
  label: string;
  tab: string;
  badge?: number;
}

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  onTabChange: (tab: string) => void;
  liveCount: number;
}

const NAV_ITEMS: NavItem[] = [
  { icon: <Zap className="w-5 h-5" />,       label: '实时捕捉', tab: 'search',    badge: 0 },
  { icon: <BarChart2 className="w-5 h-5" />,  label: '数据分析', tab: 'analytics' },
  { icon: <Bookmark className="w-5 h-5" />,   label: '已收藏',   tab: 'bookmarks' },
  { icon: <Settings className="w-5 h-5" />,   label: '关键词设置', tab: 'settings' },
];

export function Layout({ children, activeTab, onTabChange, liveCount }: LayoutProps) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Sidebar */}
      <motion.aside
        animate={{ width: collapsed ? 64 : 220 }}
        transition={springPresets.gentle}
        className="flex flex-col h-full bg-sidebar border-r border-sidebar-border relative z-20 flex-shrink-0"
        style={{ boxShadow: '2px 0 12px rgba(0,0,0,0.15)' }}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-4 py-4 border-b border-sidebar-border">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center flex-shrink-0"
            style={{ boxShadow: '0 4px 12px color-mix(in srgb, var(--primary) 40%, transparent)' }}>
            <Flame className="w-4 h-4 text-primary-foreground" />
          </div>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="overflow-hidden"
            >
              <p className="text-sm font-bold text-sidebar-foreground leading-tight">火锅雷达</p>
              <p className="text-xs text-muted-foreground">Hotpot Lead Hunter</p>
            </motion.div>
          )}
        </div>

        {/* Live indicator */}
        <div className="px-3 py-2">
          <div className={cn(
            "flex items-center gap-2 rounded-lg px-3 py-2",
            "bg-primary/10 border border-primary/20"
          )}>
            <Radio className="w-3.5 h-3.5 text-primary animate-pulse flex-shrink-0" />
            {!collapsed && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-2 overflow-hidden">
                <span className="text-xs text-primary font-medium">实时监控</span>
                {liveCount > 0 && (
                  <Badge className="bg-primary text-primary-foreground text-xs px-1.5 py-0 h-4">
                    +{liveCount}
                  </Badge>
                )}
              </motion.div>
            )}
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-2 py-2 space-y-1">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.tab}
              onClick={() => onTabChange(item.tab)}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 text-left",
                activeTab === item.tab
                  ? "bg-sidebar-accent text-sidebar-primary font-medium"
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
              )}
            >
              <span className="flex-shrink-0">{item.icon}</span>
              {!collapsed && (
                <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-sm overflow-hidden whitespace-nowrap">
                  {item.label}
                </motion.span>
              )}
              {!collapsed && item.badge !== undefined && item.badge > 0 && (
                <Badge className="ml-auto bg-primary text-primary-foreground text-xs px-1.5">{item.badge}</Badge>
              )}
            </button>
          ))}
        </nav>

        {/* Collapse button */}
        <div className="p-3 border-t border-sidebar-border">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setCollapsed(!collapsed)}
            className="w-full h-8 text-muted-foreground hover:text-foreground justify-center"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : (
              <><ChevronLeft className="w-4 h-4 mr-1" /><span className="text-xs">收起</span></>
            )}
          </Button>
        </div>
      </motion.aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar */}
        <header className="flex items-center justify-between px-6 py-3 border-b border-border bg-background/80 flex-shrink-0">
          <div className="flex items-center gap-3">
            <Flame className="w-5 h-5 text-primary" />
            <div>
              <h1 className="text-sm font-bold text-foreground">胡志明市火锅客户捕捉系统</h1>
              <p className="text-xs text-muted-foreground">Hệ thống Radar Khách Hàng Lẩu – TP.HCM</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground bg-secondary px-3 py-1.5 rounded-full">
              <Radio className="w-3 h-3 text-primary animate-pulse" />
              <span>监控中 · TP.HCM</span>
            </div>
            <Button variant="ghost" size="icon" className="h-8 w-8 relative">
              <Bell className="w-4 h-4" />
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-primary" />
            </Button>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-auto p-6">
          {children}
        </main>
      </div>
    </div>
  );
}

export function SectionTitle({ icon, title, subtitle }: { icon: React.ReactNode; title: string; subtitle?: string }) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <div className="p-2 rounded-lg bg-primary/10 text-primary">{icon}</div>
      <div>
        <h2 className="text-base font-semibold text-foreground">{title}</h2>
        {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
      </div>
    </div>
  );
}
