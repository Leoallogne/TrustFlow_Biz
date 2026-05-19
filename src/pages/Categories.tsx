import { useState, useEffect } from 'react';
import type { Category } from '../types';
import { supabase } from '../lib/supabase';
import { Plus, Edit2, Trash2, X, Tags, Sparkles } from 'lucide-react';
import { formatDate } from '../lib/utils';

export function Categories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  const [formData, setFormData] = useState({ name: '', description: '' });
  const [saving, setSaving] = useState(false);

  const fetchCategories = async () => {
    try {
      const { data, error } = await supabase.from('categories').select('*').order('name');
      if (error) throw error;
      setCategories(data || []);
    } catch (error) {
      console.error('Error fetching categories:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure? Debts in this category will become uncategorized.')) return;
    try {
      const { error } = await supabase.from('categories').delete().eq('id', id);
      if (error) throw error;
      fetchCategories();
    } catch (error) {
      console.error('Error deleting category:', error);
      alert('Failed to delete category');
    }
  };

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setFormData({ name: category.name, description: category.description || '' });
    setIsModalOpen(true);
  };

  const openNew = () => {
    setEditingCategory(null);
    setFormData({ name: '', description: '' });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const payload = {
        name: formData.name,
        description: formData.description,
        user_id: user.id,
      };

      if (editingCategory) {
        const { error } = await supabase.from('categories').update(payload).eq('id', editingCategory.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('categories').insert([payload]);
        if (error) throw error;
      }

      fetchCategories();
      setIsModalOpen(false);
    } catch (error) {
      console.error('Error saving category:', error);
      alert('Failed to save category');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8 pb-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 animate-fade-in">
        <div>
          <div className="inline-flex items-center px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-xs font-medium text-primary mb-4 shadow-[0_0_10px_rgba(139,92,246,0.2)]">
            <Tags className="w-3.5 h-3.5 mr-1.5" />
            Taxonomy & Labels
          </div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">
            Category Management
          </h1>
          <p className="text-text-muted mt-2 text-sm">Organize your financial tracking with custom tags.</p>
        </div>
        <button onClick={openNew} className="btn btn-primary group shadow-[0_0_20px_rgba(139,92,246,0.3)]">
          <Plus className="w-5 h-5 mr-2 group-hover:rotate-90 transition-transform duration-300" />
          Add Category
        </button>
      </div>

      <div className="glass-card !p-0 overflow-hidden animate-fade-in delay-100">
        {loading ? (
          <div className="p-12 flex flex-col items-center justify-center text-primary/50">
             <div className="w-10 h-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin mb-4"></div>
             <p>Loading categories...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-black/40 border-b border-white/5 text-text-muted uppercase text-xs font-bold tracking-wider">
                <tr>
                  <th className="px-6 py-5">Name</th>
                  <th className="px-6 py-5">Description</th>
                  <th className="px-6 py-5">Created At</th>
                  <th className="px-6 py-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {categories.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center">
                      <div className="flex flex-col items-center justify-center text-text-muted">
                        <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-3 border border-white/10">
                          <Sparkles className="w-8 h-8 text-primary/50" />
                        </div>
                        <p className="text-lg font-medium text-white">No categories found</p>
                        <p className="text-sm mt-1">Create your first category to get started.</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  categories.map((c) => (
                    <tr key={c.id} className="hover:bg-white/5 transition-colors duration-200 group">
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center px-3 py-1.5 rounded-lg text-sm font-semibold bg-primary/10 text-primary border border-primary/20 shadow-[0_0_10px_rgba(139,92,246,0.1)]">
                          {c.name}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-text-muted max-w-[300px] truncate">{c.description || '-'}</td>
                      <td className="px-6 py-4 text-text-muted">{formatDate(c.created_at)}</td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2 opacity-70 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => handleEdit(c)} className="p-2.5 text-primary hover:bg-primary/20 rounded-xl transition-all border border-transparent hover:border-primary/30">
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button onClick={() => handleDelete(c.id)} className="p-2.5 text-rose-400 hover:bg-rose-400/20 rounded-xl transition-all border border-transparent hover:border-rose-400/30">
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
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" onClick={() => setIsModalOpen(false)} />
          <div className="glass-card w-full max-w-md !p-0 overflow-hidden flex flex-col relative z-10 animate-fade-in shadow-[0_0_50px_rgba(139,92,246,0.15)] border-primary/20">
            <div className="flex justify-between items-center p-6 border-b border-white/10 bg-white/5">
              <div className="flex items-center">
                <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center mr-3 border border-primary/30">
                  <Tags className="w-4 h-4 text-primary" />
                </div>
                <h2 className="text-xl font-bold text-white">{editingCategory ? 'Edit Category' : 'New Category'}</h2>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="text-text-muted hover:text-white transition-colors bg-white/5 p-2 rounded-lg hover:bg-white/10">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              <div>
                <label className="block text-sm font-medium text-text-muted mb-1.5">Name</label>
                <input
                  required
                  type="text"
                  className="input-field focus:border-primary/50 focus:ring-primary/50"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="E.g. Cicilan Bulanan"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-text-muted mb-1.5">Description (Optional)</label>
                <textarea
                  className="input-field min-h-[100px] resize-none focus:border-primary/50 focus:ring-primary/50"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="What belongs in this category?"
                />
              </div>
              <div className="pt-6 mt-2 border-t border-white/10 flex justify-end gap-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="btn btn-secondary">Cancel</button>
                <button type="submit" disabled={saving} className="btn btn-primary min-w-[120px]">
                  {saving ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
