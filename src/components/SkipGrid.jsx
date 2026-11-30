'use client';

const ICONS = {
  coffee:   '☕',
  lunch:    '🥗',
  pint:     '🍺',
  takeaway: '🥡',
};

export default function SkipGrid({ presets, onSkip, loading }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {presets.map((preset) => (
        <button
          key={preset.id}
          onClick={() => onSkip(preset)}
          disabled={loading}
          className="rounded-2xl p-4 flex flex-col items-start gap-1 active:scale-95 transition-transform"
          style={{ background: '#fff', border: '1.5px solid #e5e7eb', opacity: loading ? 0.6 : 1 }}
        >
          <span className="text-2xl">{ICONS[preset.slug] ?? '💸'}</span>
          <span className="font-semibold text-sm">{preset.label}</span>
          <span className="text-xs" style={{ color: 'var(--green-mid)' }}>
            £{(preset.amount_pence / 100).toFixed(2)}
          </span>
        </button>
      ))}
    </div>
  );
}
