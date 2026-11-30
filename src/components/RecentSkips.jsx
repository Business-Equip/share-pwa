'use client';

export default function RecentSkips({ skips = [] }) {
  if (skips.length === 0) {
    return (
      <p className="text-sm text-center py-6" style={{ color: 'var(--muted)' }}>
        Nothing skipped yet — tap a tile above to start your pot.
      </p>
    );
  }

  return (
    <div>
      <p className="text-sm font-semibold mb-3" style={{ color: 'var(--muted)' }}>
        This week
      </p>
      <div className="flex flex-col gap-2">
        {skips.map((skip) => (
          <div
            key={skip.id}
            className="flex items-center justify-between rounded-xl px-4 py-3"
            style={{ background: '#fff' }}
          >
            <div>
              <p className="text-sm font-medium">{skip.preset_label ?? skip.note ?? 'Custom'}</p>
              <p className="text-xs" style={{ color: 'var(--muted)' }}>
                {new Date(skip.created_at).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}
              </p>
            </div>
            <span className="text-sm font-semibold" style={{ color: 'var(--green-mid)' }}>
              £{(skip.amount_pence / 100).toFixed(2)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
