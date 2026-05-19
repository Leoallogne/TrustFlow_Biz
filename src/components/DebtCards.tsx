import { useState } from 'react';
import type { Debt, Category } from '../types';
import { formatCurrency, formatDate, cn } from '../lib/utils';
import { Edit2, Trash2, Wallet, AlertCircle, Sparkles, FileText, CalendarDays, Building2, UserCircle2, Tag } from 'lucide-react';
import { isBefore, parseISO } from 'date-fns';

interface DebtCardsProps {
  debts: Debt[];
  categories: Category[];
  onEdit: (debt: Debt) => void;
  onDelete: (id: string) => void;
  onPay: (debt: Debt) => void;
}

export function DebtCards({ debts, categories, onEdit, onDelete, onPay }: DebtCardsProps) {
  const [activeCategory, setActiveCategory] = useState<string>('all');

  const getCategoryName = (id: string | null) => {
    if (!id) return 'No Category';
    return categories.find(c => c.id === id)?.name || 'Unknown';
  };

  const getStatusColor = (status: string, dueDate: string) => {
    if (status === 'Lunas') return 'from-emerald-500/20 to-emerald-500/5 text-emerald-400 border-emerald-500/30';
    const isOverdue = isBefore(parseISO(dueDate), new Date());
    if (isOverdue) return 'from-rose-500/20 to-rose-500/5 text-rose-400 border-rose-500/30';
    if (status === 'Dicicil') return 'from-amber-500/20 to-amber-500/5 text-amber-400 border-amber-500/30';
    return 'from-white/10 to-transparent text-text-muted border-white/10';
  };

  const filteredDebts = activeCategory === 'all' 
    ? debts 
    : activeCategory === 'uncategorized'
      ? debts.filter(d => !d.category_id)
      : debts.filter(d => d.category_id === activeCategory);

  if (debts.length === 0) return null;

  return (
    <div className="space-y-6">
      {/* Category Tabs */}
      <div className="flex flex-wrap gap-2 animate-fade-in delay-300">
        <button
          onClick={() => setActiveCategory('all')}
          className={cn(
            "px-4 py-1.5 rounded-full text-xs font-semibold transition-all duration-300 border",
            activeCategory === 'all' 
              ? "bg-primary/20 text-primary border-primary/40 shadow-[0_0_15px_rgba(139,92,246,0.2)]" 
              : "bg-white/5 text-text-muted border-white/10 hover:bg-white/10 hover:text-white"
          )}
        >
          All Debts
        </button>
        {categories.map(c => (
          <button
            key={c.id}
            onClick={() => setActiveCategory(c.id)}
            className={cn(
              "px-4 py-1.5 rounded-full text-xs font-semibold transition-all duration-300 border",
              activeCategory === c.id 
                ? "bg-primary/20 text-primary border-primary/40 shadow-[0_0_15px_rgba(139,92,246,0.2)]" 
                : "bg-white/5 text-text-muted border-white/10 hover:bg-white/10 hover:text-white"
            )}
          >
            {c.name}
          </button>
        ))}
        {debts.some(d => !d.category_id) && (
          <button
            onClick={() => setActiveCategory('uncategorized')}
            className={cn(
              "px-4 py-1.5 rounded-full text-xs font-semibold transition-all duration-300 border",
              activeCategory === 'uncategorized' 
                ? "bg-primary/20 text-primary border-primary/40 shadow-[0_0_15px_rgba(139,92,246,0.2)]" 
                : "bg-white/5 text-text-muted border-white/10 hover:bg-white/10 hover:text-white"
            )}
          >
            Uncategorized
          </button>
        )}
      </div>

      {/* Cards Grid */}
      {filteredDebts.length === 0 ? (
        <div className="glass-panel p-8 text-center animate-fade-in">
          <Tag className="w-10 h-10 mx-auto text-text-muted mb-3 opacity-50" />
          <p className="text-text-muted text-sm">No debts found in this category.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredDebts.map((debt, index) => {
            const isOverdue = isBefore(parseISO(debt.due_date), new Date()) && debt.status !== 'Lunas';
            const paidAmount = debt.amount - debt.remaining_amount;
            const progressPercent = debt.amount > 0 ? (paidAmount / debt.amount) * 100 : 0;
            
            return (
              <div 
                key={debt.id} 
                className="glass-card flex flex-col justify-between overflow-hidden relative group animate-fade-in hover:-translate-y-1 transition-transform duration-300"
                style={{ animationDelay: `${Math.min(index * 50, 500)}ms` }}
              >
                {/* Background glow based on status */}
                <div className={cn(
                  "absolute top-0 left-0 w-full h-1 bg-gradient-to-r",
                  debt.status === 'Lunas' ? "from-emerald-500 to-emerald-300" :
                  isOverdue ? "from-rose-500 to-rose-300" :
                  debt.status === 'Dicicil' ? "from-amber-500 to-amber-300" :
                  "from-primary to-violet-300"
                )} />

                <div className="p-4 pb-3">
                  <div className="flex justify-between items-start mb-3 gap-2">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-base font-bold text-white group-hover:text-primary transition-colors truncate">{debt.title}</h3>
                      <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                        <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-white/10 text-text-muted border border-white/5 whitespace-nowrap">
                          {debt.creditor_type === 'Aplikasi' ? <Building2 className="w-2.5 h-2.5 mr-1" /> : <UserCircle2 className="w-2.5 h-2.5 mr-1" />}
                          {debt.creditor_type}
                        </span>
                        <span className="text-[10px] font-medium text-primary bg-primary/10 px-1.5 py-0.5 rounded border border-primary/20 truncate max-w-[80px]">
                          {getCategoryName(debt.category_id)}
                        </span>
                      </div>
                    </div>
                    
                    {/* Status Badge */}
                    <div className={cn("px-2 py-0.5 rounded border bg-gradient-to-br shadow-sm flex items-center shrink-0 whitespace-nowrap", 
                      getStatusColor(debt.status, debt.due_date),
                      "text-[10px] font-bold"
                    )}>
                      {debt.status === 'Lunas' && <Sparkles className="w-2.5 h-2.5 mr-1" />}
                      {isOverdue && debt.status !== 'Lunas' && <AlertCircle className="w-2.5 h-2.5 mr-1" />}
                      {debt.status}
                    </div>
                  </div>

                  {/* Amount Info */}
                  <div className="mt-4 mb-3">
                    <div className="flex flex-col gap-0.5 mb-1">
                      <span className="text-[10px] text-text-muted uppercase tracking-wider font-semibold">Remaining</span>
                      <span className="text-lg font-black text-white drop-shadow-md truncate">{formatCurrency(debt.remaining_amount)}</span>
                    </div>
                    <div className="flex justify-between items-center text-[10px] text-text-muted mb-1.5">
                      <span className="truncate mr-2">of {formatCurrency(debt.amount)}</span>
                      <span className="shrink-0 font-medium">{progressPercent.toFixed(0)}% Paid</span>
                    </div>
                    
                    {/* Progress Bar */}
                    <div className="w-full h-1.5 bg-black/40 rounded-full overflow-hidden border border-white/5">
                      <div 
                        className={cn(
                          "h-full rounded-full transition-all duration-1000",
                          debt.status === 'Lunas' ? "bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.8)]" : 
                          "bg-gradient-to-r from-primary to-violet-400 shadow-[0_0_10px_rgba(139,92,246,0.5)]"
                        )}
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                  </div>

                  {/* Details grid */}
                  <div className="grid grid-cols-1 gap-2 mt-3 p-2.5 rounded-lg bg-black/20 border border-white/5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-text-muted">
                        <CalendarDays className={cn("w-3 h-3", isOverdue && debt.status !== 'Lunas' ? "text-rose-400" : "")} />
                        <span className="text-[10px] uppercase tracking-wider font-semibold">Due Date</span>
                      </div>
                      <span className={cn("text-[11px] font-medium", isOverdue && debt.status !== 'Lunas' ? "text-rose-400 font-bold" : "text-white")}>
                        {formatDate(debt.due_date)}
                      </span>
                    </div>
                    {debt.notes && (
                      <div className="pt-2 mt-1 border-t border-white/5">
                        <div className="flex items-center gap-1.5 mb-0.5 text-text-muted">
                          <FileText className="w-3 h-3" />
                          <span className="text-[10px] uppercase tracking-wider font-semibold">Notes</span>
                        </div>
                        <p className="text-[10px] text-white/80 italic line-clamp-2 leading-relaxed ml-4">"{debt.notes}"</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Action Buttons Footer */}
                <div className="p-2.5 border-t border-white/10 bg-white/5 flex gap-1.5 justify-end opacity-90 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => onPay(debt)}
                    disabled={debt.status === 'Lunas'}
                    className="flex-1 flex items-center justify-center gap-1.5 py-1.5 text-[11px] font-semibold rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20 hover:border-emerald-500/40 transition-all disabled:opacity-30 disabled:grayscale"
                  >
                    <Wallet className="w-3.5 h-3.5" />
                    Pay
                  </button>
                  <button
                    onClick={() => onEdit(debt)}
                    className="p-1.5 flex items-center justify-center rounded-md bg-primary/10 text-primary border border-primary/20 hover:bg-primary/20 hover:border-primary/40 transition-all"
                    title="Edit Debt"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => onDelete(debt.id)}
                    className="p-1.5 flex items-center justify-center rounded-md bg-rose-500/10 text-rose-400 border border-rose-500/20 hover:bg-rose-500/20 hover:border-rose-500/40 transition-all"
                    title="Delete Debt"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
