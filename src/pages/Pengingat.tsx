import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { BellRing, CalendarPlus, Copy, Download, Laptop, MonitorSmartphone } from 'lucide-react';
import { useBelajar } from '../lib/belajar';
import { useUmpan } from '../components/umpan';
import { JudulHalaman, Kolom, Masukan, Saklar, Tombol, cx, pegas } from '../components/ui';
import { tx } from '../lib/bahasa';

const HARI = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const ICS = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
const WIN = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
type PromptPasang = Event & { prompt: () => void };

export function Pengingat() {
  const { progres, ubah } = useBelajar();
  const { beritahu } = useUmpan();
  const r = progres.pengingat;
  const [pasang, setPasang] = useState<PromptPasang | null>(null);
  const [izin, setIzin] = useState(typeof Notification !== 'undefined' ? Notification.permission : 'denied');
  useEffect(() => {
    const h = (e: Event) => { e.preventDefault(); setPasang(e as PromptPasang); };
    window.addEventListener('beforeinstallprompt', h);
    return () => window.removeEventListener('beforeinstallprompt', h);
  }, []);
  const simpan = (fn: (x: typeof r) => void) => ubah((p) => { fn(p.pengingat); p.pengingat.diubah = Date.now(); });
  const url = `${location.origin}/?mulai=1`;
  const [hh, mm] = r.jam.split(':').map(Number);
  const hari = [...r.hari].sort();
  const skrip = {
    Windows: `schtasks /Create /F /SC WEEKLY /D ${hari.map((d) => WIN[d]).join(',') || 'MON'} /ST ${r.jam} /TN "Tempa Belajar" /TR "explorer.exe ${url}"`,
    macOS: `(crontab -l 2>/dev/null; echo "${mm} ${hh} * * ${hari.join(',') || '1'} open '${url}'") | crontab -`,
    Linux: `(crontab -l 2>/dev/null; echo "${mm} ${hh} * * ${hari.join(',') || '1'} DISPLAY=:0 DBUS_SESSION_BUS_ADDRESS=unix:path=/run/user/$(id -u)/bus xdg-open '${url}'") | crontab -`,
  };
  const unduhIcs = () => {
    let d = new Date();
    for (let k = 0; k < 8; k++) { const x = new Date(Date.now() + k * 864e5); x.setHours(hh!, mm!, 0, 0); if (r.hari.includes(x.getDay()) && x > new Date()) { d = x; break; } }
    const p = (n: number) => String(n).padStart(2, '0');
    const lokal = `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}T${p(d.getHours())}${p(d.getMinutes())}00`;
    const k = new Date();
    const stamp = `${k.getUTCFullYear()}${p(k.getUTCMonth() + 1)}${p(k.getUTCDate())}T${p(k.getUTCHours())}${p(k.getUTCMinutes())}00Z`;
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Jakarta';
    const isi = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Tempa//Pengingat//ID', 'BEGIN:VEVENT', `UID:${crypto.randomUUID()}@tempa`, `DTSTAMP:${stamp}`,
      `DTSTART;TZID=${tz}:${lokal}`, `DURATION:PT${r.durasi}M`, `RRULE:FREQ=WEEKLY;BYDAY=${hari.map((x) => ICS[x]).join(',') || 'MO'}`,
      `SUMMARY:Tempa — sesi ngoding ${r.durasi} menit`, `DESCRIPTION:Buka ${url}`, `URL:${url}`,
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Waktunya ngoding', 'TRIGGER:-PT5M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n') + '\r\n';
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([isi], { type: 'text/calendar' }));
    a.download = 'tempa-pengingat.ics'; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  const salin = async (t: string) => { try { await navigator.clipboard.writeText(t); beritahu('sukses', tx("Perintah disalin.")); } catch { beritahu('galat', tx("Gagal menyalin — pilih teks manual.")); } };

  return (
    <div>
      <JudulHalaman judul={tx("Pengingat belajar")} sub={tx("Tiga lapis pengingat: notifikasi saat Tempa terbuka, acara berulang di kalender laptop (.ics), dan tugas terjadwal sistem operasi yang membuka Tempa otomatis — tetap jalan walau browser tertutup.")} />
      <div className="grid gap-5 lg:grid-cols-2">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="kartu p-6">
          <h2 className="flex items-center gap-2 text-lg font-extrabold"><BellRing className="size-5 text-aksen-500" />{" "}{tx("Jadwal")}</h2>
          <div className="mt-4 text-[13px] font-semibold text-stone-600">{tx("Hari")}</div>
          <div className="mt-2 flex flex-wrap gap-2">
            {HARI.map((h, i) => {
              const on = r.hari.includes(i);
              return (
                <motion.button key={h} whileTap={{ scale: 0.9 }} transition={pegas} onClick={() => simpan((x) => { x.hari = on ? x.hari.filter((d) => d !== i) : [...x.hari, i]; })}
                  className={cx('h-11 w-14 rounded-xl text-sm font-bold transition-colors', on ? 'bg-stone-900 text-permukaan' : 'border border-stone-200 bg-permukaan text-stone-600 hover:border-stone-300')}>{h}</motion.button>
              );
            })}
          </div>
          <div className="mt-5 grid grid-cols-2 gap-4">
            <Kolom label={tx("Jam")}><Masukan type="time" value={r.jam} onChange={(e) => /^\d{2}:\d{2}$/.test(e.target.value) && simpan((x) => { x.jam = e.target.value; })} /></Kolom>
            <Kolom label={tx("Durasi sesi (menit)")}><Masukan type="number" min={5} max={240} step={5} value={r.durasi} onChange={(e) => simpan((x) => { x.durasi = Math.min(240, Math.max(5, Number(e.target.value) || 45)); })} /></Kolom>
          </div>
          <div className="mt-6 space-y-4">
            <Saklar aktif={r.aktif} label={tx("Notifikasi saat Tempa terbuka")} keterangan={`Izin browser: ${izin === 'granted' ? 'diizinkan' : izin === 'denied' ? tx("diblokir (ubah di pengaturan situs)") : tx("belum diminta")}`}
              ubah={async (v) => { if (v && typeof Notification !== 'undefined' && Notification.permission === 'default') setIzin(await Notification.requestPermission()); simpan((x) => { x.aktif = v; }); }} />
          </div>
          {pasang ? <Tombol varian="lembut" className="mt-6" ikon={<MonitorSmartphone className="size-4" />} onClick={() => { pasang.prompt(); setPasang(null); }}>{tx("Pasang Tempa sebagai aplikasi laptop")}</Tombol>
            : <p className="mt-6 rounded-xl bg-stone-50 p-3 text-xs text-stone-500">{tx("Tip: pasang Tempa sebagai aplikasi (menu browser → \"Install app\") agar terbuka di jendela sendiri.")}</p>}
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.06 }} className="kartu p-6">
          <h2 className="flex items-center gap-2 text-lg font-extrabold"><CalendarPlus className="size-5 text-aksen-500" />{" "}{tx("Kalender & laptop")}</h2>
          <Tombol varian="kedua" className="mt-4" ikon={<Download className="size-4" />} onClick={unduhIcs}>{tx("Unduh acara kalender (.ics)")}</Tombol>
          <p className="mt-2 text-xs text-stone-500">{tx("Buka dengan Google Calendar, Outlook, atau Apple Calendar — berulang sesuai jadwal, alarm 5 menit sebelumnya.")}</p>
          <div className="mt-5 space-y-4">
            {Object.entries(skrip).map(([os, s]) => (
              <div key={os}>
                <div className="mb-1.5 flex items-center justify-between"><span className="flex items-center gap-1.5 text-sm font-bold text-stone-700"><Laptop className="size-4" /> {os}</span>
                  <Tombol kecil varian="hantu" ikon={<Copy className="size-3.5" />} onClick={() => salin(s)}>{tx("Salin")}</Tombol></div>
                <pre className="permukaan-gelap overflow-x-auto rounded-xl bg-arang-900 p-3 font-mono text-[12px] text-stone-200">{s}</pre>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-stone-500">{tx("Perintah membuka Tempa dengan sesi fokus otomatis. Hapus:")}{" "}<code className="kode-inline">schtasks /Delete /TN "Tempa Belajar" /F</code>{" "}{tx("atau")}{" "}<code className="kode-inline">crontab -e</code>.</p>
        </motion.div>
      </div>
    </div>
  );
}
