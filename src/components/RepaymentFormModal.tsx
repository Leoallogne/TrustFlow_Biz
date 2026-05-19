import { useState } from 'react';
import type { Debt } from '../types';
import { X, CreditCard } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { formatCurrency } from '../lib/utils';

interface RepaymentFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  debt: Debt | null;
}

export function RepaymentFormModal({ isOpen, onClose, onSuccess, debt }: RepaymentFormModalProps) {
  const [loading, setLoading] = useState(false);
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');

  if (!isOpen || !debt) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const amountPaid = parseFloat(amount);
    
    if (amountPaid <= 0 || amountPaid > debt.remaining_amount) {
      alert('Invalid amount. Must be greater than 0 and less than or equal to remaining amount.');
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.from('repayments').insert([{
        debt_id: debt.id,
        amount_paid: amountPaid,
        payment_date: date,
        notes: notes,
      }]);

      if (error) throw error;

      onSuccess();
      onClose();
      setAmount('');
      setNotes('');
    } catch (error) {
      console.error('Error saving repayment:', error);
      alert('Failed to save repayment');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />
      
      <div className="glass-card w-full max-w-md !p-0 overflow-hidden flex flex-col relative z-10 animate-fade-in shadow-[0_0_50px_rgba(16,185,129,0.15)] border-emerald-500/20">
        <div className="flex justify-between items-center p-6 border-b border-white/10 bg-white/5">
          <div className="flex items-center">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center mr-3 border border-emerald-500/30">
              <CreditCard className="w-4 h-4 text-emerald-400" />
            </div>
            <h2 className="text-xl font-bold text-white">Record Repayment</h2>
          </div>
          <button onClick={onClose} className="text-text-muted hover:text-white transition-colors bg-white/5 p-2 rounded-lg hover:bg-white/10">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="bg-emerald-500/10 border border-emerald-500/20 p-5 rounded-xl mb-2 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2"></div>
            <p className="text-sm text-text-muted mb-1">Paying off debt:</p>
            <p className="font-bold text-white text-lg mb-3">{debt.title}</p>
            <div className="flex justify-between items-end border-t border-emerald-500/20 pt-3">
              <p className="text-xs text-emerald-400/80 uppercase tracking-wider font-semibold">Remaining Balance</p>
              <p className="font-bold text-emerald-400 text-xl drop-shadow-[0_0_8px_rgba(16,185,129,0.5)]">{formatCurrency(debt.remaining_amount)}</p>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-text-muted mb-1.5">Payment Amount (IDR)</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted">Rp</span>
              <input
                required
                type="number"
                min="1"
                max={debt.remaining_amount}
                step="1"
                className="input-field pl-10 focus:border-emerald-500/50 focus:ring-emerald-500/50"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder={`Max: ${debt.remaining_amount}`}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-text-muted mb-1.5">Payment Date</label>
            <input
              required
              type="date"
              className="input-field focus:border-emerald-500/50 focus:ring-emerald-500/50"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-text-muted mb-1.5">Notes (Optional)</label>
            <textarea
              className="input-field min-h-[80px] resize-none focus:border-emerald-500/50 focus:ring-emerald-500/50"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="E.g. Bank transfer receipt #12345"
            />
          </div>

          <div className="pt-6 mt-2 flex justify-end gap-3">
            <button type="button" onClick={onClose} className="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="btn btn-success min-w-[120px]">
              {loading ? 'Processing...' : 'Confirm Pay'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
