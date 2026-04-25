import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { motion } from 'framer-motion';
import { TrendingUp, BarChart2, PieChart as PieIcon, MapPin } from 'lucide-react';
import { fadeInUp } from '@/lib/motion';
import { PLATFORM_STATS, DISTRICT_STATS, TREND_DATA } from '@/data/index';

// ===================== Trend Chart =====================
export function TrendChart() {
  return (
    <motion.div variants={fadeInUp} className="bg-card border border-border rounded-xl p-4"
      style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
      <div className="flex items-center gap-2 mb-4">
        <TrendingUp className="w-4 h-4 text-primary" />
        <h3 className="text-sm font-semibold text-foreground">今日实时线索趋势</h3>
        <span className="ml-auto text-xs text-muted-foreground">过去24小时</span>
      </div>
      <ResponsiveContainer width="100%" height={160}>
        <AreaChart data={TREND_DATA} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
          <defs>
            <linearGradient id="leadGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%"  stopColor="var(--primary)" stopOpacity={0.35} />
              <stop offset="95%" stopColor="var(--primary)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
          <XAxis
            dataKey="time"
            tick={{ fontSize: 10, fill: 'var(--muted-foreground)' }}
            tickLine={false}
            axisLine={false}
            interval={2}
          />
          <YAxis
            tick={{ fontSize: 10, fill: 'var(--muted-foreground)' }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip
            contentStyle={{
              background: 'var(--card)',
              border: '1px solid var(--border)',
              borderRadius: 8,
              fontSize: 12,
              color: 'var(--foreground)',
            }}
            labelStyle={{ color: 'var(--muted-foreground)', marginBottom: 4 }}
            formatter={(v: number) => [v + ' 条', '线索数']}
          />
          <Area
            type="monotone"
            dataKey="leads"
            stroke="var(--primary)"
            strokeWidth={2}
            fill="url(#leadGrad)"
            dot={false}
            activeDot={{ r: 4, strokeWidth: 0 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </motion.div>
  );
}

// ===================== Platform Distribution =====================
const RADIAN = Math.PI / 180;
function renderCustomLabel({ cx, cy, midAngle, innerRadius, outerRadius, percent }: {
  cx: number; cy: number; midAngle: number;
  innerRadius: number; outerRadius: number; percent: number;
}) {
  if (percent < 0.08) return null;
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);
  return (
    <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize={11} fontWeight={600}>
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
}

export function PlatformChart() {
  return (
    <motion.div variants={fadeInUp} className="bg-card border border-border rounded-xl p-4"
      style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
      <div className="flex items-center gap-2 mb-3">
        <PieIcon className="w-4 h-4 text-primary" />
        <h3 className="text-sm font-semibold text-foreground">平台分布</h3>
      </div>
      <div className="flex items-center gap-4">
        <ResponsiveContainer width={120} height={120}>
          <PieChart>
            <Pie
              data={PLATFORM_STATS}
              cx="50%"
              cy="50%"
              innerRadius={28}
              outerRadius={55}
              dataKey="count"
              labelLine={false}
              label={renderCustomLabel}
            >
              {PLATFORM_STATS.map((entry, i) => (
                <Cell key={i} fill={entry.color} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="flex-1 space-y-1.5">
          {PLATFORM_STATS.map(p => (
            <div key={p.platform} className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: p.color }} />
              <span className="text-xs text-muted-foreground flex-1">{p.platform}</span>
              <span className="text-xs font-semibold font-mono text-foreground">{p.count}</span>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

// ===================== District Bar Chart =====================
export function DistrictChart() {
  return (
    <motion.div variants={fadeInUp} className="bg-card border border-border rounded-xl p-4"
      style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
      <div className="flex items-center gap-2 mb-3">
        <MapPin className="w-4 h-4 text-primary" />
        <h3 className="text-sm font-semibold text-foreground">地区分布 (TP.HCM)</h3>
      </div>
      <ResponsiveContainer width="100%" height={200}>
        <BarChart
          data={DISTRICT_STATS}
          layout="vertical"
          margin={{ top: 0, right: 20, bottom: 0, left: 8 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
          <XAxis
            type="number"
            tick={{ fontSize: 10, fill: 'var(--muted-foreground)' }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            type="category"
            dataKey="district"
            tick={{ fontSize: 10, fill: 'var(--muted-foreground)' }}
            tickLine={false}
            axisLine={false}
            width={68}
          />
          <Tooltip
            contentStyle={{
              background: 'var(--card)',
              border: '1px solid var(--border)',
              borderRadius: 8,
              fontSize: 12,
              color: 'var(--foreground)',
            }}
            formatter={(v: number) => [v + ' 条', '线索数']}
          />
          <Bar dataKey="count" fill="var(--primary)" radius={[0, 4, 4, 0]} maxBarSize={12} />
        </BarChart>
      </ResponsiveContainer>
    </motion.div>
  );
}

// ===================== Intent Breakdown =====================
export function IntentBreakdownChart({ hot, warm, cool }: { hot: number; warm: number; cool: number }) {
  const total = hot + warm + cool || 1;
  const bars = [
    { label: '🔥 高意向', value: hot,  pct: hot/total,  color: '#ef4444' },
    { label: '♨️ 中意向', value: warm, pct: warm/total, color: '#f59e0b' },
    { label: '💧 低意向', value: cool, pct: cool/total, color: '#3b82f6' },
  ];

  return (
    <motion.div variants={fadeInUp} className="bg-card border border-border rounded-xl p-4"
      style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
      <div className="flex items-center gap-2 mb-3">
        <BarChart2 className="w-4 h-4 text-primary" />
        <h3 className="text-sm font-semibold text-foreground">意向层级分布</h3>
      </div>
      <div className="space-y-3">
        {bars.map(b => (
          <div key={b.label}>
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-muted-foreground">{b.label}</span>
              <span className="text-xs font-semibold font-mono text-foreground">{b.value} 人 ({(b.pct * 100).toFixed(0)}%)</span>
            </div>
            <div className="h-2 rounded-full bg-secondary overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${b.pct * 100}%` }}
                transition={{ duration: 0.8, ease: 'easeOut', delay: 0.2 }}
                className="h-full rounded-full"
                style={{ background: b.color }}
              />
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
