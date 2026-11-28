import { useState } from 'react';
import type { Ask, Go, Quest, Revert, Save, Skill } from '../types';
import { QUESTS } from '../data/plan';
import { SKILLS } from '../data/french';
import { dayMin, dueGrammar } from '../lib/calc';
import { dayPlan, latestFor } from '../lib/actions';
import { stats } from '../lib/srs';
import { WEEKDAY, fmtDM, isoDate } from '../lib/dates';
import { Ext, Meter } from '../components/ui';
import { tx } from '../lib/i18n';
import { RevertButton } from '../components/Revert';
import { ChallengeList } from './French';
import { QuestRow } from './Quests';

type P = { s: Save; ask: Ask; revert: Revert; go: Go; onPhrase: () => void };

export function Today({ s, ask, revert, go, onPhrase }: P) {
  const now = new Date();
  const d = isoDate(now);
  const plan = dayPlan(now);
  const target = plan ? plan.s.reduce((a, b) => a + (b.k === 'fr' ? b.min ?? 0 : 0), 0) : 0;
  const mins = dayMin(s, d);
  const [sk, setSk] = useState<Skill>('co');
  const due = dueGrammar(s);
  const pc = stats(s.pc, s.set.newPerDay, now.getTime());
  const next = (['main', 'side', 'biz', 'life'] as const)
    .map((g) => QUESTS.find((q) => q.g === g && !s.done[q.id]))
    .filter((q): q is Quest => !!q);

  return (
    <section className="band" aria-labelledby="today-h">
      <div className="wrap cols">
        <div>
          <h2 id="today-h">{WEEKDAY[now.getDay()]}, {fmtDM(now)}</h2>
          <p className="lead">{plan
            ? <>{plan.d}: {plan.tag}. {tx(`Lịch hôm nay có ${target} phút tiếng Pháp. Xong việc nào thì nộp bằng chứng việc đó.`, `Today’s plan has ${target} minutes of French. Submit proof for each thing you finish.`)}</>
            : <>{tx('Lịch học bắt đầu thứ 2, 30/11 và ca JJ Bean bắt đầu thứ 3, 08/12. Hôm nay không có việc trong lịch; muốn học thêm thì dùng ô Học ngoài lịch.', 'The study plan starts Monday 30/11 and JJ Bean shifts start Tuesday 08/12. Nothing is scheduled today; to study anyway, use Extra study.')}</>}</p>
          <div className="panel">
            <div className="stat">
              <div className="row"><span>{tx('Tiếng Pháp hôm nay (đã nộp)', 'French today (submitted)')}</span><b className="nw">{target > 0 ? `${mins}/${target}` : mins} {tx('phút', 'min')}</b></div>
              {target > 0 && <Meter v={mins} max={target} goal={mins >= target} />}
            </div>
            <div className="acts">
              <button type="button" className="btn ghost sm" onClick={() => go('history')}>{tx('Lịch sử hoàn thành', 'Completion history')}</button>
            </div>
          </div>
          <ol className="blocks">
            {(plan?.s ?? []).map((b, i) => {
              const e = b.id ? latestFor(s, 'blk', b.id, d) : null;
              return (
                <li key={i} className={`blk k-${b.k}${e ? ' done' : ''}`}>
                  <span className="tm">{b.t}</span>
                  <div>
                    <p className="t">{b.n}</p>
                    {b.k === 'fr' && b.sk && b.id && (
                      <>
                        <p className="meta">{SKILLS[b.sk].vi} · {b.min} {tx('phút', 'min')}{e ? tx(` · đã nộp ${e.min} phút`, ` · ${e.min} min submitted`) : ''}</p>
                        <div className="acts">
                          {b.u && <Ext href={b.u} className="btn ghost sm">{tx('Mở', 'Open')} {b.app}</Ext>}
                          {e ? (
                            <RevertButton onRevert={() => revert(e.id)} />
                          ) : (
                            <button type="button" className="btn sm" onClick={() => ask({ kind: 'blk', ref: b.id!, title: b.n, xp: 0, sk: b.sk, min: b.min, d })}>
                              {tx('Xong? Nộp bằng chứng', 'Done? Submit proof')}
                            </button>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
        <aside>
          <div className="panel">
            <h3 className="first">{tx('Cụm từ hôm nay', 'Today’s phrases')}</h3>
            <p className="small">{tx(`Mới ${pc.newToday}/${pc.limit} · ${pc.due} thẻ đến hạn ôn · đã học ${pc.seen}/${pc.total} cụm`, `New ${pc.newToday}/${pc.limit} · ${pc.due} due · ${pc.seen}/${pc.total} phrases learned`)}</p>
            <button type="button" className="btn ghost sm" onClick={onPhrase}>{tx('Học ngay', 'Study now')}</button>
          </div>
          <div className="panel">
            <h3 className="first">{tx('Học ngoài lịch', 'Extra study')}</h3>
            <div className="quick">
              <label className="fld">{tx('Kỹ năng', 'Skill')}
                <select value={sk} onChange={(e) => setSk(e.target.value as Skill)}>
                  {(Object.keys(SKILLS) as Skill[]).map((k) => <option key={k} value={k}>{SKILLS[k].vi}</option>)}
                </select>
              </label>
              <div className="acts">
                {[10, 20, 30].map((m) => (
                  <button key={m} type="button" className="btn ghost sm" onClick={() => ask({ kind: 'min', ref: sk, title: `${tx('Học ngoài lịch', 'Extra study')}: ${SKILLS[sk].vi}`, xp: 0, sk, min: m })}>
                    {m} {tx('phút', 'min')}
                  </button>
                ))}
              </div>
              <p className="small">{tx('Bấm số phút để mở khung nộp bằng chứng; chưa xác nhận thì chưa ghi gì.', 'Tap the minutes to open the proof form; nothing is logged until you confirm.')}</p>
            </div>
          </div>
          <div className="panel">
            <h3 className="first">{tx('Thử thách tuần này', 'This week’s challenges')}</h3>
            <ChallengeList s={s} ask={ask} revert={revert} />
            <button type="button" className="btn ghost sm" onClick={() => go('french-challenges')}>{tx('Xem tiến độ thử thách', 'See challenge progress')}</button>
          </div>
          {due.length > 0 && (
            <div className="panel">
              <h3 className="first">{tx(`Đến hạn ôn: ${due.length} chủ điểm`, `Due for review: ${due.length} topics`)}</h3>
              <p className="small">{due.slice(0, 3).map((g) => g.fr).join(' · ')}</p>
              <button type="button" className="btn ghost sm" onClick={() => go('french-grammar')}>{tx('Ôn ngay', 'Review now')}</button>
            </div>
          )}
          <h3>{tx('Nhiệm vụ tiếp theo', 'Next quests')}</h3>
          <ul className="quests">{next.map((q) => <QuestRow key={q.id} q={q} s={s} ask={ask} revert={revert} />)}</ul>
        </aside>
      </div>
    </section>
  );
}
