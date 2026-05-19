import type { Debt, Category } from '../types';
import { formatCurrency, formatDate } from '../lib/utils';
import { Edit2, Trash2, Wallet, AlertCircle, Sparkles } from 'lucide-react';
import { isBefore, parseISO } from 'date-fns';

interface DebtTableProps {
  debts: Debt[];
  categories: Category[];
  onEdit: (debt: Debt) => void;
  onDelete: (id: string) => void;
  onPay: (debt: Debt) => void;
}

export function DebtTable({ debts, categories, onEdit, onDelete, onPay }: DebtTableProps) {
  const getCategoryName = (id: string | null) => {
    if (!id) return 'No Category';
    return categories.find(c => c.id === id)?.name || 'Unknown';
  };

  const getStatusBadge = (status: string, dueDate: string) => {
    if (status === 'Lunas') {
      return (
        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 shadow-[0_0_10px_rgba(16,185,129,0.2)]">
          <Sparkles className="w-3 h-3 mr-1" />
          Lunas
        </span>
      );
    }
    
    const isOverdue = isBefore(parseISO(dueDate), new Date());
    if (isOverdue) {
      return (
        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-rose-500/20 text-rose-400 border border-rose-500/30 shadow-[0_0_10px_rgba(244,63,94,0.2)]">
          <AlertCircle className="w-3 h-3 mr-1" />
          Overdue
        </span>
      );
    }
    
    if (status === 'Dicicil') {
      return (
        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-400 border border-amber-500/30 shadow-[0_0_10px_rgba(245,158,11,0.2)]">
          Dicicil
        </span>
      );
    }
    
    return (
      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-white/5 text-text-muted border border-white/10">
        Belum Bayar
      </span>
    );
  };

  return (
    <div className="glass-card overflow-hidden !p-0">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm whitespace-nowrap">
          <thead className="bg-black/40 border-b border-border text-text-muted uppercase text-xs font-bold tracking-wider">
            <tr>
              <th className="px-6 py-5">Title / Creditor</th>
              <th className="px-6 py-5">Category</th>
              <th className="px-6 py-5">Amount</th>
              <th className="px-6 py-5">Remaining</th>
              <th className="px-6 py-5">Due Date</th>
              <th className="px-6 py-5">Status</th>
              <th className="px-6 py-5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/50">
            {debts.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-12 text-center">
                  <div className="flex flex-col items-center justify-center text-text-muted">
                    <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-3 border border-white/10">
                      <Sparkles className="w-8 h-8 text-primary/50" />
                    </div>
                    <p className="text-lg font-medium text-white">No debts recorded yet</p>
                    <p className="text-sm mt-1">You are completely debt-free right now!</p>
                  </div>
                </td>
              </tr>
            ) : (
              debts.map((debt) => (
                <tr key={debt.id} className="hover:bg-white/5 transition-colors duration-200 group">
                  <td className="px-6 py-4">
                    <div className="font-semibold text-white group-hover:text-primary transition-colors">{debt.title}</div>
                    <div className="text-xs text-text-muted mt-1">{debt.creditor_type}</div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium bg-primary/10 text-primary border border-primary/20">
                      {getCategoryName(debt.category_id)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-text-muted font-medium">{formatCurrency(debt.amount)}</td>
                  <td className="px-6 py-4 font-bold text-white drop-shadow-md">{formatCurrency(debt.remaining_amount)}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 text-text-muted">
                      {formatDate(debt.due_date)}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    {getStatusBadge(debt.status, debt.due_date)}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2 opacity-70 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => onPay(debt)}
                        disabled={debt.status === 'Lunas'}
                        className="p-2.5 text-emerald-400 hover:bg-emerald-400/20 rounded-xl transition-all disabled:opacity-30 disabled:hover:bg-transparent border border-transparent hover:border-emerald-400/30"
                        title="Add Repayment"
                      >
                        <Wallet className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onEdit(debt)}
                        className="p-2.5 text-primary hover:bg-primary/20 rounded-xl transition-all border border-transparent hover:border-primary/30"
                        title="Edit Debt"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onDelete(debt.id)}
                        className="p-2.5 text-rose-400 hover:bg-rose-400/20 rounded-xl transition-all border border-transparent hover:border-rose-400/30"
                        title="Delete Debt"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

