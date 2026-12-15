import { useMemo, useState } from 'react';
import { AppRoute } from '../components/Navbar';
import { RESTAURANT_CONFIG } from '../config/restaurantConfig';
import { MENU_CATEGORIES, MENU_ITEMS } from '../data/menuData';
import { applyPriceData, getBasePrice, PriceData } from '../data/priceOverrides';
import { Language, MenuCategoryId } from '../types/restaurant';

interface AdminPageProps {
  lang: Language;
  onToggleLang: () => void;
  onNavigate: (route: AppRoute) => void;
}

const PIN_KEY = 'pz_admin_pin';

type Row = { key: string; itemId: string; label?: string };

function buildRows(): Row[] {
  const rows: Row[] = [];
  for (const item of MENU_ITEMS) {
    if (item.sizes?.length) item.sizes.forEach((s) => rows.push({ key: `${item.id}::${s.id}`, itemId: item.id, label: s.label.ar }));
    else rows.push({ key: item.id, itemId: item.id });
  }
  return rows;
}

function currentDraft(): Record<string, number> {
  const d: Record<string, number> = {};
  for (const item of MENU_ITEMS) {
    if (item.sizes?.length) item.sizes.forEach((s) => (d[`${item.id}::${s.id}`] = s.price));
    else d[item.id] = item.price ?? 0;
  }
  return d;
}

/** Simple, zero-motion price control panel. Protected by a PIN that the server checks. */
export function AdminPage({ onNavigate }: AdminPageProps) {
  const [pin, setPin] = useState<string>(() => sessionStorage.getItem(PIN_KEY) ?? '');
  const [pinInput, setPinInput] = useState('');
  const [loggedIn, setLoggedIn] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [busy, setBusy] = useState(false);

  const [draft, setDraft] = useState<Record<string, number>>(currentDraft);
  const [hidden, setHidden] = useState<Set<string>>(
    () => new Set(MENU_ITEMS.filter((i) => i.available === false).map((i) => i.id))
  );
  const [catFilter, setCatFilter] = useState<MenuCategoryId | 'all'>('all');
  const [query, setQuery] = useState('');
  const [percent, setPercent] = useState('');
  const [status, setStatus] = useState<{ ok: boolean; msg: string } | null>(null);

  const rows = useMemo(buildRows, []);
  const itemsById = useMemo(() => new Map(MENU_ITEMS.map((i) => [i.id, i])), []);
  const currency = RESTAURANT_CONFIG.currency.ar;

  const visibleItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return MENU_ITEMS.filter((i) => {
      if (catFilter !== 'all' && i.categoryId !== catFilter) return false;
      return !q || i.name.ar.toLowerCase().includes(q) || i.name.en.toLowerCase().includes(q);
    });
  }, [catFilter, query]);

  const changedCount = useMemo(
    () =>
      rows.filter((r) => draft[r.key] !== getBasePrice(r.key)).length +
      hidden.size,
    [rows, draft, hidden]
  );

  async function login(candidate: string) {
    setBusy(true);
    setLoginError('');
    try {
      const res = await fetch('/api/admin/check', { method: 'POST', headers: { 'x-admin-pin': candidate } });
      if (res.ok) {
        sessionStorage.setItem(PIN_KEY, candidate);
        setPin(candidate);
        setLoggedIn(true);
      } else if (res.status === 429) setLoginError('محاولات كتير غلط. استنى شوية وحاول تاني.');
      else if (res.status === 503) setLoginError('الكود السري (ADMIN_PIN) مش متظبط على السيرفر.');
      else setLoginError('الكود غلط.');
    } catch {
      setLoginError('مفيش اتصال بالسيرفر.');
    } finally {
      setBusy(false);
    }
  }

  function setPrice(key: string, v: string) {
    const n = Number(v);
    setDraft((d) => ({ ...d, [key]: Number.isFinite(n) && n >= 0 ? n : 0 }));
  }

  function toggleHidden(id: string) {
    setHidden((h) => {
      const next = new Set(h);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function applyPercent() {
    const p = Number(percent);
    if (!Number.isFinite(p) || p === 0) return;
    const keys = new Set(rows.filter((r) => visibleItems.some((i) => i.id === r.itemId)).map((r) => r.key));
    setDraft((d) => {
      const next = { ...d };
      keys.forEach((k) => {
        next[k] = Math.max(0, Math.round((d[k] * (1 + p / 100)) / 5) * 5); // round to nearest 5
      });
      return next;
    });
    setPercent('');
  }

  async function save() {
    const prices: PriceData['prices'] = {};
    for (const r of rows) {
      if (draft[r.key] === getBasePrice(r.key)) continue;
      const item = itemsById.get(r.itemId)!;
      if (item.sizes?.length) {
        const sid = r.key.split('::')[1];
        const cur = (prices[r.itemId] as Record<string, number> | undefined) ?? {};
        cur[sid] = draft[r.key];
        prices[r.itemId] = cur;
      } else prices[r.itemId] = draft[r.key];
    }
    const data: PriceData = { prices, hidden: [...hidden] };
    setBusy(true);
    setStatus(null);
    try {
      const res = await fetch('/api/prices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-admin-pin': pin },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error(String(res.status));
      applyPriceData(data);
      setStatus({ ok: true, msg: 'تم الحفظ. الأسعار الجديدة ظاهرة للزباين دلوقتي.' });
    } catch {
      setStatus({ ok: false, msg: 'فشل الحفظ. اتأكد من الكود والاتصال وحاول تاني.' });
    } finally {
      setBusy(false);
    }
  }

  function resetAll() {
    setDraft(Object.fromEntries(rows.map((r) => [r.key, getBasePrice(r.key) ?? 0])));
    setHidden(new Set());
  }

  function logout() {
    sessionStorage.removeItem(PIN_KEY);
    onNavigate('/');
  }

  if (!loggedIn) {
    return (
      <div dir="rtl" className="flex min-h-screen items-center justify-center bg-[#FAF8F5] p-4 text-[#171717]">
        <meta name="robots" content="noindex,nofollow" />
        <form
          onSubmit={(e) => {
            e.preventDefault();
            login(pinInput);
          }}
          className="w-full max-w-xs space-y-3 rounded-xl border border-[#171717]/10 bg-white p-6"
        >
          <h1 className="font-display text-lg font-extrabold">التحكم في الأسعار</h1>
          <input
            type="password"
            inputMode="numeric"
            autoComplete="off"
            autoFocus
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value)}
            placeholder="الكود السري"
            className="min-h-[44px] w-full rounded-lg border border-[#171717]/15 bg-[#FAF8F5] px-3 text-center text-lg tracking-widest"
          />
          {loginError && <p className="text-xs font-semibold text-[#C83225]">{loginError}</p>}
          <button
            type="submit"
            disabled={busy || !pinInput}
            className="min-h-[44px] w-full rounded-lg bg-[#171717] text-sm font-bold text-white disabled:opacity-50"
          >
            دخول
          </button>
          <button type="button" onClick={() => onNavigate('/')} className="w-full text-xs text-[#171717]/60">
            رجوع للموقع
          </button>
        </form>
      </div>
    );
  }

  return (
    <div dir="rtl" className="min-h-screen bg-[#FAF8F5] pb-28 text-[#171717]">
      <meta name="robots" content="noindex,nofollow" />
      <header className="sticky top-0 z-10 border-b border-[#171717]/10 bg-white px-4 py-3">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3">
          <h1 className="font-display text-lg font-extrabold">التحكم في الأسعار</h1>
          <div className="flex items-center gap-2">
            <button onClick={logout} className="min-h-[40px] rounded-lg border border-[#171717]/15 px-3 text-xs font-bold">
              خروج
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-4 px-4 py-5">
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#171717]/10 bg-white p-3">
          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value as MenuCategoryId | 'all')}
            className="min-h-[42px] rounded-lg border border-[#171717]/15 bg-[#FAF8F5] px-3 text-sm font-semibold"
          >
            <option value="all">كل الأقسام</option>
            {MENU_CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name.ar}
              </option>
            ))}
          </select>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث عن صنف..."
            className="min-h-[42px] min-w-[150px] flex-1 rounded-lg border border-[#171717]/15 bg-[#FAF8F5] px-3 text-sm"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#171717]/10 bg-white p-3 text-sm">
          <span className="font-semibold">زيادة/تخفيض نسبة على الأصناف الظاهرة:</span>
          <input
            type="number"
            value={percent}
            onChange={(e) => setPercent(e.target.value)}
            placeholder="مثلاً 10 أو -5"
            className="min-h-[40px] w-28 rounded-lg border border-[#171717]/15 bg-[#FAF8F5] px-2 text-center"
          />
          <span>%</span>
          <button onClick={applyPercent} className="min-h-[40px] rounded-lg bg-[#171717] px-4 text-xs font-bold text-white">
            طبّق
          </button>
          <span className="text-xs text-[#171717]/55">(بيتقرّب لأقرب ٥ جنيه)</span>
        </div>

        <div className="divide-y divide-[#171717]/8 overflow-hidden rounded-xl border border-[#171717]/10 bg-white">
          {visibleItems.map((item) => {
            const isHidden = hidden.has(item.id);
            return (
              <div key={item.id} className={`flex flex-wrap items-center gap-3 px-4 py-3 ${isHidden ? 'opacity-50' : ''}`}>
                <div className="min-w-[180px] flex-1">
                  <p className="text-sm font-bold">{item.name.ar}</p>
                  <p className="text-xs text-[#171717]/50">{item.subGroup?.ar}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {rows
                    .filter((r) => r.itemId === item.id)
                    .map((r) => {
                      const changed = draft[r.key] !== getBasePrice(r.key);
                      return (
                        <label key={r.key} className="flex items-center gap-1.5 text-xs">
                          {r.label && <span className="text-[#171717]/60">{r.label}</span>}
                          <input
                            type="number"
                            inputMode="numeric"
                            min={0}
                            value={draft[r.key]}
                            onChange={(e) => setPrice(r.key, e.target.value)}
                            className={`min-h-[40px] w-20 rounded-lg border px-2 text-center text-sm font-bold tabular-nums ${
                              changed ? 'border-[#E9A83B] bg-[#FFF6E0]' : 'border-[#171717]/15 bg-[#FAF8F5]'
                            }`}
                          />
                          <span className="text-[#171717]/50">{currency}</span>
                        </label>
                      );
                    })}
                  <label className="flex items-center gap-1 ps-2 text-xs">
                    <input type="checkbox" checked={isHidden} onChange={() => toggleHidden(item.id)} />
                    إخفاء
                  </label>
                </div>
              </div>
            );
          })}
          {visibleItems.length === 0 && <p className="p-6 text-center text-sm text-[#171717]/60">مفيش نتائج.</p>}
        </div>
      </main>

      <div className="fixed inset-x-0 bottom-0 border-t border-[#171717]/10 bg-white px-4 py-3">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3">
          <p className={`text-sm font-semibold ${status ? (status.ok ? 'text-green-700' : 'text-[#C83225]') : 'text-[#171717]/60'}`}>
            {status ? status.msg : changedCount ? `${changedCount} تعديل عن الأسعار الأصلية` : 'الأسعار الأصلية'}
          </p>
          <div className="flex gap-2">
            <button onClick={resetAll} className="min-h-[44px] rounded-lg border border-[#171717]/15 px-4 text-xs font-bold">
              رجوع للأسعار الأصلية
            </button>
            <button
              onClick={save}
              disabled={busy}
              className="min-h-[44px] rounded-lg bg-[#A3241A] px-6 text-sm font-bold text-white disabled:opacity-50"
            >
              {busy ? '...' : 'حفظ'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
