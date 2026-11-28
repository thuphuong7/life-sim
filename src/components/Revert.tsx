import { useState } from 'react';
import { tx } from '../lib/i18n';

/** Two-step undo, so a stray tap never removes a completion. */
export function RevertButton({ onRevert }: { onRevert: () => void }) {
  const [sure, setSure] = useState(false);
  if (!sure) {
    return <button type="button" className="btn ghost sm" onClick={() => setSure(true)}>{tx('Hoàn tác', 'Undo')}</button>;
  }
  return (
    <span className="sure" role="group" aria-label={tx('Xác nhận hoàn tác', 'Confirm undo')}>
      <span className="small">{tx('Đưa việc này về chưa xong và trừ XP?', 'Mark this as not done and take the XP back?')}</span>
      <button type="button" className="btn danger sm" onClick={onRevert}>{tx('Hoàn tác', 'Undo')}</button>
      <button type="button" className="btn ghost sm" onClick={() => setSure(false)}>{tx('Giữ lại', 'Keep')}</button>
    </span>
  );
}
