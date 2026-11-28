import { useEffect, useMemo, useRef, useState } from 'react';
import type { Go, Save, Stmt, Update } from '../types';
import { APP_URL, CEC_H } from '../data/plan';
import { cecDate } from '../lib/calc';
import { CEC_WEEK_MAX, cecTotal, cecWeeks, covered, depositFor, overWeeks, payMonths } from '../lib/pay';
import { CATS, allTx, analyse, byMonth, errText, getSample, isSpend, type Cat } from '../lib/money';
import { addDays, fmtDM, fmtDMY, fmtMY, parseISO } from '../lib/dates';
import { LOCALE, nf, tx } from '../lib/i18n';

/** pdf.js only goes into the claude.ai build, where Claude can read the text. */
const readPdf = __ARTIFACT__ ? (b: ArrayBuffer) => import('../lib/pdf').then((m) => m.pdfText(b)) : null;
import { Ext, Meter, Tabs } from '../components/ui';

const cad = (n: number) => n.toLocaleString(LOCALE, { style: 'currency', currency: 'CAD', maximumFractionDigits: 2 });
const cad0 = (n: number) => n.toLocaleString(LOCALE, { style: 'currency', currency: 'CAD', maximumFractionDigits: 0 });
const monthName = (ym: string) => { const [y, m] = ym.split('-').map(Number); return new Date(y, m - 1, 1).toLocaleDateString(LOCALE, { month: 'long', year: 'numeric' }); };
const SRC_TXT = { stub: tx('phiếu lương', 'pay stub'), plan: tx('chia theo lịch', 'spread by schedule'), log: tx('ghi tay', 'typed') } as const;

/** Switch between the main More page and this one, like Quests ↔ History. */
export function MoreSwitch({ cur, go }: { cur: 'more' | 'money'; go: Go }) {
  return <Tabs items={[['more', tx('Tổng hợp', 'Overview')], ['money', tx('Tiền & giờ CEC', 'Money & CEC hours')]] as const} value={cur} onChange={(k) => go(k)} label={tx('Mục Thêm', 'More sections')} />;
}

function Pay({ s }: { s: Save }) {
  const [all, setAll] = useState(false);
  const weeks = cecWeeks(s);
  const over = overWeeks(s);
  const months = payMonths(s);
  const total = cecTotal(s);
  const shown = all ? [...weeks].reverse() : [...weeks].reverse().slice(0, 10);
  return (
    <>
      <p className="lead">{tx(
        'Mỗi kỳ lương, gửi phiếu lương (ảnh chụp, PDF hoặc Word) cho Claude trong Project Life Management. Claude lưu phiếu vào thư mục Drive “baker paystub - CEC time”, ghi vào bảng giờ, rồi gửi link cập nhật app. Mỗi tuần chỉ claim tối đa 30 giờ CEC; giờ làm thực tế vẫn được ghi đủ.',
        'Each pay period, Phương sends her pay stub (photo, PDF or Word) to Claude, which files it in the Drive folder “baker paystub - CEC time”, updates the hours table and sends a link that updates this app. At most 30 CEC hours count per week; actual hours are still recorded.')}</p>
      {over.length > 0 && (
        <div className="panel alert" role="alert">
          <h3 className="first">{tx(`${over.length} tuần làm quá 30 giờ`, `${over.length} week(s) over 30 hours`)}</h3>
          <ul>{over.map((w) => <li key={w.wk}>{tx(`Tuần ${fmtDM(parseISO(w.wk))}: làm ${nf(w.h, 2)} giờ, claim CEC ${CEC_WEEK_MAX} giờ`, `Week of ${fmtDM(parseISO(w.wk))}: worked ${nf(w.h, 2)} h, CEC claim ${CEC_WEEK_MAX} h`)}</li>)}</ul>
          <p className="small">{tx('Giờ trên 30 không tính cho CEC. Phần dư vẫn được ghi ở bảng dưới.', 'Hours above 30 do not count toward CEC. The extra is still recorded below.')}</p>
        </div>
      )}
      <div className="cols">
        <div className="panel">
          <h3 className="first">{tx('Giờ CEC từ phiếu lương', 'CEC hours from pay stubs')}</h3>
          <div className="stat"><div className="row"><span>{tx('Đã claim', 'Claimed')}</span><b className="nw">{nf(Math.min(total, CEC_H), 2)}/{nf(CEC_H)}</b></div><Meter v={total} max={CEC_H} goal={total >= CEC_H} /></div>
          <p>{tx('Đủ 1.560 giờ khoảng', '1,560 hours around')} <b>{fmtMY(cecDate(s))}</b>.</p>
          <p className="small">{tx(`Tuần chưa có phiếu lương thì dùng số ghi tay ở tab Nhiệm vụ. Dự báo dùng ${s.set.teerPlan} giờ/tuần cho tới khi có 4 tuần dữ liệu.`, `Weeks without a stub use the hours typed under Quests. The forecast uses ${s.set.teerPlan} h/week until there are 4 weeks of data.`)}</p>
        </div>
        <div className="panel">
          <h3 className="first">{tx('Lương theo tháng', 'Pay by month')}</h3>
          {months.length === 0 && <p className="small">{tx('Chưa có phiếu lương nào. Kỳ lương đầu ở JJ Bean sẽ hiện ở đây.', 'No pay stubs yet. The first JJ Bean pay period will show here.')}</p>}
          {months.length > 0 && (
            <div className="scroll">
              <table className="mocks">
                <thead><tr><th>{tx('Tháng nhận', 'Paid in')}</th><th>{tx('Giờ', 'Hours')}</th><th>{tx('Trước thuế', 'Gross')}</th><th>{tx('Thực nhận', 'Net')}</th><th>{tx('Sao kê', 'Bank')}</th></tr></thead>
                <tbody>
                  {months.map((m) => {
                    const checked = m.stubs.filter((st) => covered(st, s.stmts));
                    const ok = checked.filter((st) => depositFor(st, s.stmts));
                    return (
                      <tr key={m.ym}>
                        <td>{monthName(m.ym)}</td>
                        <td className="num">{nf(m.h, 2)}</td>
                        <td className="num">{cad(m.gross)}</td>
                        <td className="num"><b>{cad(m.net)}</b></td>
                        <td>{checked.length === 0 ? <span className="small">{tx('chưa có sao kê', 'no statement yet')}</span>
                          : ok.length === checked.length ? <span className="badge ok">{tx('khớp', 'matches')} {ok.length}/{checked.length}</span>
                          : <span className="badge err">{tx('thiếu', 'missing')} {checked.length - ok.length}</span>}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          <p className="small">{tx('Tính theo ngày nhận lương. Cột Sao kê so tiền thực nhận với tiền vào tài khoản trong sao kê bạn đã phân tích ở tab Thu chi.', 'Counted by pay date. The Bank column compares net pay with deposits in the statements analysed under Income & spending.')}</p>
        </div>
      </div>
      <h3>{tx('Giờ theo tuần', 'Hours by week')}</h3>
      {weeks.length === 0 ? <p className="small">{tx('Chưa có tuần nào.', 'No weeks yet.')}</p> : (
        <div className="scroll">
          <table className="mocks">
            <thead><tr><th>{tx('Tuần bắt đầu', 'Week of')}</th><th>{tx('Giờ thực tế', 'Actual')}</th><th>{tx('Giờ claim CEC', 'CEC claim')}</th><th>{tx('Nguồn', 'Source')}</th></tr></thead>
            <tbody>
              {shown.map((w) => (
                <tr key={w.wk} className={w.over ? 'over' : undefined}>
                  <td>{fmtDM(parseISO(w.wk))}–{fmtDMY(addDays(parseISO(w.wk), 6))}</td>
                  <td className="num">{nf(w.h, 2)}{w.over && <span className="badge err"> {tx('quá 30', 'over 30')}</span>}</td>
                  <td className="num"><b>{nf(w.claim, 2)}</b></td>
                  <td className="small">{SRC_TXT[w.src]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {weeks.length > 10 && <button type="button" className="btn ghost sm" onClick={() => setAll(!all)}>{all ? tx('Thu gọn', 'Show fewer') : tx(`Xem cả ${weeks.length} tuần`, `Show all ${weeks.length} weeks`)}</button>}
      {s.pay.length > 0 && (
        <>
          <h3>{tx('Phiếu lương', 'Pay stubs')}</h3>
          <ul className="loglist">
            {[...s.pay].reverse().map((st) => (
              <li key={st.id}>
                <span>{fmtDMY(parseISO(st.pay))} · {st.emp} · {fmtDM(parseISO(st.from))}–{fmtDM(parseISO(st.to))}</span>
                <span className="nw">{nf(st.h, 2)} {tx('giờ', 'h')}{st.off ? ` (+${nf(st.off, 2)} ${tx('giờ nghỉ có lương', 'h paid leave')})` : ''} · {cad(st.net)}</span>
                {st.file && <Ext href={st.file} className="btn ghost sm">{tx('Mở phiếu', 'Open stub')}</Ext>}
              </li>
            ))}
          </ul>
          <p className="small">{tx('Giờ nghỉ có lương (lễ, phép) được ghi riêng và không cộng vào giờ CEC, cho chắc.', 'Paid hours not worked (holidays, vacation) are kept apart and not counted toward CEC, to be safe.')}{s.payAt && tx(` Cập nhật lần cuối ${fmtDMY(new Date(s.payAt))}.`, ` Last updated ${fmtDMY(new Date(s.payAt))}.`)}</p>
        </>
      )}
    </>
  );
}

/* ---------- Income & spending, read by Claude ---------- */

/** Income and spending side by side per month: two series, legend and direct labels, one axis from zero. */
function MonthBars({ months }: { months: { ym: string; inc: number; out: number }[] }) {
  const max = Math.max(1, ...months.flatMap((m) => [m.inc, m.out]));
  return (
    <figure className="chart">
      <figcaption>
        <b>{tx('Tiền vào và tiền ra mỗi tháng', 'Money in and out by month')}</b>
        <span className="legend"><i className="s1" />{tx('Vào', 'In')} <i className="s2" />{tx('Ra', 'Out')}</span>
      </figcaption>
      <div className="mbars" role="img" aria-label={months.map((m) => `${monthName(m.ym)}: ${tx('vào', 'in')} ${cad0(m.inc)}, ${tx('ra', 'out')} ${cad0(m.out)}`).join('; ')}>
        {months.map((m) => (
          <div key={m.ym} className="mcol">
            <div className="pair">
              <span className="bar s1" style={{ height: `${(m.inc / max) * 100}%` }} title={`${tx('Vào', 'In')}: ${cad(m.inc)}`}><em>{cad0(m.inc)}</em></span>
              <span className="bar s2" style={{ height: `${(m.out / max) * 100}%` }} title={`${tx('Ra', 'Out')}: ${cad(m.out)}`}><em>{cad0(m.out)}</em></span>
            </div>
            <span className="small">{monthName(m.ym)}</span>
          </div>
        ))}
      </div>
    </figure>
  );
}

/** Spending by category for one month: one series, sorted, each bar labelled. */
function CatBars({ byCat, total, budget }: { byCat: Partial<Record<Cat, number>>; total: number; budget: number }) {
  const rows = (Object.entries(byCat) as [Cat, number][]).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
  const max = Math.max(1, ...rows.map(([, v]) => v));
  return (
    <figure className="chart">
      <figcaption><b>{tx('Chi theo nhóm', 'Spending by category')}</b> <span className="small">{tx(`Tổng ${cad0(total)} / mục tiêu ${cad0(budget)}`, `Total ${cad0(total)} / goal ${cad0(budget)}`)}</span></figcaption>
      <Meter v={total} max={budget} />
      <ul className="hbars">
        {rows.map(([k, v]) => (
          <li key={k} title={`${CATS[k]}: ${cad(v)}`}>
            <span className="lbl">{CATS[k]}</span>
            <span className="track"><span className="bar s1" style={{ width: `${(v / max) * 100}%` }} /></span>
            <b className="nw">{cad0(v)}</b>
          </li>
        ))}
      </ul>
    </figure>
  );
}

const FLAG_TXT = { suspicious: tx('Đáng ngờ', 'Suspicious'), avoidable: tx('Nên cắt', 'Could cut'), check: tx('Kiểm tra', 'Check') } as const;

function Spending({ s, update }: { s: Save; update: Update }) {
  const [sample, setSample] = useState<Awaited<ReturnType<typeof getSample>> | 'wait'>(__ARTIFACT__ ? 'wait' : null);
  const [files, setFiles] = useState<File[]>([]);
  const [text, setText] = useState('');
  const [label, setLabel] = useState('');
  const [busy, setBusy] = useState('');
  const [err, setErr] = useState('');
  const [ym, setYm] = useState('');
  const ctl = useRef<AbortController | null>(null);
  useEffect(() => { let on = true; getSample().then((x) => { if (on) setSample(x); }); return () => { on = false; ctl.current?.abort(); }; }, []);

  const txs = useMemo(() => allTx(s.stmts), [s.stmts]);
  const months = useMemo(() => byMonth(txs), [txs]);
  const cur = months.find((m) => m.ym === ym) ?? months[months.length - 1];
  const flagged = txs.filter((t) => t.flag && (!cur || t.d.startsWith(cur.ym)));
  const latest = [...s.stmts].reverse().find((m) => !cur || (m.from <= `${cur.ym}-31` && m.to >= `${cur.ym}-01`));
  const budget = 1500;

  const run = async () => {
    if (!sample || sample === 'wait') return;
    setErr('');
    ctl.current?.abort();
    const c = new AbortController();
    ctl.current = c;
    try {
      setBusy(tx('Đang đọc file…', 'Reading the files…'));
      const parts: string[] = [];
      const images: Blob[] = [];
      for (const f of files) {
        if (f.type.startsWith('image/')) images.push(f);
        else if (f.type === 'application/pdf' || /\.pdf$/i.test(f.name)) {
          if (readPdf) parts.push(await readPdf(await f.arrayBuffer()));
        } else parts.push(await f.text());
      }
      if (text.trim()) parts.push(text.trim());
      if (!parts.length && !images.length) { setBusy(''); return; }
      setBusy(tx('Claude đang đọc sao kê, thường mất 30 giây đến 2 phút…', 'Claude is reading the statement; this usually takes 30 seconds to 2 minutes…'));
      const m = await analyse(sample, { text: parts.join('\n\n'), images, label }, s.pay, budget, c.signal);
      if (!m.tx.length) { setErr(tx('Không tìm thấy giao dịch nào trong file này.', 'No transactions found in this file.')); return; }
      update((x) => { x.stmts.push(m); });
      setFiles([]); setText(''); setLabel(''); setYm(m.to.slice(0, 7) || m.from.slice(0, 7));
    } catch (e) {
      const code = (e as { code?: string })?.code ?? '';
      setErr(code ? errText(code) : tx('Không đọc được file này. Thử PDF khác, file CSV, hoặc ảnh chụp màn hình.', 'Could not read this file. Try another PDF, a CSV file, or screenshots.'));
    } finally {
      setBusy('');
    }
  };

  if (!__ARTIFACT__) {
    return (
      <div className="panel">
        <h3 className="first">{tx('Phân tích bằng AI chạy trong bản claude.ai', 'AI analysis runs in the claude.ai version')}</h3>
        <p>{tx('AI dùng tài khoản Claude của bạn, nên phần này chỉ chạy khi mở app trên claude.ai. Bản này (GitHub) là trang công khai, không chứa sao kê.', 'The AI uses your Claude account, so this part only runs when the app is opened on claude.ai. This copy (GitHub) is a public page and holds no statements.')}</p>
        <Ext href={APP_URL} className="btn">{tx('Mở bản claude.ai', 'Open the claude.ai version')}</Ext>
        <p className="small">{tx('Trên điện thoại: mở link bằng Chrome đã đăng nhập Claude.', 'On a phone: open the link in a browser signed in to Claude.')}</p>
      </div>
    );
  }

  return (
    <>
      <p className="lead">{tx('Tải sao kê ngân hàng hoặc thẻ tín dụng lên (PDF, CSV, ảnh chụp màn hình, hoặc dán chữ). Claude đọc từng giao dịch, xếp nhóm, chỉ ra khoản đáng ngờ hoặc nên cắt, và so tiền lương với phiếu lương. Biểu đồ do app vẽ từ chính các giao dịch đó.', 'Upload a bank or credit card statement (PDF, CSV, screenshots, or pasted text). Claude reads each transaction, groups it, points out suspicious or avoidable spending, and checks pay against the pay stubs. The app draws the charts from those transactions.')}</p>
      <div className="panel">
        <h3 className="first">{tx('Thêm sao kê', 'Add a statement')}</h3>
        {sample === 'wait' && <p className="small" role="status">{tx('Đang kết nối Claude…', 'Connecting to Claude…')}</p>}
        {sample === null && <p className="small">{tx('Trang này chưa dùng được Claude ở đây.', 'Claude is not available to this page here.')}</p>}
        <label className="fld">{tx('File sao kê', 'Statement files')}
          <input type="file" multiple accept="application/pdf,.pdf,text/csv,.csv,text/plain,.txt,image/png,image/jpeg,image/webp" onChange={(e) => setFiles([...(e.target.files ?? [])])} />
        </label>
        {files.length > 0 && <p className="small">{files.map((f) => f.name).join(', ')}</p>}
        <label className="fld">{tx('Hoặc dán nội dung sao kê', 'Or paste the statement')}
          <textarea rows={3} value={text} onChange={(e) => setText(e.target.value)} />
        </label>
        <label className="fld">{tx('Tên (không bắt buộc)', 'Name (optional)')}
          <input type="text" value={label} onChange={(e) => setLabel(e.target.value)} placeholder={tx('VD: RBC chequing 11/2026', 'e.g. RBC chequing 11/2026')} />
        </label>
        <div className="acts">
          <button type="button" className="btn" disabled={!!busy || !sample || sample === 'wait' || (!files.length && !text.trim())} onClick={run}>{tx('Phân tích bằng AI', 'Analyse with AI')}</button>
          {busy && <button type="button" className="btn ghost" onClick={() => ctl.current?.abort()}>{tx('Dừng', 'Stop')}</button>}
        </div>
        {busy && <p className="small" role="status">{busy}</p>}
        {err && <p className="small err" role="alert">{err}</p>}
        <p className="small">{tx('Mỗi lần phân tích dùng lượt Claude của bạn. Sao kê chỉ lưu trong app trên tài khoản claude.ai của bạn.', 'Each analysis uses your Claude allowance. Statements are kept only in the app on your claude.ai account.')}</p>
      </div>

      {months.length > 0 && cur && (
        <>
          <Tabs items={months.map((m) => [m.ym, monthName(m.ym)] as const)} value={cur.ym} onChange={setYm} label={tx('Chọn tháng', 'Choose a month')} scroll />
          <div className="cols">
            <div className="panel"><CatBars byCat={cur.byCat} total={cur.out} budget={budget} /></div>
            <div className="panel"><MonthBars months={months.slice(-6)} /></div>
          </div>
          {latest?.summary && <div className="panel"><h3 className="first">{tx('Tóm tắt', 'Summary')}</h3><p>{latest.summary}</p></div>}
          <div className="cols">
            <div className="panel">
              <h3 className="first">{tx(`Khoản cần xem lại (${flagged.length})`, `Worth a second look (${flagged.length})`)}</h3>
              {flagged.length === 0 && <p className="small">{tx('Không có khoản nào bị đánh dấu trong tháng này.', 'Nothing flagged this month.')}</p>}
              <ul className="flags">
                {flagged.map((t, i) => (
                  <li key={i}>
                    <span className={`badge ${t.flag === 'suspicious' ? 'err' : t.flag === 'avoidable' ? 'ask' : 'tag'}`}>{FLAG_TXT[t.flag!]}</span>
                    <div><p className="t">{t.desc} · <b className="nw">{cad(t.amt)}</b></p><p className="small">{fmtDM(parseISO(t.d))} · {t.why}</p></div>
                  </li>
                ))}
              </ul>
              {flagged.some((t) => t.flag === 'suspicious') && <p className="small">{tx('Khoản đáng ngờ: gọi số trên mặt sau thẻ để hỏi ngân hàng trước khi quá hạn khiếu nại.', 'Suspicious charges: call the number on the back of your card before the dispute window closes.')}</p>}
            </div>
            <div className="panel">
              <h3 className="first">{tx('Cách cắt giảm', 'Ways to cut back')}</h3>
              {!latest?.advice.length && <p className="small">{tx('Chưa có gợi ý cho tháng này.', 'No suggestions for this month yet.')}</p>}
              <ol className="advice">
                {latest?.advice.map((a, i) => <li key={i}><b>{a.t}</b>{a.save > 0 && <span className="badge ok">{tx('~', '~')}{cad0(a.save)}/{tx('tháng', 'month')}</span>}<p className="small">{a.d}</p></li>)}
              </ol>
            </div>
          </div>
          <details className="panel">
            <summary>{tx(`Tất cả giao dịch tháng này (${txs.filter((t) => t.d.startsWith(cur.ym)).length})`, `All transactions this month (${txs.filter((t) => t.d.startsWith(cur.ym)).length})`)}</summary>
            <div className="scroll">
              <table className="mocks">
                <thead><tr><th>{tx('Ngày', 'Date')}</th><th>{tx('Nội dung', 'Description')}</th><th>{tx('Nhóm', 'Category')}</th><th>{tx('Số tiền', 'Amount')}</th></tr></thead>
                <tbody>
                  {txs.filter((t) => t.d.startsWith(cur.ym)).map((t, i) => (
                    <tr key={i}><td>{fmtDM(parseISO(t.d))}</td><td>{t.desc}</td><td className="small">{CATS[t.cat as Cat] ?? t.cat}</td><td className={`num${isSpend(t) ? '' : ' in'}`}>{cad(t.amt)}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </>
      )}

      {s.stmts.length > 0 && (
        <>
          <h3>{tx('Sao kê đã phân tích', 'Statements analysed')}</h3>
          <ul className="loglist">
            {[...s.stmts].reverse().map((m: Stmt) => (
              <li key={m.id}>
                <span>{m.label || '—'}</span>
                <span className="nw">{m.from && fmtDM(parseISO(m.from))}–{m.to && fmtDMY(parseISO(m.to))} · {m.tx.length} {tx('giao dịch', 'transactions')}</span>
                <button type="button" className="x" aria-label={tx(`Xoá sao kê ${m.label}`, `Delete statement ${m.label}`)} onClick={() => update((x) => { x.stmts = x.stmts.filter((y) => y.id !== m.id); })}>×</button>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}

export function Money({ s, update, go }: { s: Save; update: Update; go: Go }) {
  const [tab, setTab] = useState<'pay' | 'spend'>('pay');
  return (
    <section className="band" aria-labelledby="money-h">
      <div className="wrap">
        <h2 id="money-h">{tx('Tiền & giờ CEC', 'Money & CEC hours')}</h2>
        <MoreSwitch cur="money" go={go} />
        <Tabs items={[['pay', tx('Lương & giờ CEC', 'Pay & CEC hours')], ['spend', tx('Thu chi (AI)', 'Income & spending (AI)')]] as const} value={tab} onChange={setTab} label={tx('Phần tiền', 'Money sections')} />
        {tab === 'pay' ? <Pay s={s} /> : <Spending s={s} update={update} />}
      </div>
    </section>
  );
}
