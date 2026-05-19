import { useState, useEffect } from 'react';
import type { Debt, Category } from '../types';
import { X, Wallet, AlertCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface DebtFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  debt?: Debt | null;
  categories: Category[];
}

export function DebtFormModal({ isOpen, onClose, onSuccess, debt, categories }: DebtFormModalProps) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    amount: '',
    category_id: '',
    creditor_type: 'Aplikasi',
    due_date: '',
    notes: '',
  });

  useEffect(() => {
    if (debt) {
      setFormData({
        title: debt.title,
        amount: debt.amount.toString(),
        category_id: debt.category_id || '',
        creditor_type: debt.creditor_type,
        due_date: debt.due_date,
        notes: debt.notes || '',
      });
    } else {
      setFormData({
        title: '',
        amount: '',
        category_id: '',
        creditor_type: 'Aplikasi',
        due_date: '',
        notes: '',
      });
    }
  }, [debt, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const payload = {
        title: formData.title,
        amount: parseFloat(formData.amount),
        remaining_amount: debt ? debt.remaining_amount : parseFloat(formData.amount),
        category_id: formData.category_id || null,
        creditor_type: formData.creditor_type,
        due_date: formData.due_date,
        status: debt ? debt.status : 'Belum Bayar',
        notes: formData.notes,
        user_id: user.id,
      };

      if (debt) {
        const { error } = await supabase.from('debts').update(payload).eq('id', debt.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('debts').insert([payload]);
        if (error) throw error;
      }

      onSuccess();
      onClose();
    } catch (error) {
      console.error('Error saving debt:', error);
      alert('Failed to save debt');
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
      
      {/* Modal */}
      <div className="glass-card w-full max-w-md !p-0 overflow-hidden flex flex-col max-h-[90vh] relative z-10 animate-fade-in shadow-[0_0_50px_rgba(0,0,0,0.5)] border-white/10">
        <div className="flex justify-between items-center p-6 border-b border-white/10 bg-white/5">
          <div className="flex items-center">
            <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center mr-3 border border-primary/30">
              <Wallet className="w-4 h-4 text-primary" />
            </div>
            <h2 className="text-xl font-bold text-white">{debt ? 'Edit Debt' : 'Add New Debt'}</h2>
          </div>
          <button onClick={onClose} className="text-text-muted hover:text-white transition-colors bg-white/5 p-2 rounded-lg hover:bg-white/10">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto custom-scrollbar">
          <div>
            <label className="block text-sm font-medium text-text-muted mb-1.5">Title / Creditor Name</label>
            <input
              required
              type="text"
              className="input-field"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g. Pinjol X, Budi..."
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-text-muted mb-1.5">Amount (IDR)</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted">Rp</span>
              <input
                required
                type="number"
                min="1"
                step="1"
                className="input-field pl-10"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                placeholder="5000000"
                disabled={!!debt}
              />
            </div>
            {debt && <p className="text-xs text-amber-400 mt-2 flex items-center"><AlertCircle className="w-3 h-3 mr-1" /> Amount cannot be changed after creation.</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-text-muted mb-1.5">Category</label>
              <select
                className="input-field appearance-none"
                value={formData.category_id}
                onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
              >
                <option value="" className="bg-zinc-900">No Category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id} className="bg-zinc-900">{c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-text-muted mb-1.5">Creditor Type</label>
              <select
                required
                className="input-field appearance-none"
                value={formData.creditor_type}
                onChange={(e) => setFormData({ ...formData, creditor_type: e.target.value })}
              >
                <option value="Aplikasi" className="bg-zinc-900">Aplikasi</option>
                <option value="Perorangan" className="bg-zinc-900">Perorangan</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-text-muted mb-1.5">Due Date</label>
            <input
              required
              type="date"
              className="input-field"
              value={formData.due_date}
              onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-text-muted mb-1.5">Notes</label>
            <textarea
              className="input-field min-h-[100px] resize-none"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Additional notes..."
            />
          </div>

          <div className="pt-6 mt-6 border-t border-white/10 flex justify-end gap-3">
            <button type="button" onClick={onClose} className="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="btn btn-primary min-w-[120px]">
              {loading ? 'Saving...' : 'Save Debt'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

