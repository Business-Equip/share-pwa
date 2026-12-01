'use client';

const ICONS = {
  coffee:   '☕',
  lunch:    '🥗',
  pint:     '🍺',
  takeaway: '🥡',
};

export default function SkipGrid({ presets, onSkip, loading }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
      {presets.map((preset) => {
        const pence = preset.amount_pence ?? Math.round(preset.amount * 100);
        return (
          <button
            key={preset.id}
            onClick={() => onSkip({ ...preset, amount_pence: pence })}
            disabled={loading}
            style={{
              background: '#fff',
              border: '1.5px solid #e5e7eb',
              borderRadius: '16px',
              padding: '16px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              gap: '4px',
              opacity: loading ? 0.6 : 1,
              cursor: loading ? 'not-allowed' : 'pointer',
              transition: 'transform 0.1s',
            }}
          >
            <span style={{ fontSize: '24px' }}>{preset.emoji ?? ICONS[preset.slug] ?? '💸'}</span>
            <span style={{ fontWeight: '600', fontSize: '14px' }}>{preset.name ?? preset.label}</span>
            <span style={{ fontSize: '12px', color: 'var(--green-mid)' }}>
              £{(pence / 100).toFixed(2)}
            </span>
          </button>
        );
      })}
    </div>
  );
}
