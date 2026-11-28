import { useMemo, useState } from 'react';
import type { Save, Update } from '../types';
import { ACH, CASH_BY, CASH_GOAL, GMQ, RULES, SRC, TREE, WEEK } from '../data/plan';
import { SKILLS } from '../data/french';
import { achievements } from '../lib/calc';
import { blank, migrate, SYNC_TXT, type SyncStatus } from '../lib/storage';
import { backupNow, fetchBackup, ghCfg, lastBackup, learned, listBackups, setGhCfg, snaps, snapshot, type Remote } from '../lib/backup';
import { addDays, fmtDMY, monthsUntil, today } from '../lib/dates';
import { Ext, Meter } from '../components/ui';
import { EN, nf, tx } from '../lib/i18n';
import type { Go } from '../types';
import { MoreSwitch } from './Money';

const money = (n: number) => `$${nf(n)}`;
const STATE_TXT = { have: tx('đã có', 'have'), grow: tx('đang luyện', 'training'), next: tx('sắp học', 'next') } as const;

function nextGm() {
  const d = new Date();
  let x = addDays(d, (8 - d.getDay()) % 7);
  if (x.getDay() === 1 && isSameDay(x, d) && (d.getHours() > 9 || (d.getHours() === 9 && d.getMinutes() >= 39))) x = addDays(x, 7);
  return x;
}
const isSameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();

function Week() {
  return (
    <ol className="week">
      {WEEK.map((d) => (
        <li key={d.d} className="day">
          <div><b>{d.d}</b><span className="tag">{d.tag}</span></div>
          <div>
            {d.s.map((b, i) => (
              <div key={i} className="slot">
                <span>{b.t}</span>
                <span>{b.n}{b.k === 'fr' && b.sk && <span className="sk"> · {SKILLS[b.sk].vi}, {b.min} {tx('phút', 'min')}</span>}</span>
              </div>
            ))}
          </div>
        </li>
      ))}
    </ol>
  );
}

function Treasure({ s, update }: { s: Save; update: Update }) {
  const n = monthsUntil(CASH_BY);
  const r = s.set.rate / 100 / 12;
  const g = (1 + r) ** n;
  const proj = r ? s.set.saved * g + s.set.monthly * ((g - 1) / r) : s.set.saved + s.set.monthly * n;
  const need = Math.max(0, r ? ((CASH_GOAL - s.set.saved * g) * r) / (g - 1) : (CASH_GOAL - s.set.saved) / n);
  const field = (k: 'saved' | 'monthly' | 'rate', v: string) => update((x) => { x.set[k] = Math.max(0, Number(v) || 0); });
  return (
    <div className="panel">
      <h3 className="first">{tx('Kho báu: 800.000 CAD tiền mặt trước 11/2041', 'Treasure: 800,000 CAD in cash by 11/2041')}</h3>
      <div className="stat"><div className="row"><span>{tx('Đang có', 'Saved')}</span><b className="nw">{money(s.set.saved)} / {money(CASH_GOAL)}</b></div><Meter v={s.set.saved} max={CASH_GOAL} goal /></div>
      <form className="log" onSubmit={(e) => e.preventDefault()}>
        <label>{tx('Đang có ($)', 'Saved ($)')}<input type="number" min={0} step={100} inputMode="numeric" value={s.set.saved || ''} onChange={(e) => field('saved', e.target.value)} /></label>
        <label>{tx('Để dành mỗi tháng ($)', 'Saved per month ($)')}<input type="number" min={0} step={50} inputMode="numeric" value={s.set.monthly || ''} onChange={(e) => field('monthly', e.target.value)} /></label>
        <label>{tx('Lãi giả định (%/năm)', 'Assumed return (%/year)')}<input type="number" min={0} max={15} step={0.5} inputMode="decimal" value={s.set.rate || ''} placeholder="0" onChange={(e) => field('rate', e.target.value)} /></label>
      </form>
      <p>{tx(`Còn ${n} tháng. Với số đang có, mỗi tháng cần để dành khoảng`, `${n} months to go. From what is saved, that takes about`)} <b>{money(need)}</b>{tx('. Giữ mức', ' a month. At')} {money(s.set.monthly)}/{tx('tháng thì tới 11/2041 có khoảng', 'month, by 11/2041 there would be about')} <b>{money(proj)}</b>.</p>
      <p className="small">{tx('Đây chỉ là phép tính với số bạn nhập, không phải lời khuyên đầu tư. Lãi 0% nghĩa là để tiền mặt.', 'Just arithmetic on the numbers entered, not investment advice. 0% means cash.')}</p>
      <a className="btn ghost sm" href="#money">{tx('Lương, giờ CEC và thu chi ›', 'Pay, CEC hours and spending ›')}</a>
    </div>
  );
}

const WEB_URL = 'https://thuphuong7.github.io/life-sim/';

function Phone() {
  const base = __ARTIFACT__ ? WEB_URL : location.href.split('#')[0];
  const card = `${base}#phrase`;
  const [copied, setCopied] = useState('');
  const copy = async (u: string) => {
    try { await navigator.clipboard.writeText(u); setCopied(tx('Đã chép link.', 'Link copied.')); } catch { setCopied(tx('Trình duyệt chặn chép; bấm giữ vào link để chép tay.', 'The browser blocked copying; long-press the link to copy it.')); }
  };
  if (EN) return (
    <div className="gmgrid">
      <div>
        <h3 className="first">Put the app on the home screen</h3>
        <p><b>Android</b>: open the app link in Chrome → menu ⋮ → <b>Install app</b>. It opens full screen and works offline.</p>
        <p><b>iPhone</b>: Shortcuts → <b>+</b> → <b>Open URLs</b> with the app link → <b>Add to Home Screen</b>.</p>
      </div>
      <div>
        <h3 className="first">A phrase card on every unlock</h3>
        <p><b>Android</b>, with the free MacroDroid app: trigger <b>Device Events → Screen Unlocked</b>, action <b>Applications → Open Website</b> with the phrase card link, constraint <b>Macro(s) Not Invoked Recently: 5 minutes</b>.</p>
        <p><b>iPhone</b>: Shortcuts → Automation → App is opened → Open URLs with the phrase card link.</p>
        <p className="small">Each unlock shows one card: due reviews first, then new phrases, then extra practice. The app also skips a card if one opened in the last 5 minutes.</p>
      </div>
      <div>
        <h3 className="first">French voice</h3>
        <p>The app reads with the phone’s own voices. No sound, or an English voice? Settings → Text-to-speech → Speech Services by Google → download <b>Français (France)</b> or <b>Français (Canada)</b>.</p>
      </div>
      <div className="span-all">
        <p>App link: <code>{base}</code> <button type="button" className="btn ghost sm" onClick={() => copy(base)}>Copy</button></p>
        <p>Phrase card link: <code>{card}</code> <button type="button" className="btn ghost sm" onClick={() => copy(card)}>Copy</button></p>
        {copied && <p className="small" role="status">{copied}</p>}
      </div>
    </div>
  );
  return (
    <div className="gmgrid">
      <div>
        <h3 className="first">Đưa app ra màn hình chính</h3>
        <p><b>Android</b>: mở link app bằng Chrome → menu ⋮ → <b>Cài đặt ứng dụng</b> (Install app). App mở toàn màn hình và chạy được khi offline.</p>
        <p><b>iPhone</b>, dùng app Phím tắt để icon mở bằng Safari:</p>
        <ol className="steps">
          <li>Phím tắt (Shortcuts) → <b>+</b> → thêm tác vụ <b>Mở URL</b> (Open URLs) với link app bên dưới, đặt tên “Life Sim”.</li>
          <li>Mở menu của phím tắt → <b>Thêm vào MH chính</b> (Add to Home Screen).</li>
        </ol>
        <p className="small">Web app không làm được widget hiện số liệu như app thật; widget ở đây là một nút mở nhanh.</p>
      </div>
      <div>
        <h3 className="first">Thẻ cụm từ mỗi lần mở khoá máy</h3>
        <p><b>Android</b>, dùng app MacroDroid (miễn phí):</p>
        <ol className="steps">
          <li>MacroDroid → <b>Thêm macro</b> (Add Macro).</li>
          <li>Trigger: <b>Device Events</b> → <b>Screen Unlocked</b> (mở khoá màn hình).</li>
          <li>Action: <b>Applications</b> → <b>Open Website</b> → dán link thẻ bên dưới. Không chọn “HTTP GET (No web browser)”.</li>
          <li>Constraints → <b>+</b> → <b>MacroDroid Specific</b> → <b>Macro(s) Invoked/Not Invoked Recently</b>: chọn macro này, <b>Not invoked</b>, <b>5 phút</b>. Mở máy lần nữa trong 5 phút thì thẻ không bật.</li>
          <li>Nếu muốn: thêm Constraint <b>Time of Day</b> 6:00–21:00 để đêm khuya không bật.</li>
          <li>Đặt tên “Cụm từ tiếng Pháp” rồi lưu.</li>
        </ol>
        <p><b>iPhone</b> không có trigger mở khoá: Phím tắt → Tự động hoá → <b>+</b> → Ứng dụng → chọn các app hay lướt → <b>Được mở</b> + <b>Chạy ngay lập tức</b> → tác vụ <b>Mở URL</b> với link thẻ.</p>
        <p className="small">Mỗi lần mở máy hiện 1 thẻ: thẻ đến hạn ôn trước, rồi cụm mới (tối đa theo cài đặt), hết thì ôn thêm. Bấm Để sau hoặc nút quay lại là đóng. App cũng tự bỏ qua nếu thẻ đã bật trong 5 phút trước đó.</p>
      </div>
      <div>
        <h3 className="first">Giọng đọc tiếng Pháp</h3>
        <p>App đọc bằng giọng có sẵn trên máy. Bấm Nghe mà không có tiếng, hoặc nghe ra giọng Anh, thì cài giọng Pháp:</p>
        <ol className="steps">
          <li>Cài đặt → <b>Quản lý chung</b> → <b>Chuyển văn bản thành giọng nói</b> (Text-to-speech).</li>
          <li>Công cụ ưu tiên: <b>Dịch vụ lời nói của Google</b> (Speech Services by Google).</li>
          <li>Bấm bánh răng → <b>Cài đặt dữ liệu giọng nói</b> → tải <b>Français (France)</b>, thêm <b>Français (Canada)</b> nếu muốn giọng Québec.</li>
        </ol>
        <p className="small">Chọn giọng Pháp hay Canada ở tab Tiếng Pháp → Cụm từ.</p>
      </div>
      <div className="span-all">
        <p>Link app: <code>{base}</code> <button type="button" className="btn ghost sm" onClick={() => copy(base)}>Chép</button></p>
        <p>Link thẻ cụm từ: <code>{card}</code> <button type="button" className="btn ghost sm" onClick={() => copy(card)}>Chép</button></p>
        {copied && <p className="small" role="status">{copied}</p>}
        <p className="small">Bản này lưu dữ liệu ngay trên điện thoại nên mở là có, không phải tải lại. Thỉnh thoảng vào Sao lưu → Chép dữ liệu để cất một bản phòng khi xoá app. Link cũ có #focus hoặc #checkin giờ cũng mở thẻ cụm từ.</p>
      </div>
    </div>
  );
}


const browserName = () => {
  const u = navigator.userAgent;
  return /SamsungBrowser/.test(u) ? 'Samsung Internet' : /EdgA?\//.test(u) ? 'Edge' : /Firefox|FxiOS/.test(u) ? 'Firefox' : /CriOS|Chrome/.test(u) ? 'Chrome' : /Safari/.test(u) ? 'Safari' : tx('trình duyệt khác', 'another browser');
};

/** Daily copy to a private GitHub repository, restore from it, and which data this browser holds. */
function Backup({ s, replace }: { s: Save; replace: (n: Save) => void }) {
  if (__ARTIFACT__) return <div className="panel"><h3 className="first">{tx('Sao lưu', 'Backup')}</h3><p className="small">{tx('Bản claude.ai lưu thẳng vào tài khoản claude.ai của bạn. Sao lưu GitHub hằng ngày nằm ở bản trên điện thoại (GitHub Pages).', 'The claude.ai version saves straight to your claude.ai account. The daily GitHub backup runs in the phone version (GitHub Pages).')}</p></div>;
  return <BackupGh s={s} replace={replace} />;
}

function BackupGh({ s, replace }: { s: Save; replace: (n: Save) => void }) {
  const [cfg, setCfg] = useState(() => ghCfg());
  const [repo, setRepo] = useState(cfg?.repo ?? 'thuphuong7/life-sim-data');
  const [token, setToken] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [list, setList] = useState<Remote[] | null>(null);
  const [pick, setPick] = useState<{ path: string; save: Save; learned: number; at: string } | null>(null);
  const last = lastBackup();
  const base = __ARTIFACT__ ? 'https://thuphuong7.github.io/life-sim/' : location.href.split('#')[0];
  const why = (w: string) => w === 'auth' ? tx('Mã sai hoặc hết hạn.', 'The token is wrong or expired.') : w === 'repo' ? tx('Không thấy kho, hoặc mã không có quyền với kho này.', 'Repository not found, or the token has no access to it.') : w === 'empty' ? tx('Chưa có dữ liệu để sao lưu.', 'Nothing to back up yet.') : tx('Không có mạng.', 'No connection.');
  const save = () => { const c = { repo: repo.trim(), token: token.trim() || cfg?.token || '' }; if (!c.token || !c.repo) return; setGhCfg(c); setCfg(c); setToken(''); setMsg(tx('Đã lưu cài đặt trên máy này.', 'Saved on this device.')); };
  const now = async () => { setBusy(true); const r = await backupNow(s); setBusy(false); setMsg(r.ok ? tx('Đã sao lưu lên GitHub.', 'Backed up to GitHub.') : why(r.why)); };
  const browse = async () => { setBusy(true); try { setList(await listBackups()); setMsg(''); } catch (e) { setMsg(why((e as Error).message === '404' ? 'repo' : (e as Error).message === '401' ? 'auth' : 'net')); } setBusy(false); };
  const open = async (path: string) => { setBusy(true); try { setPick({ path, ...(await fetchBackup(path)) }); } catch { setMsg(tx('Không mở được bản này.', 'Could not open this copy.')); } setBusy(false); };
  return (
    <div className="panel">
      <h3 className="first">{tx('Sao lưu tự động', 'Automatic backup')}</h3>
      <p><b>{tx('Dữ liệu trên trình duyệt này', 'Data in this browser')}</b>: {browserName()} · {tx(`đã học ${learned(s)} cụm · ${s.hist.length} việc đã nộp`, `${learned(s)} phrases learned · ${s.hist.length} completions`)}</p>
      <p className="small">{tx('Mỗi trình duyệt giữ một bộ dữ liệu riêng. App và thẻ cụm từ phải mở cùng một trình duyệt (Chrome), nếu không sẽ thấy như bị học lại từ đầu.', 'Each browser keeps its own data. The app and the phrase card must open in the same browser (Chrome), or it looks like progress was reset.')}</p>
      <p>{tx('Bản trên GitHub', 'GitHub copy')}: <b>{last ? fmtDMY(new Date(last)) + ' ' + new Date(last).toLocaleTimeString() : tx('chưa có', 'none yet')}</b> · {tx('trên máy', 'on device')}: {snaps().length} {tx('bản', 'copies')}</p>
      <form className="log" onSubmit={(e) => { e.preventDefault(); save(); }}>
        <label>{tx('Kho riêng tư', 'Private repository')}<input type="text" value={repo} onChange={(e) => setRepo(e.target.value)} autoCapitalize="off" spellCheck={false} /></label>
        <label>{cfg ? tx('Mã GitHub (đã lưu; dán mã mới để thay)', 'GitHub token (saved; paste a new one to replace)') : tx('Mã GitHub (fine-grained token)', 'GitHub fine-grained token')}<input type="password" value={token} onChange={(e) => setToken(e.target.value)} autoComplete="off" placeholder="github_pat_…" /></label>
        <button className="btn" type="submit" disabled={!repo.trim() || (!token.trim() && !cfg)}>{tx('Lưu cài đặt', 'Save settings')}</button>
      </form>
      <div className="acts">
        <button type="button" className="btn ghost sm" disabled={!cfg || busy} onClick={now}>{tx('Sao lưu ngay', 'Back up now')}</button>
        <button type="button" className="btn ghost sm" disabled={!cfg || busy} onClick={browse}>{tx('Khôi phục từ GitHub', 'Restore from GitHub')}</button>
        {cfg && <button type="button" className="btn ghost sm danger" onClick={() => { setGhCfg(null); setCfg(null); setMsg(tx('Đã xoá mã khỏi máy này.', 'Token removed from this device.')); }}>{tx('Xoá mã', 'Remove token')}</button>}
      </div>
      {busy && <p className="small" role="status">{tx('Đang làm…', 'Working…')}</p>}
      {msg && <p className="small" role="status">{msg}</p>}
      {list && (
        <ul className="loglist">
          {list.length === 0 && <li>{tx('Chưa có bản nào.', 'No copies yet.')}</li>}
          {list.map((b) => <li key={b.path}><span>{b.name.replace('.json', '')}</span><button type="button" className="btn ghost sm" onClick={() => open(b.path)}>{tx('Xem', 'Open')}</button></li>)}
        </ul>
      )}
      {pick && (
        <div className="confirm" role="alertdialog" aria-label={tx('Xác nhận khôi phục', 'Confirm restore')}>
          <p>{tx(`Bản ${fmtDMY(new Date(pick.at))}: ${pick.learned} cụm đã học, ${pick.save.hist.length} việc đã nộp. Hiện tại: ${learned(s)} cụm, ${s.hist.length} việc. Thay dữ liệu trên máy bằng bản này?`, `Copy of ${fmtDMY(new Date(pick.at))}: ${pick.learned} phrases, ${pick.save.hist.length} completions. Now: ${learned(s)} phrases, ${s.hist.length} completions. Replace the data on this device with it?`)}</p>
          <div className="acts">
            <button type="button" className="btn danger" onClick={() => { snapshot(s, true); replace(pick.save); setPick(null); setList(null); setMsg(tx('Đã khôi phục. Bản cũ trên máy vẫn được cất lại.', 'Restored. The previous data is kept as a copy on this device.')); }}>{tx('Khôi phục', 'Restore')}</button>
            <button type="button" className="btn ghost" onClick={() => setPick(null)}>{tx('Huỷ', 'Cancel')}</button>
          </div>
        </div>
      )}
      <details>
        <summary>{tx('Cài lần đầu (khoảng 5 phút)', 'First-time setup (about 5 minutes)')}</summary>
        <ol className="steps">
          <li>{tx('github.com → New repository → tên life-sim-data → chọn Private → tích Add a README → Create.', 'github.com → New repository → name life-sim-data → Private → tick Add a README → Create.')}</li>
          <li>{tx('Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token. Repository access: Only select repositories → life-sim-data. Permissions → Contents: Read and write. Expiration: 1 năm.', 'Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token. Repository access: Only select repositories → life-sim-data. Permissions → Contents: Read and write. Expiration: 1 year.')}</li>
          <li>{tx('Chép mã (bắt đầu bằng github_pat_), dán vào ô Mã GitHub ở trên, bấm Lưu cài đặt rồi Sao lưu ngay. Không gửi mã này cho ai, kể cả Claude.', 'Copy the token (starts with github_pat_), paste it above, Save settings, then Back up now. Do not send this token to anyone, Claude included.')}</li>
          <li>{tx('MacroDroid → Thêm macro → Trigger: Date/Time → Day/Time Trigger, 23:50, mọi ngày → Action: Open Website với link bên dưới → lưu tên “Sao lưu Life Sim”.', 'MacroDroid → Add macro → Trigger: Date/Time → Day/Time Trigger, 23:50, every day → Action: Open Website with the link below → name it “Life Sim backup”.')} <code>{base}#backup</code></li>
          <li>{tx('Cài đặt Android → Ứng dụng → Chọn ứng dụng mặc định → Ứng dụng trình duyệt → Chrome, để MacroDroid luôn mở bằng Chrome, cùng chỗ với app.', 'Android Settings → Apps → Default apps → Browser app → Chrome, so MacroDroid always opens Chrome, where the app is.')}</li>
        </ol>
      </details>
    </div>
  );
}

function Data({ s, update, replace, sync }: { s: Save; update: Update; replace: (n: Save) => void; sync: SyncStatus }) {
  const [txt, setTxt] = useState('');
  const [ask, setAsk] = useState<null | 'reset' | 'import'>(null);
  const [pending, setPending] = useState<Save | null>(null);
  const [msg, setMsg] = useState('');
  const json = useMemo(() => JSON.stringify(s), [s]);
  const copy = async () => {
    try { await navigator.clipboard.writeText(json); setMsg(tx('Đã chép dữ liệu. Dán vào ghi chú hoặc email để cất.', 'Data copied. Paste it into a note or email to keep it.')); } catch { setMsg(tx('Trình duyệt chặn chép.', 'The browser blocked copying.')); }
  };
  const download = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
    a.download = `life-sim-${today()}.json`;
    a.click();
  };
  const parse = (t: string) => {
    try { setPending(migrate(JSON.parse(t))); setAsk('import'); setMsg(''); } catch { setMsg(tx('Không đọc được dữ liệu này.', 'Could not read this data.')); }
  };
  const num = (k: 'teerPlan' | 'frPlan' | 'frNeed', v: string) => update((x) => { x.set[k] = Math.max(0, Number(v) || 0); });
  return (
    <div className="cols">
      <div className="panel">
        <h3 className="first">{tx('Cài đặt', 'Settings')}</h3>
        <form className="log" onSubmit={(e) => e.preventDefault()}>
          <label>{tx('Giờ làm bánh dự kiến/tuần', 'Planned baking hours/week')}<input type="number" min={0} max={60} step={0.5} inputMode="decimal" value={s.set.teerPlan} onChange={(e) => num('teerPlan', e.target.value)} /></label>
          <label>{tx('Giờ tiếng Pháp dự kiến/tuần', 'Planned French hours/week')}<input type="number" min={0} max={60} step={0.5} inputMode="decimal" value={s.set.frPlan} onChange={(e) => num('frPlan', e.target.value)} /></label>
          <label>{tx('Giờ tiếng Pháp cần có', 'French hours needed')}<input type="number" min={0} max={2000} step={10} inputMode="numeric" value={s.set.frNeed} onChange={(e) => num('frNeed', e.target.value)} /></label>
        </form>
        <p className="small">{tx('Dự báo dùng các số này cho tới khi có 4 tuần dữ liệu. 24 giờ/tuần là ca thứ 3–5, 8 tiếng mỗi ngày.', 'Forecasts use these until there are 4 weeks of data. 24 h/week is Tuesday to Thursday, 8 hours a day.')}</p>
        <p className="small" role="status">{tx('Lưu trữ', 'Storage')}: {SYNC_TXT[sync]}</p>
      </div>
      <div className="panel">
        <h3 className="first">{tx('Sao lưu dữ liệu', 'Backup')}</h3>
        <div className="acts">
          <button type="button" className="btn" onClick={copy}>{tx('Chép dữ liệu (JSON)', 'Copy data (JSON)')}</button>
          {!__ARTIFACT__ && <button type="button" className="btn ghost" onClick={download}>{tx('Tải file', 'Download file')}</button>}
        </div>
        <label className="fld">{tx('Nhập lại từ JSON', 'Restore from JSON')}
          <textarea rows={3} value={txt} onChange={(e) => setTxt(e.target.value)} placeholder='{"v":2, …}' />
        </label>
        <div className="acts">
          <button type="button" className="btn ghost" disabled={!txt.trim()} onClick={() => parse(txt)}>{tx('Nhập', 'Restore')}</button>
          <label className="btn ghost file">{tx('Chọn file', 'Choose file')}<input type="file" accept="application/json,.json" onChange={async (e) => { const f = e.target.files?.[0]; if (f) parse(await f.text()); }} /></label>
          <button type="button" className="btn ghost danger" onClick={() => setAsk('reset')}>{tx('Xoá hết tiến độ', 'Erase all progress')}</button>
        </div>
        {ask && (
          <div className="confirm" role="alertdialog" aria-label={tx('Xác nhận', 'Confirm')}>
            <p>{ask === 'reset' ? tx('Xoá toàn bộ tiến độ? Không hoàn tác được.', 'Erase all progress? This cannot be undone.') : tx('Thay toàn bộ tiến độ hiện tại bằng dữ liệu vừa nhập?', 'Replace all current progress with the data just loaded?')}</p>
            <div className="acts">
              <button type="button" className="btn danger" onClick={() => { replace(ask === 'reset' || !pending ? blank() : pending); setMsg(ask === 'reset' ? tx('Đã xoá tiến độ.', 'Progress erased.') : tx('Đã nhập dữ liệu.', 'Data restored.')); setAsk(null); setTxt(''); }}>{tx('Đồng ý', 'Yes')}</button>
              <button type="button" className="btn ghost" onClick={() => setAsk(null)}>{tx('Huỷ', 'Cancel')}</button>
            </div>
          </div>
        )}
        {msg && <p className="small" role="status">{msg}</p>}
      </div>
    </div>
  );
}

export function More({ s, update, replace, sync, go }: { s: Save; update: Update; replace: (n: Save) => void; sync: SyncStatus; go: Go }) {
  const dyn = achievements(s);
  return (
    <>
      <section className="band" aria-labelledby="week-h">
        <div className="wrap">
          <MoreSwitch cur="more" go={go} />
          <h2 id="week-h">{tx('Một tuần trong game', 'A week in the game')}</h2>
          <p className="lead">{tx('Từ 08/12: ca JJ Bean 5:00–13:00 thứ 3–5, thêm ca thứ 6 nếu được xếp; mọi việc học đặt sau 13:00 những ngày đi làm. Trước 08/12 các ngày trong tuần là ngày rảnh. Tiếng Pháp khoảng 9,5 giờ mỗi tuần, chia đều 7 ngày.', 'From 08/12: JJ Bean shifts 5:00–13:00 Tuesday to Thursday, plus Friday if scheduled; all study goes after 13:00 on work days. Before 08/12 weekdays are free. About 9.5 hours of French a week, spread over 7 days.')}</p>
          <Week />
        </div>
      </section>
      <section className="band alt" aria-labelledby="gold-h">
        <div className="wrap cols">
          <div>
            <h2 id="gold-h">{tx('Kho báu', 'Treasure')}</h2>
            <Treasure s={s} update={update} />
          </div>
          <div>
            <h2>{tx('Cây kỹ năng mang theo được', 'Portable skill tree')}</h2>
            <p className="lead">{tx('●●● dùng được ở hầu hết các nước. ●● chủ yếu ở Bắc Mỹ. ● chứng chỉ chỉ có giá trị ở BC, nhưng kỹ năng vẫn mang theo.', '●●● useful in most countries. ●● mostly North America. ● the certificate counts only in BC, but the skill travels.')}</p>
            <div className="treegrid">
              {TREE.map((b) => (
                <div key={b.b} className="branch">
                  <h3>{b.b}</h3>
                  {b.n.map(([name, st, port]) => (
                    <div key={name} className="node"><span>{name} <span aria-label={tx(`${port} trên 3`, `${port} of 3`)}>{'●'.repeat(port)}</span></span><em className={st}>{STATE_TXT[st]}</em></div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
      <section className="band" aria-labelledby="ach-h">
        <div className="wrap">
          <h2 id="ach-h">{tx('Thành tựu', 'Achievements')}</h2>
          <div className="achgrid">
            {ACH.map(([n, d, earned, q]) => {
              const on = earned === 1 || (!!q && !!s.done[q]);
              return <div key={n} className={`ach${on ? '' : ' off'}`}><b>{n}</b>{on ? d : tx('Chưa mở', 'Locked')}</div>;
            })}
            {dyn.map((a) => <div key={a.n} className={`ach${a.on ? '' : ' off'}`}><b>{a.n}</b>{a.d}</div>)}
          </div>
        </div>
      </section>
      <section className="band alt" aria-labelledby="phone-h">
        <div className="wrap">
          <h2 id="phone-h">{tx('Điện thoại: cài app và thẻ cụm từ', 'Phone: install the app and the phrase card')}</h2>
          <p className="lead">{tx('Cài bản web lên màn hình chính để mở như app thật, dữ liệu lưu ngay trên máy. Mỗi lần mở khoá máy, một thẻ cụm từ tiếng Pháp bật lên.', 'Install the web version on the home screen to open it like a real app, with data kept on the phone. Every unlock shows a French phrase card.')}</p>
          <Phone />
        </div>
      </section>
      <section className="band gm" aria-labelledby="gm-h">
        <div className="wrap gmgrid">
          <div>
            <h2 id="gm-h">{tx('Phiên Game Master', 'Game Master session')}</h2>
            <p>{tx('Mỗi thứ 2 lúc 9:39 sáng, Claude mở một phiên phỏng vấn ngắn để cập nhật bản đồ. Phiên tới:', 'Every Monday at 9:39 a.m., Claude runs a short interview to update the map. Next session:')} {fmtDMY(nextGm())}.</p>
            <h3>{tx('Câu hỏi cho phiên tới', 'Questions for the next session')}</h3>
            <ol>{GMQ.map((q) => <li key={q}>{q}</li>)}</ol>
          </div>
          <div>
            <h2>{tx('Luật chơi', 'Rules')}</h2>
            <ul>{RULES.map((r) => <li key={r}>{r}</li>)}</ul>
            <p className="small">{tx('Bốn luật đầu lấy từ sách 《高性价比人生指南》, mục 23, điều 9, 10, 14 và 15.', 'The first four rules come from the book 《高性价比人生指南》, section 23, items 9, 10, 14 and 15.')}</p>
          </div>
        </div>
      </section>
      <section className="band" aria-labelledby="data-h">
        <div className="wrap">
          <h2 id="data-h">{tx('Cài đặt và dữ liệu', 'Settings and data')}</h2>
          <Data s={s} update={update} replace={replace} sync={sync} />
          <Backup s={s} replace={replace} />
        </div>
      </section>
      <footer className="band src alt">
        <div className="wrap">
          <h2>{tx('Nguồn', 'Sources')}</h2>
          <ul>{SRC.map(([n, u]) => <li key={u}><Ext href={u}>{n}</Ext></li>)}</ul>
        </div>
      </footer>
    </>
  );
}
