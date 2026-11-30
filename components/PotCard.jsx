'use client';

export default function PotCard({ pot, onGive }) {
  const pounds = pot?.pot_amount ?? 0;
  const total_pence = Math.round(pounds * 100);
  const count = pot?.skip_count ?? pot?.skips?.length ?? 0;
  const goal_pence = Math.round((pot?.week_goal ?? 25) * 100);
  const progress = goal_pence > 0 ? Math.min((total_pence / goal_pence) * 100, 100) : 0;
  const empty = total_pence === 0;

  return (
    <div style={{
      background: '#1b4332',
      borderRadius: '20px',
      padding: '28px 24px',
      color: '#fff',
      position: 'relative',
      overflow: 'hidden',
    }}>
      <div style={{
        position: 'absolute', top: '-40px', right: '-40px',
        width: '180px', height: '180px', borderRadius: '50%',
        background: 'rgba(255,255,255,0.05)',
        pointerEvents: 'none',
      }} />
      <p style={{ fontSize: '13px', fontWeight: 500, opacity: 0.75, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '8px' }}>
        YOUR GIVING POT THIS WEEK
      </p>
      <p style={{ fontSize: '52px', letterSpacing: '-2px', lineHeight: 1, marginBottom: '4px', fontWeight: 700 }}>
        £{(total_pence / 100).toFixed(2)}
      </p>
      <p style={{ fontSize: '13px', opacity: 0.65, marginBottom: '20px' }}>
        {count === 0 ? 'No skips yet this week' : `${count} skip${count === 1 ? '' : 's'} this week`}
      </p>
      <div style={{ background: 'rgba(255,255,255,0.15)', borderRadius: '100px', height: '6px', marginBottom: '6px' }}>
        <div style={{ background: '#74c69d', borderRadius: '100px', height: '6px', width: `${progress}%`, transition: 'width 0.5s ease' }} />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', opacity: 0.65, marginBottom: '20px' }}>
        <span>£0</span>
        <span>Goal: £{(goal_pence / 100).toFixed(0)}</span>
      </div>
      <button
        onClick={onGive}
        disabled={empty}
        style={{
          width: '100%',
          padding: '15px',
          borderRadius: '12px',
          background: empty ? 'rgba(255,255,255,0.15)' : '#fff',
          color: empty ? 'rgba(255,255,255,0.4)' : '#1b4332',
          fontSize: '15px',
          fontWeight: 700,
          border: 'none',
          cursor: empty ? 'not-allowed' : 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px',
        }}
      >
        {empty ? 'Skip something to give' : `Give £${(total_pence / 100).toFixed(2)} now →`}
      </button>
    </div>
  );
}
