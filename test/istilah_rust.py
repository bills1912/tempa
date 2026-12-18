"""Mengganti terjemahan istilah teknis berbahasa Indonesia dengan istilah aslinya (English)
di dalam teks prosa file TypeScript materi Rust. Kode (template R`...`, `inline`, [[...]]) tidak disentuh."""
import re
import sys

FRASA = [
    ("regresi linear", "linear regression"),
    ("pohon ekspresi", "expression tree"),
    ("notasi Polandia terbalik", "Reverse Polish Notation"),
    ("kontrol alur", "control flow"),
    ("nilai hilang", "missing value"),
    ("pencocokan pola", "pattern matching"),
    ("struktur rekursif", "recursive data structure"),
    ("tipe skalar", "scalar type"),
    ("tipe data skalar", "scalar data type"),
    ("statistik deskriptif", "descriptive statistics"),
    ("tipe galat sendiri", "custom error type"),
    ("aturan kepemilikan", "aturan ownership"),
    ("pinjaman ubah", "mutable borrow"),
    ("pinjaman baca", "immutable borrow"),
    ("peminjam ubah", "mutable borrower"),
    ("peminjam baca", "immutable borrower"),
    ("meminjam ubah", "mutable borrow"),
    ("meminjam baca", "immutable borrow"),
    ("pinjam ubah", "mutable borrow"),
    ("pinjam baca", "immutable borrow"),
    ("aturan peminjaman", "borrowing rules"),
    ("pemeriksaan kepemilikan", "ownership checking"),
    ("pemeriksaan batas", "bounds checking"),
    ("pemeriksaan tipe", "type checking"),
    ("resolusi nama", "name resolution"),
    ("tipe data", "data type"),
    ("parameter tipe", "type parameter"),
    ("anotasi tipe", "type annotation"),
    ("inferensi tipe", "type inference"),
    ("tipe galat", "error type"),
    ("tipe kembalian", "return type"),
    ("nilai kembalian", "return value"),
    ("nilai bawaan", "default value"),
    ("tanda tangan fungsi", "function signature"),
    ("tanda tangan", "signature"),
    ("badan fungsi", "function body"),
    ("fungsi terkait", "associated function"),
    ("fungsi murni", "pure function"),
    ("fungsi rekursif", "recursive function"),
    ("pemanggilan fungsi", "function call"),
    ("pemanggilan metode", "method call"),
    ("variabel lokal", "local variable"),
    ("variabel global", "global variable"),
    ("struktur data", "data structure"),
    ("pustaka standar", "standard library"),
    ("penanganan galat", "error handling"),
    ("pesan galat", "error message"),
    ("kode galat", "error code"),
    ("kasus tepi", "edge case"),
    ("kasus uji", "test case"),
    ("kasus dasar", "base case"),
    ("bilangan bulat", "integer"),
    ("tidak bertanda", "unsigned"),
    ("kebocoran memori", "memory leak"),
    ("kebocoran data", "data leakage"),
    ("perangkat lunak", "software"),
    ("basis data", "database"),
    ("ruang nama", "namespace"),
    ("simpangan baku", "standard deviation"),
    ("validasi silang", "cross-validation"),
    ("matriks konfusi", "confusion matrix"),
    ("data latih", "training data"),
    ("data uji", "test data"),
    ("sisa bagi", "remainder"),
    ("saat program berjalan", "saat runtime"),
    ("saat berjalan", "saat runtime"),
    ("saat kompilasi", "saat compile time"),
    ("waktu kompilasi", "compile time"),
    ("pengurutan", "sorting"),
    ("kode mesin", "machine code"),
    ("kode sumber", "source code"),
    ("kata kunci", "keyword"),
    ("pembanding", "comparator"),
]

KATA = [
    ("kepemilikan", "ownership"),
    ("peminjaman", "borrowing"),
    ("peminjam", "borrower"),
    ("pemilik", "owner"),
    ("pinjaman", "borrow"),
    ("dipinjam", "di-borrow"),
    ("meminjamnya", "mem-borrow-nya"),
    ("meminjam", "mem-borrow"),
    ("dipindahkan", "di-move"),
    ("memindahkan", "me-move"),
    ("disalin", "di-copy"),
    ("menyalin", "meng-copy"),
    ("salinan", "copy"),
    ("penyalinan", "copying"),
    ("variabel", "variable"),
    ("cakupan", "scope"),
    ("pernyataan", "statement"),
    ("ekspresi", "expression"),
    ("deklarasi", "declaration"),
    ("penugasan", "assignment"),
    ("konstanta", "constant"),
    ("bertipe", "ber-type"),
    ("tipe", "type"),
    ("fungsi", "function"),
    ("metode", "method"),
    ("argumen", "argument"),
    ("pemanggil", "caller"),
    ("blok", "block"),
    ("perulangan", "loop"),
    ("percabangan", "branching"),
    ("cabang", "branch"),
    ("rentang", "range"),
    ("galat", "error"),
    ("pola", "pattern"),
    ("penjaga", "guard"),
    ("malas", "lazy"),
    ("kemalasan", "laziness"),
    ("adaptor", "adapter"),
    ("konsumen", "consumer"),
    ("akumulator", "accumulator"),
    ("penunjuk", "pointer"),
    ("referensi", "reference"),
    ("dereferensi", "dereference"),
    ("elemen", "element"),
    ("iterasi", "iteration"),
    ("rekursi", "recursion"),
    ("rekursif", "recursive"),
    ("generik", "generic"),
    ("objek", "object"),
    ("pewarisan", "inheritance"),
    ("antarmuka", "interface"),
    ("visibilitas", "visibility"),
    ("jalur", "path"),
    ("makro", "macro"),
    ("pustaka", "library"),
    ("kompilasi", "compile"),
    ("dikompilasi", "di-compile"),
    ("mengompilasi", "meng-compile"),
    ("konkurensi", "concurrency"),
    ("paralelisme", "parallelism"),
    ("pengirim", "sender"),
    ("penerima", "receiver"),
    ("saluran", "channel"),
    ("pengujian", "testing"),
    ("tes", "test"),
    ("komentar", "comment"),
    ("sintaks", "syntax"),
    ("konversi", "conversion"),
    ("alokasi", "allocation"),
    ("realokasi", "reallocation"),
    ("optimasi", "optimization"),
    ("kompleksitas", "complexity"),
    ("permintaan", "request"),
    ("respons", "response"),
    ("rute", "route"),
    ("klien", "client"),
    ("masukan", "input"),
    ("keluaran", "output"),
    ("pencilan", "outlier"),
    ("kuantil", "quantile"),
    ("varians", "variance"),
    ("regresi", "regression"),
    ("korelasi", "correlation"),
    ("imputasi", "imputation"),
    ("standardisasi", "standardization"),
    ("normalisasi", "normalization"),
    ("matriks", "matrix"),
    ("fitur", "feature"),
    ("himpunan", "set"),
    ("irisan", "intersection"),
    ("pembungkus", "wrapper"),
    ("indeks", "index"),
    ("instruksi", "instruction"),
    ("presisi", "precision"),
    ("berkas", "file"),
    ("peringatan", "warning"),
]

SUFIKS = r"(nya|mu|ku)?"


def kasus(asal: str, ganti: str) -> str:
    return ganti[0].upper() + ganti[1:] if asal[:1].isupper() else ganti


def ubah_teks(t: str) -> str:
    for asal, ganti in FRASA:
        pola = re.compile(r"\b" + re.escape(asal) + SUFIKS + r"\b", re.IGNORECASE)
        t = pola.sub(lambda m: kasus(m.group(0), ganti) + ("-" + m.group(1) if m.group(1) else ""), t)
    for asal, ganti in KATA:
        pola = re.compile(r"(?<![-\w])" + re.escape(asal) + r"(?:-" + re.escape(asal) + r")?" + SUFIKS + r"(?![\w])", re.IGNORECASE)
        t = pola.sub(lambda m: kasus(m.group(0), ganti) + ("-" + m.group(1) if m.group(1) else ""), t)
    return t


def ubah_prosa(isi: str) -> str:
    bagian = re.split(r"(`[^`\n]*`|\[\[.+?\]\]|\*\*[^*]+\*\*|\*(?=[^\s*])[^*\n]+?(?<=[^\s*])\*)", isi)
    hasil = []
    for b in bagian:
        if b.startswith("`") or b.startswith("[["):
            hasil.append(b)
        elif b.startswith("**") and b.endswith("**") and len(b) > 4:
            hasil.append("**" + ubah_prosa(b[2:-2]) + "**")
        elif b.startswith("*") and b.endswith("*") and len(b) > 2:
            hasil.append(b)
        else:
            hasil.append(ubah_teks(b))
    hasil = "".join(hasil)
    return re.sub(r"\b([A-Za-z][\w-]*) \(\1\)", r"\1", hasil, flags=re.IGNORECASE)


def proses(src: str) -> str:
    out = []
    i = 0
    n = len(src)
    while i < n:
        c = src[i]
        if c == "/" and i + 1 < n and src[i + 1] == "/":
            j = src.find("\n", i)
            j = n if j < 0 else j
            out.append(src[i:j])
            i = j
        elif c == "/" and i + 1 < n and src[i + 1] == "*":
            j = src.find("*/", i + 2) + 2
            out.append(src[i:j])
            i = j
        elif c == "`":
            j = i + 1
            while j < n and src[j] != "`":
                j += 2 if src[j] == "\\" else 1
            out.append(src[i : j + 1])
            i = j + 1
        elif c in "\"'":
            j = i + 1
            while j < n and src[j] != c and src[j] != "\n":
                j += 2 if src[j] == "\\" else 1
            isi = src[i + 1 : j]
            if " " in isi:
                isi = ubah_prosa(isi)
            out.append(c + isi + c)
            i = j + 1
        else:
            out.append(c)
            i += 1
    return "".join(out)


if __name__ == "__main__":
    for berkas in sys.argv[1:]:
        lama = open(berkas).read()
        baru = proses(lama)
        if baru != lama:
            open(berkas, "w").write(baru)
            print("diubah", berkas)
