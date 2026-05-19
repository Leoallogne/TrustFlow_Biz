export type Category = {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  created_at: string;
};

export type Debt = {
  id: string;
  user_id: string;
  category_id: string | null;
  title: string;
  amount: number;
  remaining_amount: number;
  creditor_type: 'Aplikasi' | 'Perorangan';
  due_date: string;
  status: 'Belum Bayar' | 'Dicicil' | 'Lunas';
  notes: string | null;
  created_at: string;
  categories?: Category;
};

export type Repayment = {
  id: string;
  debt_id: string;
  amount_paid: number;
  payment_date: string;
  notes: string | null;
  created_at: string;
};
