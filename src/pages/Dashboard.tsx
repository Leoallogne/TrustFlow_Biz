import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { Debt, Category } from '../types';
import { DashboardStats } from '../components/DashboardStats';
import { DebtTable } from '../components/DebtTable';
import { DebtCards } from '../components/DebtCards';
import { DebtFormModal } from '../components/DebtFormModal';
import { RepaymentFormModal } from '../components/RepaymentFormModal';
import { Plus, Sparkles, LayoutGrid } from 'lucide-react';

export function Dashboard() {
  const [debts, setDebts] = useState<Debt[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState<string>('');
  
  const [isDebtModalOpen, setIsDebtModalOpen] = useState(false);
  const [editingDebt, setEditingDebt] = useState<Debt | null>(null);
  
  const [isRepaymentModalOpen, setIsRepaymentModalOpen] = useState(false);
  const [repayingDebt, setRepayingDebt] = useState<Debt | null>(null);

  const fetchData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user?.email) {
        setUserName(user.email.split('@')[0]);
      }

      const [debtsRes, categoriesRes] = await Promise.all([
        supabase.from('debts').select('*').order('created_at', { ascending: false }),
        supabase.from('categories').select('*').order('name')
      ]);

      if (debtsRes.error) throw debtsRes.error;
      if (categoriesRes.error) throw categoriesRes.error;

      setDebts(debtsRes.data || []);
      setCategories(categoriesRes.data || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this debt? All associated repayments will be lost.')) return;
    try {
      const { error } = await supabase.from('debts').delete().eq('id', id);
      if (error) throw error;
      fetchData();
    } catch (error) {
      console.error('Error deleting debt:', error);
      alert('Failed to delete debt');
    }
  };

  const handleEdit = (debt: Debt) => {
    setEditingDebt(debt);
    setIsDebtModalOpen(true);
  };

  const handlePay = (debt: Debt) => {
    setRepayingDebt(debt);
    setIsRepaymentModalOpen(true);
  };

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-primary/20 rounded-full animate-spin"></div>
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin absolute top-0 left-0"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-10 pb-10">
      {/* Premium Greeting Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 animate-fade-in">
        <div>
          <div className="inline-flex items-center px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-medium text-primary mb-4 shadow-[0_0_10px_rgba(139,92,246,0.15)]">
            <Sparkles className="w-3.5 h-3.5 mr-1.5" />
            Welcome back to your financial hub
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">
            Hello, <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-violet-300 capitalize">{userName || 'User'}</span>
          </h1>
          <p className="text-text-muted mt-2 text-lg">Here's what's happening with your debts today.</p>
        </div>
        
        <button
          onClick={() => {
            setEditingDebt(null);
            setIsDebtModalOpen(true);
          }}
          className="btn btn-primary group shadow-[0_0_20px_rgba(139,92,246,0.3)]"
        >
          <Plus className="w-5 h-5 mr-2 group-hover:rotate-90 transition-transform duration-300" />
          Add New Debt
        </button>
      </div>

      <div className="animate-fade-in delay-100">
        <DashboardStats debts={debts} />
      </div>

      <div className="animate-fade-in delay-200">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-white">Active Debts Overview</h2>
            <p className="text-text-muted text-xs mt-1">High-level summary of your liabilities</p>
          </div>
        </div>
        <DebtTable
          debts={debts}
          categories={categories}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onPay={handlePay}
        />
      </div>

      {debts.length > 0 && (
        <div className="animate-fade-in delay-300 pt-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <LayoutGrid className="w-5 h-5 text-primary" />
                Detailed Debt Cards
              </h2>
              <p className="text-text-muted text-xs mt-1">In-depth view of each individual debt with notes and progress</p>
            </div>
          </div>
          <DebtCards
            debts={debts}
            categories={categories}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onPay={handlePay}
          />
        </div>
      )}

      <DebtFormModal
        isOpen={isDebtModalOpen}
        onClose={() => setIsDebtModalOpen(false)}
        onSuccess={fetchData}
        debt={editingDebt}
        categories={categories}
      />

      <RepaymentFormModal
        isOpen={isRepaymentModalOpen}
        onClose={() => setIsRepaymentModalOpen(false)}
        onSuccess={fetchData}
        debt={repayingDebt}
      />
    </div>
  );
}

