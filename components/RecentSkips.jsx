'use client';

export default function RecentSkips({ skips = [] }) {
  if (skips.length === 0) {
    return (
      <p style={{ fontSize: '14px', color: '#6b6a65', textAlign: 'center', padding: '24px 0' }}>
        Nothing skipped yet — tap a tile above to start your pot.
      </p>
    );
  }

  function formatDate(dateStr) {
    const d = new Date(dateStr);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);
    if (d.toDateString() === today.toDateString()) return 'Today';
    if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
    return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
      {skips.map((skip) => {
        const pence = skip.amount_pence ?? Math.round((skip.amount ?? 0) * 100);
        return (
          <div key={skip.id} style={{
            display: 'flex', alignItems: 'center', gap: '12px',
            padding: '12px 0', borderBottom: '1px solid #e0deda',
          }}>
            <div style={{
              width: '38px', height: '38px', borderRadius: '10px',
              background: '#eeecea', display: 'flex', alignItems: 'center',
              justifyContent: 'center', fontSize: '18px', flexShrink: 0,
            }}>
              {skip.emoji ?? '💸'}
            </div>
            <div style={{ flex: 1 }}>
              <p style={{ fontSize: '14px', fontWeight: 600, color: '#1a1a18' }}>
                Skipped {(skip.preset_name ?? skip.note ?? 'custom').toLowerCase()}
              </p>
              <p style={{ fontSize: '12px', color: '#6b6a65', marginTop: '1px' }}>
                {formatDate(skip.created_at)} · not yet given
              </p>
            </div>
            <span style={{ fontSize: '15px', fontWeight: 700, color: '#2d6a4f' }}>
              +£{(pence / 100).toFixed(2)}
            </span>
          </div>
        );
      })}
    </div>
  );
}
