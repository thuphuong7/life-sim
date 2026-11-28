import { useEffect, useRef, useState } from 'react';
import type { Save, Update } from '../types';
import { marks, type Phrase } from '../data/phrases';
import { GRADE_TXT, pickCard, preview, record, stats, whenTxt, type Grade, type Pick } from '../lib/srs';
import { canSpeak, speak, speakLines, useFrenchVoice } from '../lib/speak';
import { check, type CheckRes } from '../lib/check';
import { EN, tx } from '../lib/i18n';
import { Icon } from '../components/ui';

/** Two buttons: say it at normal speed, and slowly. */
function Say({ text, what }: { text: string; what: 'cụm' | 'câu' }) {
  if (!canSpeak()) return null;
  return (
    <div className="acts">
      <button type="button" className="btn ghost sm" onClick={() => speak(text)}><Icon n="sound" />{what === 'cụm' ? tx('Nghe', 'Listen') : tx('Nghe câu', 'Listen')}</button>
      <button type="button" className="btn ghost sm" aria-label={tx(`Nghe chậm ${what}`, what === 'cụm' ? 'Listen slowly to the phrase' : 'Listen slowly to the sentence')} onClick={() => speak(text, true)}>{tx('Chậm', 'Slow')}</button>
    </div>
  );
}

const Bold = ({ fr, hl }: { fr: string; hl: string }) => (
  <>{marks(fr, hl).map((m, i) => (m.b ? <b key={i}>{m.t}</b> : <span key={i}>{m.t}</span>))}</>
);
/** The translation in the interface language (Vietnamese, or English when there is one). */
const tr = (x: { vi: string; en: string }) => (EN && x.en ? x.en : x.vi);

/** All examples, each with its translation and its own listen buttons. `only` shows the first one, French only. */
function Examples({ p, only }: { p: Phrase; only?: boolean }) {
  const list = only ? p.exs.slice(0, 1) : p.exs;
  return (
    <div className="panel">
      <ol className="exs">
        {list.map((x, i) => (
          <li key={i}>
            <p className="ex" lang="fr"><Bold fr={x.fr} hl={x.hl} /></p>
            {!only && <p className="meta">{tr(x)}</p>}
            <Say text={x.fr} what="câu" />
          </li>
        ))}
      </ol>
    </div>
  );
}

/** The short conversation: A and B take turns; each line can be heard alone, or the whole scene at once. */
function Dialogue({ p, back }: { p: Phrase; back: () => void }) {
  const [show, setShow] = useState(true);
  return (
    <>
      <p className="small">{tx('Hội thoại ngắn', 'Short conversation')} · {p.lv}</p>
      <h2 id="pc-h" lang="fr">{p.fr}</h2>
      {canSpeak() && (
        <div className="acts">
          <button type="button" className="btn sm" onClick={() => speakLines(p.dlg.map((l) => l.fr))}><Icon n="sound" />{tx('Nghe cả đoạn', 'Play all')}</button>
          <button type="button" className="btn ghost sm" onClick={() => speakLines(p.dlg.map((l) => l.fr), true)}>{tx('Chậm', 'Slow')}</button>
          <button type="button" className="btn ghost sm" aria-pressed={show} onClick={() => setShow(!show)}>{show ? tx('Ẩn bản dịch', 'Hide translation') : tx('Hiện bản dịch', 'Show translation')}</button>
        </div>
      )}
      <ol className="dlg panel">
        {p.dlg.map((l, i) => (
          <li key={i}>
            <span className="who" aria-label={tx(`Người ${i % 2 ? 'B' : 'A'}`, `Speaker ${i % 2 ? 'B' : 'A'}`)}>{i % 2 ? 'B' : 'A'}</span>
            <div>
              <p className="ex" lang="fr"><Bold fr={l.fr} hl={p.fr.replace(/[?!.]$/u, '').trim()} /></p>
              {show && <p className="meta">{tr(l)}</p>}
            </div>
            {canSpeak() && <button type="button" className="btn ghost sm" aria-label={tx(`Nghe câu ${i + 1}`, `Listen to line ${i + 1}`)} onClick={() => speak(l.fr)}><Icon n="sound" /></button>}
          </li>
        ))}
      </ol>
      <div className="acts"><button type="button" className="btn ghost" onClick={back}>{tx('‹ Quay lại thẻ', '‹ Back to the card')}</button></div>
    </>
  );
}

const KIND_TXT = { ok: '', spell: tx('sai chính tả', 'spelling'), miss: tx('nghe sai', 'misheard') } as const;

/** Listen, type what you hear, check: listening mistakes and spelling mistakes are counted apart. */
function Dictation({ p, back }: { p: Phrase; back: () => void }) {
  const targets = [{ k: tx('Cụm từ', 'Phrase'), fr: p.fr }, ...p.exs.map((x, i) => ({ k: tx(`Câu ${i + 1}`, `Sentence ${i + 1}`), fr: x.fr })), ...(p.dlg.length ? [{ k: tx('Câu hội thoại', 'Dialogue line'), fr: p.dlg[0].fr }] : [])];
  const [ti, setTi] = useState(1 < targets.length ? 1 : 0);
  const [typed, setTyped] = useState('');
  const [res, setRes] = useState<CheckRes | null>(null);
  const box = useRef<HTMLTextAreaElement>(null);
  const t = targets[ti];
  const choose = (i: number) => { setTi(i); setTyped(''); setRes(null); };
  return (
    <>
      <p className="small">{tx('Nghe rồi gõ lại', 'Listen and type')} · {p.lv}</p>
      <h2 id="pc-h">{tx('Bạn nghe được gì?', 'What do you hear?')}</h2>
      <div className="tabs" role="group" aria-label={tx('Chọn câu để nghe', 'Choose what to hear')}>
        {targets.map((x, i) => <button key={i} type="button" className="tab" aria-pressed={ti === i} onClick={() => choose(i)}>{x.k}</button>)}
      </div>
      {canSpeak()
        ? <Say text={t.fr} what={ti === 0 ? 'cụm' : 'câu'} />
        : <p className="meta">{tx('Trình duyệt này không đọc được thành tiếng.', 'This browser cannot read aloud.')}</p>}
      <label className="fld">{tx('Gõ lại bằng tiếng Pháp', 'Type it in French')}
        <textarea ref={box} rows={2} lang="fr" autoCapitalize="off" autoCorrect="off" spellCheck={false} value={typed}
          onChange={(e) => { setTyped(e.target.value); setRes(null); }} />
      </label>
      <div className="acts">
        <button type="button" className="btn" disabled={!typed.trim()} onClick={() => setRes(check(t.fr, typed))}>{tx('Kiểm tra', 'Check')}</button>
        {res && <button type="button" className="btn ghost" onClick={() => { setTyped(''); setRes(null); box.current?.focus(); }}>{tx('Gõ lại', 'Try again')}</button>}
      </div>
      {res && (
        <div className="panel" role="status">
          <p className="mean">{res.ok === res.total && !res.extra.length
            ? tx('Đúng hết!', 'All correct!')
            : tx(`Đúng ${res.ok}/${res.total} từ · ${res.miss} lỗi nghe · ${res.spell} lỗi chính tả`, `${res.ok}/${res.total} words right · ${res.miss} listening · ${res.spell} spelling`)}</p>
          <p className="ex dict" lang="fr">
            {res.words.map((w, i) => (
              <span key={i} className={`w ${w.k}`} title={w.k === 'ok' ? undefined : `${KIND_TXT[w.k]}${w.typed ? `: ${w.typed}` : ''}`}>
                {w.w}{w.k !== 'ok' && <small>{w.typed ? w.typed : '—'}</small>}
              </span>
            ))}
          </p>
          {res.extra.length > 0 && <p className="meta">{tx('Gõ thừa', 'Extra words')}: <span lang="fr">{res.extra.join(' ')}</span></p>}
          <p className="meta">{tx('Xanh: đúng. Cam: đúng từ nhưng sai dấu hoặc sai chữ (chữ nhỏ là bạn gõ). Đỏ: nghe sai hoặc thiếu.', 'Green: right. Orange: right word, wrong accent or spelling (small text is what you typed). Red: misheard or missing.')}</p>
        </div>
      )}
      <div className="acts"><button type="button" className="btn ghost" onClick={back}>{tx('‹ Quay lại thẻ', '‹ Back to the card')}</button></div>
    </>
  );
}

/**
 * The phrase card, opened by the phone on unlock (#phrase) or from the app.
 * One card per opening: a due card first, then one of today's new phrases, otherwise extra practice.
 * From the card: a short conversation using the phrase, and listen-and-type practice.
 * Nothing here adds XP; the schedule is the reward.
 */
export function PhrasePop({ s, update, close }: { s: Save; update: Update; close: () => void }) {
  const limit = s.set.newPerDay;
  const [pick, setPick] = useState<Pick | null>(() => pickCard(s.pc, limit, Date.now()));
  const [shown, setShown] = useState(false);
  const [saved, setSaved] = useState<{ when: string; id: string } | null>(null);
  const [mode, setMode] = useState<'card' | 'dlg' | 'dict'>('card');
  const voice = useFrenchVoice();
  const first = useRef<HTMLButtonElement>(null);
  const sheet = useRef<HTMLDivElement>(null);

  const rate = (g: Grade) => {
    if (!pick) return;
    const now = Date.now();
    const after = pick.kind === 'extra' && pick.c?.st === 'review' && g > 0 ? null : preview(pick.c, now)[g];
    update((x) => record(x.pc, pick, g, now));
    setSaved({ when: after ? whenTxt(after, now) : 'lịch cũ', id: pick.p.id });
  };
  const next = () => {
    setPick(pickCard(s.pc, limit, Date.now(), saved?.id));
    setShown(false);
    setSaved(null);
    setMode('card');
  };

  // Keyboard: Escape closes (or goes back to the card); on the answer side 1–4 rate like Anki.
  const keys = useRef<(e: KeyboardEvent) => void>(() => {});
  keys.current = (e) => {
    if (e.key === 'Escape') { if (mode === 'card') close(); else setMode('card'); }
    else if (mode === 'card' && pick && !saved && (shown || pick.kind === 'new') && /^[1-4]$/.test(e.key) && !e.repeat) {
      const g = (Number(e.key) - 1) as Grade;
      if (pick.kind !== 'new' || g >= 2) rate(g);
    }
  };
  useEffect(() => {
    const on = (e: KeyboardEvent) => keys.current(e);
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, []);
  useEffect(() => { if (mode === 'card') first.current?.focus(); sheet.current?.scrollIntoView?.({ block: 'start' }); }, [pick, shown, saved, mode]);

  const now = Date.now();
  const st = stats(s.pc, limit, now);
  const p = pick?.p;
  const kicker = !pick ? '' : pick.kind === 'new'
    ? `${tx('Cụm mới', 'New phrase')} ${st.newToday + 1}/${limit} ${tx('hôm nay', 'today')} · ${pick.p.lv} · ${pick.p.tag}`
    : pick.kind === 'extra'
      ? `${tx('Ôn thêm, không bắt buộc', 'Extra practice, optional')} · ${pick.p.lv} · ${pick.p.tag}`
      : `${pick.c?.st === 'review' ? tx('Đến hạn ôn', 'Due for review') : tx('Đang học', 'Learning')} · ${pick.p.lv} · ${pick.p.tag}`;
  const opts = pick && pick.kind !== 'new' ? preview(pick.c, now) : [];
  const keeps = pick?.kind === 'extra' && pick.c?.st === 'review';
  const answer = !!p && (pick?.kind === 'new' || shown);
  const tools = p && (
    <div className="acts">
      {p.dlg.length > 0 && <button type="button" className="btn ghost sm" onClick={() => setMode('dlg')}>{tx('Hội thoại ngắn ›', 'Short conversation ›')}</button>}
      <button type="button" className="btn ghost sm" onClick={() => setMode('dict')}>{tx('Nghe & gõ lại ›', 'Listen & type ›')}</button>
    </div>
  );

  return (
    <div className="modal" role="dialog" aria-modal="true" aria-labelledby="pc-h" onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div className="sheet pc" ref={sheet}>
        {!p && (
          <>
            <h2 id="pc-h">{tx('Chưa có cụm nào để ôn', 'Nothing to review yet')}</h2>
            <p className="lead">{tx(`Hôm nay đã đủ ${limit} cụm mới. Thẻ sẽ quay lại khi đến hạn.`, `Today’s ${limit} new phrases are done. Cards come back when they are due.`)}</p>
            <div className="acts"><button ref={first} type="button" className="btn" onClick={close}>{tx('Đóng', 'Close')}</button></div>
          </>
        )}
        {p && mode === 'dlg' && <Dialogue p={p} back={() => setMode('card')} />}
        {p && mode === 'dict' && <Dictation p={p} back={() => setMode('card')} />}
        {p && mode === 'card' && saved && (
          <>
            <p className="small">{p.lv} · {p.tag}</p>
            <h2 id="pc-h" lang="fr">{p.fr}</h2>
            <p className="lead">{saved.when === 'lịch cũ'
              ? tx('Đã lưu. Cụm này giữ nguyên lịch ôn.', 'Saved. This phrase keeps its review date.')
              : tx(`Đã lưu. Cụm này quay lại sau ${saved.when}.`, `Saved. This phrase comes back in ${saved.when}.`)}</p>
            <p className="small">{tx(`Hôm nay: mới ${st.newToday}/${limit} · ${st.due} thẻ đến hạn ôn · đã học ${st.seen}/${st.total} cụm.`, `Today: ${st.newToday}/${limit} new · ${st.due} due · ${st.seen}/${st.total} phrases learned.`)}</p>
            {tools}
            <div className="acts">
              <button ref={first} type="button" className="btn" onClick={next}>{tx('Thẻ tiếp theo', 'Next card')}</button>
              <button type="button" className="btn ghost" onClick={close}>{tx('Đóng', 'Close')}</button>
            </div>
          </>
        )}
        {p && mode === 'card' && !saved && (
          <>
            <p className="small">{kicker}</p>
            <h2 id="pc-h" lang="fr">{p.fr}</h2>
            <Say text={p.fr} what="cụm" />
            {voice === false && canSpeak() && (
              <p className="meta">{tx('Máy chưa có giọng tiếng Pháp. Cài trong Cài đặt → Quản lý chung → Chuyển văn bản thành giọng nói (Text-to-speech), xem hướng dẫn ở mục Thêm → Điện thoại.', 'This device has no French voice yet: Settings → General management → Text-to-speech, see More → Phone.')}</p>
            )}
            {answer ? (
              <>
                <p className="mean">{EN && p.en ? p.en : p.vi}</p>
                {!EN && <p className="meta"><b>Dùng khi:</b> {p.ctx}</p>}
                <Examples p={p} />
                {tools}
              </>
            ) : (
              <>
                <Examples p={p} only />
                <p className="meta">{tx('Cụm này nghĩa là gì, dùng khi nào? Nghĩ ra câu trả lời, nói to câu ví dụ, rồi xem đáp án.', 'What does it mean, and when is it used? Think of the answer, say the example aloud, then check.')}</p>
              </>
            )}
            {pick.kind === 'new' ? (
              <div className="rate three" role="group" aria-label={tx('Bạn biết cụm này chưa?', 'Do you know this phrase?')}>
                <button type="button" className="btn ghost" onClick={() => rate(3)}>{tx('Biết rồi', 'Know it')}<small>{tx('ôn sau 4 ngày', 'again in 4 days')}</small></button>
                <button ref={first} type="button" className="btn" onClick={() => rate(2)}>{tx('Đã hiểu', 'Got it')}<small>{tx('kiểm tra sau 10 phút', 'check in 10 min')}</small></button>
                <button type="button" className="btn ghost" onClick={close}>{tx('Để sau', 'Later')}<small>{tx('đóng thẻ', 'close card')}</small></button>
              </div>
            ) : shown ? (
              <>
                <div className="rate" role="group" aria-label={tx('Bạn nhớ cụm này thế nào?', 'How well did you remember it?')}>
                  {([0, 1, 2, 3] as Grade[]).map((g) => (
                    <button key={g} ref={g === 2 ? first : undefined} type="button" className={g === 2 ? 'btn' : g === 0 ? 'btn ghost danger' : 'btn ghost'} onClick={() => rate(g)}>
                      {GRADE_TXT[g]}<small>{keeps && g > 0 ? tx('giữ lịch', 'keeps date') : whenTxt(opts[g], now)}</small>
                    </button>
                  ))}
                </div>
                <div className="acts"><button type="button" className="btn ghost sm" onClick={close}>{tx('Để sau', 'Later')}</button></div>
              </>
            ) : (
              <div className="rate two">
                <button ref={first} type="button" className="btn" onClick={() => setShown(true)}>{tx('Xem đáp án', 'Show answer')}</button>
                <button type="button" className="btn ghost" onClick={close}>{tx('Để sau', 'Later')}</button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
