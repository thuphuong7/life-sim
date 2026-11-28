import { useEffect, useRef, useState } from 'react';
import type { Entry, Pending, Save } from './types';
import { Avatar, Hud } from './components/Hud';
import { Icon } from './components/ui';
import { Submit } from './components/Submit';
import { useStore } from './lib/store';
import { xpOf } from './lib/calc';
import { applyEntry, revertEntry } from './lib/actions';
import { Today } from './views/Today';
import { PhrasePop } from './views/Phrase';
import { MapView } from './views/MapView';
import { French } from './views/French';
import { History, Quests } from './views/Quests';
import { More } from './views/More';
import { Money } from './views/Money';
import { tx } from './lib/i18n';
import { applyPay, cleanStubs, decodePay, overWeeks, type PayDoc } from './lib/pay';
import { watchPayDoc } from './lib/storage';
import { backupNow, betterSnap, dismissSnaps, fromSnap, ghCfg, lastBackup, learned, snapshot, type Snap } from './lib/backup';
import { fmtDMY } from './lib/dates';

const NAV = [['today', tx('Hôm nay', 'Today')], ['map', tx('Bản đồ', 'Map')], ['french', tx('Tiếng Pháp', 'French')], ['quests', tx('Nhiệm vụ', 'Quests')], ['more', tx('Thêm', 'More')]] as const;
type Main = (typeof NAV)[number][0];

/** Routes are plain #names: #today, #map, #french, #french-grammar…, #quests, #history, #more, #money (under More), and #phrase for the phrase card
 *  (#focus and #checkin, the old phone links, open the phrase card too). */
function parse(hash: string) {
  const h = hash.replace(/^#/, '');
  const main: Main = h.startsWith('french') ? 'french' : h === 'history' ? 'quests' : h === 'money' ? 'more' : NAV.some(([k]) => k === h) ? (h as Main) : 'today';
  const pop = h === 'phrase' || h === 'focus' || h === 'checkin';
  return { main, sub: h.startsWith('french-') ? h.slice(7) : h === 'history' || h === 'money' ? h : '', pop };
}

/** The phone opens #phrase on every unlock. Within 5 minutes of the last card it opened, the card stays closed. */
const POP_KEY = 'phuong-lifesim-pop';
const POP_GAP = 5 * 60_000;
function autoPopOk(now = Date.now()) {
  try {
    const last = Number(localStorage.getItem(POP_KEY)) || 0;
    if (now >= last && now - last < POP_GAP) return false;
    localStorage.setItem(POP_KEY, String(now));
  } catch { /* no storage here: always show */ }
  return true;
}

export default function App() {
  const store = useStore();
  const { s } = store;
  const [route, setRoute] = useState(() => parse(location.hash));
  const [pop, setPop] = useState(() => route.pop && autoPopOk());
  const [pending, setPending] = useState<Pending | null>(null);

  /** Leaves a #phrase address for #today, without adding a history entry. */
  const toToday = () => {
    if (/^#(phrase|focus|checkin)$/.test(location.hash)) {
      try { history.replaceState(null, '', '#today'); } catch { /* some frames refuse; the view still changes */ }
      setRoute(parse('#today'));
    }
  };
  useEffect(() => { if (route.pop && !pop) toToday(); }, []); // opened again within 5 minutes

  useEffect(() => {
    const on = () => {
      const r = parse(location.hash);
      setRoute(r);
      if (r.pop) {
        if (autoPopOk()) setPop(true);
        else toToday();
      }
    };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);

  const go = (h: string) => {
    if (location.hash === `#${h}`) setRoute(parse(`#${h}`));
    else location.hash = h;
    window.scrollTo({ top: 0 });
  };
  const closePop = () => {
    setPop(false);
    toToday();
  };

  // "+N XP" appears only right after the player confirms a submission.
  const xp = xpOf(s);
  const prev = useRef(xp);
  const confirmed = useRef(false);
  const [toast, setToast] = useState<{ n: number; k: number } | null>(null);
  useEffect(() => {
    const d = xp - prev.current;
    prev.current = xp;
    if (confirmed.current && d > 0) setToast({ n: d, k: Date.now() });
    confirmed.current = false;
  }, [s]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 1800);
    return () => window.clearTimeout(t);
  }, [toast]);

  const update = store.update;

  // Pay stubs from Claude: a #pay=… link on the phone, or the game/pay document in the artifact.
  const cur = useRef(s);
  cur.current = s;
  const [payMsg, setPayMsg] = useState('');
  const [restore, setRestore] = useState<Snap | null>(null);
  const [backupMsg, setBackupMsg] = useState('');
  useEffect(() => { if (!backupMsg) return; const t = window.setTimeout(() => setBackupMsg(''), 8000); return () => window.clearTimeout(t); }, [backupMsg]);
  const takePay = (d: PayDoc | null) => {
    if (!d) { setPayMsg(tx('Link cập nhật lương bị hỏng. Nhờ Claude gửi lại.', 'This pay update link is broken. Ask Claude to resend it.')); return; }
    if (cur.current.payAt && d.at <= cur.current.payAt) return;
    update((x) => { applyPay(x, d); });
    const over = overWeeks({ ...cur.current, pay: d.stubs });
    setPayMsg(over.length
      ? tx(`Đã cập nhật ${d.stubs.length} phiếu lương. Cảnh báo: ${over.length} tuần làm quá 30 giờ.`, `Updated ${d.stubs.length} pay stubs. Warning: ${over.length} week(s) over 30 hours.`)
      : tx(`Đã cập nhật ${d.stubs.length} phiếu lương.`, `Updated ${d.stubs.length} pay stubs.`));
  };
  useEffect(() => {
    if (!store.ready) return;
    const m = /^#pay=([\w-]+)/.exec(location.hash);
    if (m) {
      takePay(decodePay(m[1]));
      try { history.replaceState(null, '', '#money'); } catch { /* the view still changes */ }
      setRoute(parse('#money'));
    }
    // Safety copies: one on this device, one in the private GitHub repository (23:50 via #backup, or once a day on opening).
    snapshot(cur.current);
    const better = betterSnap(cur.current);
    if (better) setRestore(better);
    const nightly = /^#backup$/.test(location.hash);
    if (nightly || (ghCfg() && Date.now() - (Date.parse(lastBackup()) || 0) > 20 * 3600_000 && !better)) {
      backupNow(cur.current).then((r) => {
        if (nightly) setBackupMsg(r.ok ? tx(`Đã sao lưu lên GitHub lúc ${new Date(r.at).toLocaleTimeString()}.`, `Backed up to GitHub at ${new Date(r.at).toLocaleTimeString()}.`)
          : r.why === 'nocfg' ? tx('Chưa cài sao lưu GitHub: vào Thêm → Cài đặt và dữ liệu.', 'GitHub backup is not set up: see More → Settings and data.')
          : r.why === 'auth' ? tx('Mã GitHub hết hạn hoặc sai. Vào Thêm → Cài đặt và dữ liệu để dán mã mới.', 'The GitHub token is wrong or expired. Paste a new one under More → Settings and data.')
          : r.why === 'repo' ? tx('Không thấy kho life-sim-data. Kiểm tra tên kho trong Cài đặt.', 'The life-sim-data repository was not found. Check its name in Settings.')
          : r.why === 'empty' ? tx('Máy này chưa có dữ liệu nên không sao lưu (để không ghi đè bản tốt).', 'Nothing on this device yet, so no backup (a good copy is never overwritten).')
          : tx('Không có mạng, chưa sao lưu được. App sẽ thử lại lần mở sau.', 'No connection; the backup will be retried next time.'));
      });
      if (nightly) { try { history.replaceState(null, '', '#today'); } catch { /* fine */ } setRoute(parse('#today')); }
    }
    watchPayDoc((raw) => {
      const r = raw as { at?: unknown; stubs?: unknown };
      if (typeof r?.at === 'string') takePay({ at: r.at, stubs: cleanStubs(r.stubs) });
    });
  }, [store.ready]); // eslint-disable-line react-hooks/exhaustive-deps
  const ask = (p: Pending) => setPending(p);
  const confirm = (e: Entry) => { confirmed.current = true; update((x: Save) => applyEntry(x, e)); setPending(null); };
  const revert = (id: string) => update((x: Save) => revertEntry(x, id));

  if (!store.ready) {
    return <div className="loading" role="status"><Avatar />{tx('Đang tải tiến độ…', 'Loading progress…')}</div>;
  }

  return (
    <>
      <Hud s={s} xp={xp} />
      <nav className="nav" aria-label={tx('Các màn hình', 'Screens')}>
        {NAV.map(([k, n]) => (
          <a key={k} href={`#${k}`} aria-current={route.main === k ? 'page' : undefined} onClick={() => window.scrollTo({ top: 0 })}>
            <Icon n={k} /><span>{n}</span>
          </a>
        ))}
      </nav>
      <main>
        {route.main === 'today' && <Today s={s} ask={ask} revert={revert} go={go} onPhrase={() => setPop(true)} />}
        {route.main === 'map' && <MapView s={s} />}
        {route.main === 'french' && <French s={s} update={update} sub={route.sub} go={go} ask={ask} revert={revert} onPhrase={() => setPop(true)} />}
        {route.main === 'quests' && (route.sub === 'history'
          ? <History s={s} revert={revert} go={go} />
          : <Quests s={s} update={update} ask={ask} revert={revert} go={go} />)}
        {route.main === 'more' && (route.sub === 'money'
          ? <Money s={s} update={update} go={go} />
          : <More s={s} update={update} replace={store.replace} sync={store.sync} go={go} />)}
      </main>
      {pop && <PhrasePop s={s} update={update} close={closePop} />}
      {pending && <Submit p={pending} onCancel={() => setPending(null)} onConfirm={confirm} />}
      {toast && <div className="toast" key={toast.k} role="status">+{toast.n} XP</div>}
      {restore && (
        <div className="modal" role="alertdialog" aria-modal="true" aria-labelledby="rs-h">
          <div className="sheet">
            <h2 id="rs-h">{tx('Khôi phục tiến độ?', 'Restore progress?')}</h2>
            <p className="lead">{tx(`Máy này có bản lưu ngày ${fmtDMY(new Date(restore.at))} với ${restore.learned} cụm đã học, nhiều hơn hiện tại (${learned(s)} cụm).`, `This device has a copy from ${fmtDMY(new Date(restore.at))} with ${restore.learned} phrases learned, more than now (${learned(s)}).`)}</p>
            <div className="acts">
              <button type="button" className="btn" autoFocus onClick={() => { store.replace(fromSnap(restore)); setRestore(null); }}>{tx('Khôi phục bản đó', 'Restore that copy')}</button>
              <button type="button" className="btn ghost" onClick={() => { dismissSnaps(); snapshot(s, true); setRestore(null); }}>{tx('Giữ như hiện tại', 'Keep as it is')}</button>
            </div>
          </div>
        </div>
      )}
      {backupMsg && <div className="toast wide" role="status" onClick={() => setBackupMsg('')}>{backupMsg}</div>}
      {payMsg && (
        <div className="modal" role="alertdialog" aria-modal="true" aria-labelledby="pay-h">
          <div className="sheet">
            <h2 id="pay-h">{tx('Phiếu lương', 'Pay stubs')}</h2>
            <p className="lead">{payMsg}</p>
            <div className="acts"><button type="button" className="btn" autoFocus onClick={() => setPayMsg('')}>OK</button></div>
          </div>
        </div>
      )}
    </>
  );
}
