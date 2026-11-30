'use client';

export default function PotCard({ pot, onGive }) {
  const total = pot?.total_pence ?? 0;
  const count = pot?.skips?.length ?? 0;
  const empty = total === 0;

  return (
    <div
      className="rounded-3xl p-6 flex flex-col gap-2"
      style={{ background: 'var(--green-dark)', color: '#fff' }}
    >
      <p className="text-sm opacity-60 uppercase tracking-widest">Your pot</p>
      <p className="text-5xl font-bold tracking-tight">
        £{(total / 100).toFixed(2)}
      </p>
      <p className="text-sm opacity-60">
        {count === 0 ? 'No skips yet this week' : `${count} skip${count === 1 ? '' : 's'} this week`}
      </p>

      <button
        onClick={onGive}
        disabled={empty}
        className="mt-4 py-3 rounded-2xl font-semibold text-base transition-opacity active:scale-95"
        style={{
          background: empty ? 'rgba(255,255,255,0.15)' : '#fff',
          color: empty ? 'rgba(255,255,255,0.4)' : 'var(--green-dark)',
          cursor: empty ? 'not-allowed' : 'pointer',
        }}
      >
        {empty ? 'Skip something to give' : `Give £${(total / 100).toFixed(2)} now`}
      </button>
    </div>
  );
}
