import { useState } from 'react';
import type { Save } from '../types';
import { CEC_H, PERMIT, PLAYER } from '../data/plan';
import { cecDate, frDate, frHours, streak, sumTeer } from '../lib/calc';
import { daysUntil, fmtMY } from '../lib/dates';
import { LANG, LANG_TXT, nf, setLang, tx } from '../lib/i18n';
import { THEME_TXT, applyTheme, loadTheme, nextTheme, type ThemePref } from '../lib/theme';
import { Icon } from './ui';

const THEME_ICON: Record<ThemePref, string> = { light: 'today', dark: 'moon' };

/** Switches Sáng ↔ Tối. */
function ThemeToggle() {
  const [t, setT] = useState<ThemePref>(loadTheme);
  const change = () => { const n = nextTheme(t); applyTheme(n); setT(n); };
  return (
    <button type="button" className="themebtn" onClick={change} aria-label={tx(`Giao diện: ${THEME_TXT[t]}. Bấm để đổi sang ${THEME_TXT[nextTheme(t)]}`, `Theme: ${THEME_TXT[t]}. Tap for ${THEME_TXT[nextTheme(t)]}`)}>
      <Icon n={THEME_ICON[t]} />{THEME_TXT[t]}
    </button>
  );
}

/** Vietnamese ↔ English for the whole interface; French content stays French. The page reloads in the other language. */
function LangToggle() {
  const other = LANG === 'vi' ? 'en' : 'vi';
  return (
    <button type="button" className="themebtn" lang={other} onClick={() => setLang(other)} aria-label={other === 'en' ? 'Switch to English' : 'Chuyển sang tiếng Việt'}>
      {other === 'en' ? 'EN' : 'VI'}<span className="sr"> · {LANG_TXT[other]}</span>
    </button>
  );
}

export function Avatar({ size = 64 }: { size?: number }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true">
      <circle cx="32" cy="34" r="22" fill="#ffd9c2" />
      <path d="M14 22c0-8 8-12 13-9 2-5 12-6 15 0 6-2 12 3 9 10z" fill="#fff" />
      <rect x="16" y="20" width="32" height="8" rx="3" fill="#fff" />
      <circle cx="25" cy="36" r="2.6" fill="#1d1512" />
      <circle cx="39" cy="36" r="2.6" fill="#1d1512" />
      <path d="M26 44q6 5 12 0" stroke="#1d1512" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <circle cx="20" cy="41" r="3" fill="#ff9a8a" opacity=".7" />
      <circle cx="44" cy="41" r="3" fill="#ff9a8a" opacity=".7" />
    </svg>
  );
}

/** Core numbers only: XP from proven completions, the permit clock, CEC hours, French hours. */
export function Hud({ s, xp }: { s: Save; xp: number }) {
  const st = streak(s);
  const proven = s.hist.filter((e) => !e.legacy).length;
  return (
    <header className="hud band">
      <div className="wrap">
        <div className="who">
          <Avatar />
          <div>
            <div className="namerow"><h1>{PLAYER}</h1><ThemeToggle /><LangToggle /></div>
            <p className="lvl">
              {tx(`${nf(xp)} XP từ ${proven} việc đã nộp bằng chứng`, `${nf(xp)} XP from ${proven} completions with proof`)}
              {st > 0 && <span className="streak"><Icon n="flame" />{tx(`${st} ngày liền học tiếng Pháp`, `${st}-day French streak`)}</span>}
            </p>
          </div>
        </div>
        <div className="chips">
          <div className="chip"><b>{Math.max(daysUntil(PERMIT), 0)}</b><span>{tx('ngày work permit còn lại', 'work permit days left')}</span></div>
          <a className="chip" href="#money"><b>{nf(Math.min(sumTeer(s), CEC_H))}</b><span>{tx(`/ ${nf(CEC_H)} giờ CEC, đủ ~${fmtMY(cecDate(s))}`, `/ ${nf(CEC_H)} CEC hours, done ~${fmtMY(cecDate(s))}`)}</span></a>
          <div className="chip"><b>{nf(frHours(s))}</b><span>{tx(`/ ${s.set.frNeed} giờ tiếng Pháp, NCLC 7 ~${fmtMY(frDate(s))}`, `/ ${s.set.frNeed} French hours, NCLC 7 ~${fmtMY(frDate(s))}`)}</span></div>
        </div>
      </div>
    </header>
  );
}
