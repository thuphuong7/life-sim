import type { Save } from '../types';
import { CASH_GOAL, CEC_H, CRS, QUESTS } from '../data/plan';
import { avgFr, avgTeer, cecDate, frDate, frHours, sumTeer } from '../lib/calc';
import { fmtMY } from '../lib/dates';
import { Meter } from '../components/ui';
import { Board } from '../components/Board';
import { nf, tx } from '../lib/i18n';

function Stat({ label, v, max, right, goal }: { label: string; v: number; max: number; right: string; goal?: boolean }) {
  return (
    <div className="stat">
      <div className="row"><span>{label}</span><b className="nw">{right}</b></div>
      <Meter v={v} max={max} goal={goal} />
    </div>
  );
}

export function MapView({ s }: { s: Save }) {
  const doneQ = QUESTS.filter((q) => s.done[q.id]).length;
  const at = (x: number) => `${((x - CRS.min) / (CRS.max - CRS.min)) * 100}%`;
  return (
    <>
      <section className="band board" aria-labelledby="map-h">
        <div className="wrap">
          <h2 id="map-h">{tx('Bản đồ nhiệm vụ chính: từ lò bánh North Van ra thế giới', 'Main quest map: from a North Van bakery to the world')}</h2>
          <p className="lead">{tx('Mỗi trạm là một mốc thật trên đường tới PR, quốc tịch và working holiday. Trạm tiếng Pháp và trạm 1.560 giờ tự tính lại ngày theo giờ bạn ghi.', 'Each station is a real milestone on the way to PR, citizenship and working holidays. The French and 1,560-hour stations recalculate their dates from the hours logged.')}</p>
          <Board s={s} />
          <p className="small">{tx('Các mốc sau trạm ITA là ước tính, phụ thuộc vào các đợt rút Express Entry và thời gian xử lý của IRCC.', 'Milestones after the ITA are estimates; they depend on Express Entry draws and IRCC processing times.')}</p>
        </div>
      </section>
      <section className="band" aria-labelledby="stats-h">
        <div className="wrap cols">
          <div>
            <h2 id="stats-h">{tx('Chỉ số nhân vật', 'Character stats')}</h2>
            <div className="panel">
              <Stat label={tx('Giờ CEC (TEER 0–3)', 'CEC hours (TEER 0–3)')} v={sumTeer(s)} max={CEC_H} right={`${nf(Math.min(sumTeer(s), CEC_H))}/${nf(CEC_H)}`} />
              <Stat label={tx('Giờ tiếng Pháp tới NCLC 7', 'French hours to NCLC 7')} v={frHours(s)} max={s.set.frNeed} right={`${nf(Math.round(frHours(s)))}/${s.set.frNeed}`} />
              <Stat label={tx('Nhiệm vụ đã xong', 'Quests done')} v={doneQ} max={QUESTS.length} right={`${doneQ}/${QUESTS.length}`} />
              <Stat label={tx('Kho báu tiền mặt', 'Cash treasure')} v={s.set.saved} max={CASH_GOAL} right={`$${nf(s.set.saved)}/$${nf(CASH_GOAL)}`} goal />
            </div>
            <div className="panel">
              <h3 className="first">{tx('Dự báo', 'Forecast')}</h3>
              <p>{tx('Đủ 1.560 giờ CEC khoảng', '1,560 CEC hours around')} <b>{fmtMY(cecDate(s))}</b>, {tx(`với ${avgTeer(s).toFixed(1)} giờ làm bánh mỗi tuần.`, `at ${avgTeer(s).toFixed(1)} baking hours a week.`)}</p>
              <p>{tx('Đạt NCLC 7 khoảng', 'NCLC 7 around')} <b>{fmtMY(frDate(s))}</b>, {tx(`với ${avgFr(s).toFixed(1)} giờ tiếng Pháp mỗi tuần.`, `at ${avgFr(s).toFixed(1)} French hours a week.`)}</p>
              <p className="small">{tx('Khi chưa có phiếu lương, dự báo dùng số giờ dự kiến ở mục Thêm; có 4 tuần dữ liệu thì dùng trung bình thật. Mỗi tuần chỉ tính tối đa 30 giờ.', 'Until there are pay stubs, the forecast uses the planned hours under More; with 4 weeks of data it uses the real average. At most 30 hours a week count.')}</p>
            </div>
          </div>
          <aside>
            <div className="panel">
              <h3 className="first">{tx('Điểm CRS so với ngưỡng 2026', 'CRS score against the 2026 cut-offs')}</h3>
              <div className="crs" aria-hidden="true">
                {CRS.bands.map(([a, b, c]) => <span key={a} className="bandz" style={{ left: at(a), width: `calc(${at(b)} - ${at(a)})`, background: c }} />)}
                {CRS.dots.map(([x, c]) => <span key={x} className="dot" style={{ left: at(x), background: c }} />)}
              </div>
              <ul className="legend">
                {CRS.bands.map(([a, , c, t]) => <li key={a}><i style={{ background: c }} />{t}</li>)}
                {CRS.dots.map(([x, c, t]) => <li key={x}><i style={{ background: c }} />{t}</li>)}
              </ul>
              <p className="small">{tx('Điểm của bạn lấy từ ước tính trong Kế hoạch v1.3. Ngưỡng: các đợt rút năm 2026.', 'Your score is the estimate from Plan v1.3. Cut-offs: the 2026 draws.')}</p>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
