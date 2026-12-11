import './PlaceholderNotice.css';

export default function PlaceholderNotice({ label = 'Phase 1 UI Preview', detail, tone = 'studio' }) {
  return (
    <div className={`placeholder-notice placeholder-notice--${tone}`} role="note">
      <span className="placeholder-notice__badge">{label}</span>
      {detail && <span className="placeholder-notice__text">{detail}</span>}
    </div>
  );
}
