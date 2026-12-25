"""Sumber 10 soal Bongkar Kode AI. Jalankan untuk membuat ulang server/data/bongkar.json; --cek hanya membandingkan.
Angka keluaran dan angka seharusnya selalu berasal dari kode yang benar-benar dijalankan."""
import contextlib, io, json, pathlib, sqlite3, sys

def soal(id, lang, judul, minta, data, siap, kode, baris, betul, sebab, cek):
    return dict(id=id, lang=lang, judul=judul, minta=minta, data=data, siap=siap, kode=kode.strip('\n'), baris=baris, betul=betul.strip('\n'), sebab=sebab, cek=cek)

S = [
soal('join-ganda', 'sql', ['Omzet per kota', 'Revenue by city'],
 ['Hitung total omzet per kota dari tabel orders dan addresses.', 'Calculate total revenue per city from the orders and addresses tables.'],
 'orders(id, customer_id, amount)\n1, 10, 500\n2, 10, 300\n3, 11, 400\n\naddresses(customer_id, city, label)\n10, Medan, home\n10, Medan, office\n11, Sibolga, home',
 "CREATE TABLE orders(id,customer_id,amount);INSERT INTO orders VALUES(1,10,500),(2,10,300),(3,11,400);CREATE TABLE addresses(customer_id,city,label);INSERT INTO addresses VALUES(10,'Medan','home'),(10,'Medan','office'),(11,'Sibolga','home');",
 "SELECT a.city,\n       SUM(o.amount) AS revenue\nFROM orders o\nJOIN addresses a ON a.customer_id = o.customer_id\nGROUP BY a.city\nORDER BY revenue DESC;", [4],
 "SELECT a.city, SUM(o.amount) AS revenue\nFROM orders o\nJOIN (SELECT DISTINCT customer_id, city FROM addresses) a\n  ON a.customer_id = o.customer_id\nGROUP BY a.city\nORDER BY revenue DESC;",
 ['Pelanggan 10 punya dua alamat, jadi setiap pesanannya muncul dua kali setelah join. Omzet Medan ikut berlipat, dan tidak ada error yang memberi tahu.', 'Customer 10 has two addresses, so each of their orders appears twice after the join. Medan revenue doubles, and no error tells you.'],
 ['Bandingkan jumlah baris sebelum dan sesudah join. Kalau bertambah, cari kunci yang ganda.', 'Compare the row count before and after the join. If it grew, look for duplicate keys.']),
soal('sensor-999', 'python', ['Rata-rata suhu sensor', 'Average sensor temperature'],
 ['Hitung rata-rata suhu dari kolom temp.', 'Calculate the average temperature from the temp column.'],
 'hour  temp\n0     27.0\n1     28.0\n2     999.0\n3     29.0\n4     999.0\n\n999 = sensor offline',
 "import pandas as pd\ndf=pd.DataFrame({'hour':range(5),'temp':[27.,28.,999.,29.,999.]})",
 "df = df.dropna(subset=['temp'])\ndf['temp'] = df['temp'].astype(float)\naverage = df['temp'].mean()\nprint(round(average, 1))", [1],
 "df = df[df['temp'] != 999]\nprint(round(df['temp'].mean(), 1))",
 ['Kode ini membuang NaN, padahal sensor mati ditandai angka 999. dropna tidak menemukan apa pun, lalu 999 ikut dirata-rata.', 'The code drops NaN, but a dead sensor is marked with 999. dropna finds nothing, and 999 goes into the average.'],
 ['Lihat min, max, dan nilai yang paling sering muncul sebelum menghitung rata-rata.', 'Look at the min, max, and most frequent values before averaging.']),
soal('rata-dari-rata', 'python', ['Conversion rate semua kota', 'Overall conversion rate'],
 ['Hitung conversion rate keseluruhan dalam persen.', 'Calculate the overall conversion rate in percent.'],
 'city     visitors  buyers\nJakarta  10000     200\nMedan    100       20\nSibolga  50        15',
 "import pandas as pd\ndf=pd.DataFrame({'city':['Jakarta','Medan','Sibolga'],'visitors':[10000,100,50],'buyers':[200,20,15]})",
 "df['rate'] = df['buyers'] / df['visitors']\nby_city = df.set_index('city')['rate']\noverall = by_city.mean() * 100\nprint(f'{overall:.1f}%')", [3],
 "overall = df['buyers'].sum() / df['visitors'].sum() * 100\nprint(f'{overall:.1f}%')",
 ['Rata-rata dari rate per kota memberi bobot yang sama untuk Sibolga (50 pengunjung) dan Jakarta (10.000 pengunjung).', 'Averaging the city rates gives Sibolga (50 visitors) the same weight as Jakarta (10,000 visitors).'],
 ['Hitung ulang dari total: jumlah pembeli dibagi jumlah pengunjung.', 'Recalculate from the totals: all buyers divided by all visitors.']),
soal('benar-median', 'python', ['Median gaji per divisi', 'Median salary by team'],
 ['Hitung median gaji per divisi, abaikan yang kosong.', 'Calculate the median salary per team, ignoring blanks.'],
 'team   salary\ndata   8\ndata   10\ndata   NaN\nsales  6\nsales  7\nsales  50',
 "import pandas as pd\ndf=pd.DataFrame({'team':['data']*3+['sales']*3,'salary':[8,10,None,6,7,50]})",
 "valid = df.dropna(subset=['salary'])\nmedian = valid.groupby('team')['salary'].median()\nfor team, value in median.items():\n    print(team, value)", [],
 "valid = df.dropna(subset=['salary'])\nmedian = valid.groupby('team')['salary'].median()\nfor team, value in median.items():\n    print(team, value)",
 ['Tidak ada yang salah. Data kosong dibuang, dan median memang tidak terseret gaji 50. Curiga pada kode yang benar juga membuang waktu, jadi buktikan dulu sebelum mengubah.', 'Nothing is wrong. Blanks are dropped, and the median is not pulled up by the 50. Doubting correct code also costs time, so prove it before you change it.'],
 ['Hitung satu grup dengan tangan: sales 6, 7, 50 mediannya 7.', 'Work one group out by hand: the median of 6, 7, 50 for sales is 7.']),
soal('bocor-fitur', 'python', ['Model yang terlalu hebat', 'A model that is too good'],
 ['Pilih 20 fitur terbaik, latih model, lalu laporkan akurasinya.', 'Select the 20 best features, train a model, and report its accuracy.'],
 'X: 100 rows x 5000 columns of random numbers\ny: 0/1 labels, also random\n\nThere is nothing to learn here.',
 "import numpy as np\nfrom sklearn.feature_selection import SelectKBest,f_classif\nfrom sklearn.linear_model import LogisticRegression\nfrom sklearn.model_selection import train_test_split,cross_val_score\nfrom sklearn.pipeline import make_pipeline\nr=np.random.default_rng(3)\nX=r.normal(size=(100,5000));y=r.integers(0,2,100)\nmodel=LogisticRegression(max_iter=1000)",
 "best = SelectKBest(f_classif, k=20)\nX_best = best.fit_transform(X, y)\nscores = cross_val_score(model, X_best, y, cv=5)\nprint(f'accuracy: {scores.mean():.0%}')", [2],
 "pipe = make_pipeline(SelectKBest(f_classif, k=20), model)\nscores = cross_val_score(pipe, X, y, cv=5)\nprint(f'accuracy: {scores.mean():.0%}')",
 ['Fitur dipilih memakai semua data, termasuk bagian yang nanti dipakai untuk menguji. Model jadi terlihat pintar walau datanya acak. Ini data leakage.', 'Features are chosen using all the data, including the part used for testing later. The model looks clever even though the data is random. This is data leakage.'],
 ['Semua langkah yang belajar dari data harus ada di dalam Pipeline, supaya diulang di setiap fold.', 'Every step that learns from data belongs inside the Pipeline, so it is repeated in each fold.']),
soal('tanggal-terbalik', 'python', ['Penjualan per bulan', 'Sales by month'],
 ['Tanggal memakai format Indonesia (hari/bulan/tahun). Hitung penjualan per bulan.', 'Dates use the Indonesian format (day/month/year). Calculate sales per month.'],
 'date        qty\n03/04/2026  5\n05/04/2026  7\n10/04/2026  4\n01/05/2026  6',
 "import pandas as pd\ndf=pd.DataFrame({'date':['03/04/2026','05/04/2026','10/04/2026','01/05/2026'],'qty':[5,7,4,6]})",
 "df['date'] = pd.to_datetime(df['date'])\ndf['month'] = df['date'].dt.month\nmonthly = df.groupby('month')['qty'].sum()\nprint(monthly.to_dict())", [1],
 "df['date'] = pd.to_datetime(df['date'], format='%d/%m/%Y')\nprint(df.groupby(df['date'].dt.month)['qty'].sum().to_dict())",
 ['Tanpa format, pandas membaca 03/04 sebagai 4 Maret. Karena semua harinya di bawah 13, tidak ada error sama sekali.', 'Without a format, pandas reads 03/04 as March 4. Because every day is below 13, there is no error at all.'],
 ['Selalu tulis format tanggalnya, lalu cek tanggal paling awal dan paling akhir.', 'Always state the date format, then check the earliest and latest dates.']),
soal('left-join-hilang', 'sql', ['Pelanggan tanpa pesanan', 'Customers without orders'],
 ['Tampilkan semua pelanggan beserta jumlah pesanan tahun 2026, termasuk yang nol.', 'List all customers with their number of 2026 orders, including zero.'],
 'customers(id, name)\n1, Ani\n2, Budi\n3, Citra\n\norders(customer_id, year)\n1, 2026\n1, 2026\n2, 2025',
 "CREATE TABLE customers(id,name);INSERT INTO customers VALUES(1,'Ani'),(2,'Budi'),(3,'Citra');CREATE TABLE orders(customer_id,year);INSERT INTO orders VALUES(1,2026),(1,2026),(2,2025);",
 "SELECT c.name,\n       COUNT(o.customer_id) AS total\nFROM customers c\nLEFT JOIN orders o ON o.customer_id = c.id\nWHERE o.year = 2026\nGROUP BY c.name\nORDER BY c.name;", [5],
 "SELECT c.name, COUNT(o.customer_id) AS total\nFROM customers c\nLEFT JOIN orders o\n  ON o.customer_id = c.id AND o.year = 2026\nGROUP BY c.name\nORDER BY c.name;",
 ['WHERE pada kolom tabel kanan membuang baris yang o.year-nya NULL. LEFT JOIN berubah menjadi INNER JOIN, dan pelanggan tanpa pesanan hilang.', 'A WHERE on a right-table column removes the rows where o.year is NULL. The LEFT JOIN becomes an INNER JOIN, and customers without orders vanish.'],
 ['Pindahkan syarat tabel kanan ke ON, lalu pastikan jumlah pelanggan tetap tiga.', 'Move right-table conditions into ON, then confirm there are still three customers.']),
soal('urut-teks', 'python', ['Pertumbuhan bulan terakhir', 'Latest monthly growth'],
 ['Hitung pertumbuhan bulan terakhir dibanding bulan sebelumnya.', 'Calculate growth in the latest month compared with the month before.'],
 "month (text)  sales\n'8'           100\n'9'           110\n'10'          120\n'11'          150",
 "import pandas as pd\ndf=pd.DataFrame({'month':['8','9','10','11'],'sales':[100,110,120,150]})",
 "df = df.sort_values('month')\ndf['growth'] = df['sales'].pct_change() * 100\nlast = df.iloc[-1]\nprint(f\"month {last['month']}: {last['growth']:.0f}%\")", [1],
 "df['month'] = df['month'].astype(int)\ndf = df.sort_values('month')\ndf['growth'] = df['sales'].pct_change() * 100\nlast = df.iloc[-1]\nprint(f\"month {last['month']:.0f}: {last['growth']:.0f}%\")",
 ["Bulan disimpan sebagai teks, jadi '10' dan '11' diurutkan sebelum '8'. Bulan terakhir versi kode ini adalah September, bukan November.", "Months are stored as text, so '10' and '11' sort before '8'. This code thinks the latest month is September, not November."],
 ['Periksa tipe kolom sebelum mengurutkan, dan cetak hasil urutannya.', 'Check the column type before sorting, and print the sorted result.']),
soal('benar-distinct', 'sql', ['Pembeli unik per bulan', 'Unique buyers per month'],
 ['Hitung jumlah pembeli unik per bulan. Pesanan batal tidak dihitung.', 'Count unique buyers per month. Cancelled orders do not count.'],
 'orders(customer_id, month, status)\n1, 1, paid\n1, 1, paid\n2, 1, cancelled\n2, 2, paid\n3, 2, paid',
 "CREATE TABLE orders(customer_id,month,status);INSERT INTO orders VALUES(1,1,'paid'),(1,1,'paid'),(2,1,'cancelled'),(2,2,'paid'),(3,2,'paid');",
 "SELECT month,\n       COUNT(DISTINCT customer_id) AS buyers\nFROM orders\nWHERE status = 'paid'\nGROUP BY month\nORDER BY month;", [],
 "SELECT month,\n       COUNT(DISTINCT customer_id) AS buyers\nFROM orders\nWHERE status = 'paid'\nGROUP BY month\nORDER BY month;",
 ['Tidak ada yang salah. DISTINCT membuat pelanggan 1 dihitung sekali, dan pesanan batal sudah disaring sebelum dihitung.', 'Nothing is wrong. DISTINCT counts customer 1 once, and cancelled orders are filtered out before counting.'],
 ['Cocokkan satu bulan dengan tangan: Januari hanya pelanggan 1.', 'Match one month by hand: January has only customer 1.']),
soal('nama-sama', 'python', ['Jumlah peserta', 'Number of participants'],
 ['Hapus data ganda, lalu hitung jumlah peserta.', 'Remove duplicates, then count the participants.'],
 'id  name   birth_year\n1   Siti   1998\n2   Budi   2001\n2   Budi   2001\n3   Siti   2003\n4   Budi   1995',
 "import pandas as pd\ndf=pd.DataFrame({'id':[1,2,2,3,4],'name':['Siti','Budi','Budi','Siti','Budi'],'birth_year':[1998,2001,2001,2003,1995]})",
 "df['name'] = df['name'].str.strip()\nunique = df.drop_duplicates(subset='name')\ntotal = len(unique)\nprint(total)", [2],
 "print(df['id'].nunique())",
 ['Nama dianggap sebagai identitas. Dua Siti dan dua Budi yang berbeda orang ikut dibuang.', 'The name is treated as an identity. Two different Sitis and two different Budis are thrown away.'],
 ['Tentukan dulu kolom yang benar-benar unik, lalu lihat baris yang akan dibuang sebelum membuangnya.', 'Decide which column is truly unique, then look at the rows before you drop them.']),
]

def jalan(s, kode):
    if s['lang'] == 'sql':
        k = sqlite3.connect(':memory:'); k.executescript(s['siap']); c = k.execute(kode)
        return '\n'.join([' | '.join(d[0] for d in c.description)] + [' | '.join(map(str, r)) for r in c.fetchall()])
    o = io.StringIO(); ns = {}
    with contextlib.redirect_stdout(o):
        exec(s['siap'], ns); exec(kode, ns)
    return o.getvalue().strip()

for s in S:
    s['keluaran'], s['seharusnya'] = jalan(s, s['kode']), jalan(s, s['betul'])
    n = len(s['kode'].split('\n'))
    assert all(1 <= b <= n for b in s['baris']), s['id']
    assert (s['keluaran'] == s['seharusnya']) == (not s['baris']), s['id']
    del s['siap']
f = pathlib.Path(__file__).parent.parent / 'server/data/bongkar.json'
teks = json.dumps(S, ensure_ascii=False, indent=1) + '\n'
if '--cek' in sys.argv:
    assert f.read_text() == teks, 'bongkar.json tidak sama dengan sumbernya'
else:
    f.write_text(teks)
for s in S: print(s['id'], '|', s['keluaran'].replace('\n', ' / '), '|', s['seharusnya'].replace('\n', ' / '))
