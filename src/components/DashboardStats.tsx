import type { Debt } from '../types';
import { formatCurrency } from '../lib/utils';
import { TrendingUp, AlertCircle, Building2, UserCircle2, CheckCircle2 } from 'lucide-react';
import { isBefore, isWithinInterval, addDays, parseISO } from 'date-fns';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from 'recharts';

interface DashboardStatsProps {
  debts: Debt[];
}

export function DashboardStats({ debts }: DashboardStatsProps) {
  const activeDebts = debts.filter(d => d.status !== 'Lunas');
  const totalActive = activeDebts.reduce((sum, d) => sum + d.remaining_amount, 0);
  const totalOriginal = debts.reduce((sum, d) => sum + d.amount, 0);
  const totalPaid = totalOriginal - totalActive;
  const progressPercent = totalOriginal > 0 ? (totalPaid / totalOriginal) * 100 : 0;
  
  const fromAplikasi = activeDebts
    .filter(d => d.creditor_type === 'Aplikasi')
    .reduce((sum, d) => sum + d.remaining_amount, 0);
    
  const fromPerorangan = activeDebts
    .filter(d => d.creditor_type === 'Perorangan')
    .reduce((sum, d) => sum + d.remaining_amount, 0);

  const today = new Date();
  const next7Days = addDays(today, 7);
  
  const upcomingOrOverdue = activeDebts.filter(d => {
    const dueDate = parseISO(d.due_date);
    return isBefore(dueDate, today) || isWithinInterval(dueDate, { start: today, end: next7Days });
  }).length;

  // Mock data for the chart based on active debts due dates
  const sortedDebts = [...activeDebts].sort((a, b) => parseISO(a.due_date).getTime() - parseISO(b.due_date).getTime());
  
  let cumulativeAmount = totalActive;
  const chartData = sortedDebts.map(d => {
    cumulativeAmount -= d.remaining_amount;
    return {
      name: new Date(d.due_date).toLocaleDateString('id-ID', { month: 'short', day: 'numeric' }),
      amount: Math.max(cumulativeAmount, 0)
    };
  });

  if (chartData.length === 0) {
    chartData.push({ name: 'Today', amount: 0 }, { name: 'Next', amount: 0 });
  }

  const stats = [
    {
      name: 'Total Active Debt',
      value: formatCurrency(totalActive),
      icon: TrendingUp,
      color: 'text-rose-400',
      glow: 'shadow-[0_0_20px_rgba(244,63,94,0.3)]',
      bgColor: 'bg-rose-500/10 border-rose-500/20',
    },
    {
      name: 'From Aplikasi',
      value: formatCurrency(fromAplikasi),
      icon: Building2,
      color: 'text-violet-400',
      glow: 'shadow-[0_0_20px_rgba(139,92,246,0.3)]',
      bgColor: 'bg-violet-500/10 border-violet-500/20',
    },
    {
      name: 'From Perorangan',
      value: formatCurrency(fromPerorangan),
      icon: UserCircle2,
      color: 'text-amber-400',
      glow: 'shadow-[0_0_20px_rgba(245,158,11,0.3)]',
      bgColor: 'bg-amber-500/10 border-amber-500/20',
    },
    {
      name: 'Upcoming/Overdue',
      value: upcomingOrOverdue.toString(),
      icon: AlertCircle,
      color: 'text-orange-400',
      glow: 'shadow-[0_0_20px_rgba(251,146,60,0.3)]',
      bgColor: 'bg-orange-500/10 border-orange-500/20',
    },
  ];

  return (
    <div className="space-y-4">
      {/* Top Stats Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((item, index) => (
          <div key={item.name} className={`glass-card p-4 flex items-center animate-fade-in delay-${index * 100} group hover:-translate-y-1 transition-transform duration-300`}>
            <div className={`p-3 rounded-xl border ${item.bgColor} ${item.glow} transition-all duration-300 group-hover:scale-110 shrink-0`}>
              <item.icon className={`h-5 w-5 ${item.color}`} />
            </div>
            <div className="ml-4 min-w-0">
              <p className="text-xs font-medium text-text-muted truncate">{item.name}</p>
              <p className="text-lg font-bold text-white mt-0.5 drop-shadow-md truncate" title={item.value}>{item.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Analytics Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 animate-fade-in delay-300">
        
        {/* Progress Card */}
        <div className="glass-card p-5 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center">
              <CheckCircle2 className="w-4 h-4 mr-1.5 text-emerald-400" />
              Repayment Progress
            </h3>
            <p className="text-[11px] text-text-muted mt-1">Overall journey to debt-free</p>
          </div>
          
          <div className="mt-6">
            <div className="flex justify-between items-end mb-2">
              <div className="flex items-baseline gap-1">
                <span className="text-xl font-black text-emerald-400 drop-shadow-[0_0_10px_rgba(16,185,129,0.5)]">
                  {progressPercent.toFixed(1)}%
                </span>
                <span className="text-[10px] uppercase font-bold tracking-wider text-text-muted">Paid</span>
              </div>
              <div className="text-right">
                <p className="text-[11px] font-bold text-white truncate max-w-[100px]">{formatCurrency(totalPaid)}</p>
                <p className="text-[9px] text-text-muted truncate max-w-[100px]">of {formatCurrency(totalOriginal)}</p>
              </div>
            </div>
            
            {/* Beautiful Progress Bar */}
            <div className="w-full h-2 bg-black/40 rounded-full overflow-hidden border border-white/5 relative">
              <div 
                className="h-full bg-gradient-to-r from-emerald-500 to-emerald-300 rounded-full shadow-[0_0_15px_rgba(16,185,129,0.8)] relative"
                style={{ width: `${progressPercent}%`, transition: 'width 1s cubic-bezier(0.4, 0, 0.2, 1)' }}
              >
                <div className="absolute top-0 right-0 bottom-0 w-10 bg-gradient-to-r from-transparent to-white/30" />
              </div>
            </div>
          </div>
        </div>

        {/* Chart Card */}
        <div className="glass-card p-5 lg:col-span-2">
          <h3 className="text-sm font-bold text-white mb-4">Estimated Debt Projection <span className="text-text-muted font-normal text-[11px]">(Based on Due Dates)</span></h3>
          <div className="h-[120px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 5, right: 5, left: 5, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.5}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#94a3b8', fontSize: 10 }} 
                  dy={5}
                />
                <YAxis hide />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(24, 24, 27, 0.9)', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px', color: '#fff', padding: '8px' }}
                  itemStyle={{ color: '#8b5cf6', fontSize: '12px', fontWeight: 'bold' }}
                  formatter={(value: any) => [formatCurrency(value as number), 'Remaining']}
                  labelStyle={{ color: '#94a3b8', fontSize: '10px', marginBottom: '2px' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="amount" 
                  stroke="#8b5cf6" 
                  strokeWidth={2}
                  fillOpacity={1} 
                  fill="url(#colorAmount)" 
                  activeDot={{ r: 4, fill: '#8b5cf6', stroke: '#fff', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
