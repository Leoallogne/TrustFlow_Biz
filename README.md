# 💎 Premium DebtTracker Dashboard

Sebuah aplikasi pelacakan hutang dan manajemen keuangan berkelas dunia yang dirancang dengan antarmuka **Ultra Premium Glassmorphism**. Aplikasi ini membantu pengguna untuk mengelola, melacak, dan merencanakan pembayaran hutang dengan aman, visual, dan estetik.

---

## ✨ Fitur Utama (Core Features)

1. **Dashboard & Analisis Visual:**
   - **Sparkline Chart:** Grafik perkembangan sisa hutang berdasarkan tenggat waktu (*due date*).
   - **Progress Bar Personal:** Bar pelacakan persentase khusus untuk masing-masing hutang.
   - **Top Level Stats:** Ringkasan jumlah hutang, total kreditor (Aplikasi vs Perorangan), dan pengingat hutang jatuh tempo (*overdue*).

2. **Manajemen Hutang (Debt Management):**
   - Mendukung pencatatan hutang secara rinci (Nama Kreditor, Jumlah, Tipe, Tenggat Waktu, Status, dan Catatan).
   - Label otomatis (*Lunas*, *Dicicil*, *Belum Bayar*) berdasarkan riwayat pelunasan.
   - Tampilan visual berupa **Glass-Card** dinamis dengan efek *glow* sesuai status (Hijau = Lunas, Merah = Overdue).

3. **Sistem Kategori Kustom (Taxonomy & Labels):**
   - Pengguna dapat membuat, mengubah, dan menghapus kategori hutang mereka sendiri (Misal: *Cicilan Bank*, *Pinjol*, *Keluarga*).
   - Filter *Tab* interaktif langsung di dashboard untuk memilah hutang berdasarkan kategorinya.

4. **Sistem Pelunasan Otomatis (Repayment Engine):**
   - Mencatat log/riwayat pelunasan untuk setiap hutang.
   - Mengurangi otomatis sisa hutang (*remaining_amount*) dan mengubah status (*status*) menggunakan **Database Trigger (PostgreSQL)** secara seketika (*real-time*).

5. **Antarmuka Premium & Responsif:**
   - Desain berbasis **Glassmorphism** dengan tekstur kaca buram bertekstur (*frosted noise*).
   - *Micro-interactions* (Efek hover menyala, animasi masuk, transisi mulus).
   - Responsif 100% untuk layar Desktop, Tablet, maupun *Mobile* (lengkap dengan *Hamburger menu* & animasi panel).

6. **Keamanan Kelas Bank:**
   - Autentikasi aman melalui **Supabase Auth**.
   - Row Level Security (RLS) pada database yang memastikan satu pengguna tidak dapat melihat data pengguna lain.

---

## 🛠️ Tech Stack & Teknologi

- **Frontend:** React 19 (Hooks), TypeScript, Vite
- **Styling:** Tailwind CSS v4 (menggunakan skema *Native CSS Variables* & @theme)
- **Komponen UI:** Lucide-React (Icons), Recharts (Grafik Data), date-fns (Pemrosesan Waktu)
- **Backend & Database:** Supabase (PostgreSQL, Auth, RLS, Edge Triggers)

---

## 🚀 Panduan Instalasi (Installation Setup)

### 1. Persyaratan Awal (Prerequisites)
Pastikan Anda sudah menginstal:
- **Node.js** (versi 18+ disarankan)
- Akun **Supabase** (Bisa daftar gratis di [supabase.com](https://supabase.com))

### 2. Kloning Proyek & Install Dependensi
Buka Terminal dan jalankan:
```bash
# Buka folder proyek
cd debt-tracker

# Instal semua dependensi
npm install
```

### 3. Konfigurasi Database Supabase (SQL Editor)
Agar aplikasi dapat berjalan dengan benar, struktur tabel database (Schema) harus disiapkan. 
1. Buka proyek Supabase Anda.
2. Masuk ke menu **SQL Editor**.
3. *Copy-paste* seluruh isi script SQL yang ada pada file `supabase_schema.sql` (File ini biasanya berada di struktur paling luar atau sudah kita persiapkan).
4. Klik **Run** untuk mengeksekusi semua pembuatan tabel (`profiles`, `categories`, `debts`, `repayments`), pembuatan Trigger, serta pengaktifan keamanan RLS.

### 4. Konfigurasi Environment Variables (`.env.local`)
Buat sebuah file bernama `.env.local` di dalam folder root `debt-tracker` dan masukkan kode rahasia Supabase Anda:

```env
VITE_SUPABASE_URL=https://[ID_PROJECT_ANDA].supabase.co
VITE_SUPABASE_ANON_KEY=eyJh...[KEY_ANON_ANDA]...
```
*(Ganti isinya dengan kunci yang bisa Anda temukan di menu **Project Settings > API** di Supabase).*

### 5. Menjalankan Aplikasi
Setelah semuanya siap, nyalakan server lokal:
```bash
npm run dev
```
Aplikasi akan secara otomatis terbuka (atau bisa diakses manual) di `http://localhost:5173`. 

---

## 📦 Struktur Database (Schema)

Aplikasi ini menggunakan RDBMS canggih dengan skema berelasi berikut:
- **`categories`**: Menyimpan kategori yang dibuat pengguna (`id`, `name`, `user_id`).
- **`debts`**: Menyimpan detail hutang utama (`id`, `title`, `amount`, `remaining_amount`, `category_id`, `status`).
- **`repayments`**: Menyimpan log kapan dan berapa banyak yang telah dibayar (`id`, `debt_id`, `amount_paid`, `payment_date`).
- **Trigger `update_debt_status`**: Fungsi otomatis di dalam PostgreSQL yang bertugas mengurangi *remaining_amount* pada tabel `debts` setiap kali *row* baru masuk ke tabel `repayments`. Jika tersisa 0, statusnya akan langsung berubah menjadi 'Lunas'.

---

## 🎨 Catatan Desain (Desainer/Developer)

Proyek ini telah dikonfigurasi menggunakan standar ketat **Tailwind v4**.
Pengaturan warna global dan estetika kaca *(Glassmorphism)* dilakukan murni di file `src/index.css`. Jangan hapus pseudo-element `::before` pada kelas `.glass-card` karena itu adalah inti dari efek tekstur kaca (Noise Filter SVG) premium aplikasi ini.
