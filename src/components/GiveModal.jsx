'use client';

import { useState, useEffect } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { getProjects, createGiveIntent } from '@/lib/api';

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY);

const DOT_COLOURS = ['#2d6a4f', '#e07a3a', '#c0392b', '#8e44ad', '#2980b9'];

function StepChooseProject({ potTotal, onSelect, onClose }) {
  const [projects, setProjects]   = useState([]);
  const [selected, setSelected]   = useState(null);
  const [loading, setLoading]     = useState(true);

  useEffect(() => {
    getProjects().then(setProjects).finally(() => setLoading(false));
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', padding: '24px 20px 12px' }}>
        <div>
          <h2 style={{ fontSize: 22, fontWeight: 700, margin: 0, color: '#1a1a1a' }}>Choose a cause</h2>
          <p style={{ fontSize: 14, color: '#888', margin: '6px 0 0' }}>
            Where would you like £{(potTotal / 100).toFixed(2)} to go?
          </p>
        </div>
        <button onClick={onClose}
          style={{ background: '#f3f4f6', border: 'none', borderRadius: '50%', width: 32, height: 32,
            display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', fontSize: 18, color: '#555', flexShrink: 0 }}>
          ×
        </button>
      </div>

      {/* Project list */}
      {loading ? (
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#aaa' }}>Loading…</div>
      ) : (
        <div style={{ flex: 1, overflowY: 'auto', padding: '8px 20px', display: 'flex', flexDirection: 'column', gap: 12 }}>
          {projects.map((project, i) => {
            const pct = project.goal > 0 ? Math.min(100, Math.round((project.raised / project.goal) * 100)) : 0;
            const dot = DOT_COLOURS[i % DOT_COLOURS.length];
            const isSelected = selected?.id === project.id;
            return (
              <button key={project.id} onClick={() => setSelected(project)}
                style={{ textAlign: 'left', background: isSelected ? '#f0f7f4' : '#f9fafb',
                  border: isSelected ? '2px solid #2d6a4f' : '2px solid transparent',
                  borderRadius: 16, padding: '16px', cursor: 'pointer', transition: 'all 0.15s' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ width: 10, height: 10, borderRadius: '50%', background: dot, flexShrink: 0, marginTop: 3 }} />
                    <div>
                      <p style={{ fontWeight: 700, fontSize: 15, margin: 0, color: '#1a1a1a' }}>{project.charity_name}</p>
                      <p style={{ fontSize: 13, color: '#777', margin: '2px 0 0' }}>{project.title}</p>
                    </div>
                  </div>
                  <span style={{ fontSize: 14, fontWeight: 600, color: '#555', flexShrink: 0, marginLeft: 8 }}>{pct}%</span>
                </div>
                <div style={{ height: 4, background: '#e5e7eb', borderRadius: 4, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${pct}%`, background: dot, borderRadius: 4, transition: 'width 0.3s' }} />
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Continue button */}
      <div style={{ padding: '16px 20px 24px' }}>
        <button onClick={() => selected && onSelect(selected)} disabled={!selected}
          style={{ width: '100%', padding: '16px', borderRadius: 14, border: 'none', cursor: selected ? 'pointer' : 'default',
            background: selected ? '#2d6a4f' : '#c8d8d1', color: '#fff', fontSize: 16, fontWeight: 600, transition: 'background 0.2s' }}>
          Continue →
        </button>
      </div>
    </div>
  );
}

function PaymentForm({ potTotal, project, giftAid, setGiftAid, onSuccess, onBack }) {
  const stripe   = useStripe();
  const elements = useElements();
  const [paying, setPaying] = useState(false);
  const [error, setError]   = useState('');

  const giftAidAmount = giftAid ? Math.round(potTotal * 0.25) : 0;
  const totalWithGA   = potTotal + giftAidAmount;

  async function handlePay(e) {
    e.preventDefault();
    if (!stripe || !elements) return;
    setPaying(true);
    setError('');
    const { error: submitErr } = await elements.submit();
    if (submitErr) { setError(submitErr.message); setPaying(false); return; }
    const { error: stripeErr } = await stripe.confirmPayment({
      elements,
      confirmParams: { return_url: window.location.href },
      redirect: 'if_required',
    });
    if (stripeErr) { setError(stripeErr.message); setPaying(false); }
    else { onSuccess(); }
  }

  return (
    <form onSubmit={handlePay} style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Header */}
      <div style={{ padding: '24px 20px 4px' }}>
        <h2 style={{ fontSize: 22, fontWeight: 700, margin: '0 0 4px', color: '#1a1a1a' }}>Confirm giving</h2>
        <p style={{ fontSize: 13, color: '#888', margin: 0 }}>{project.charity_name} · {project.title}</p>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        {/* Summary card */}
        <div style={{ background: '#f5f5f0', borderRadius: 16, padding: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 15, marginBottom: 8 }}>
            <span style={{ color: '#555' }}>Your pot</span>
            <span style={{ fontWeight: 600 }}>£{(potTotal / 100).toFixed(2)}</span>
          </div>
          {giftAid && (
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 15, marginBottom: 8 }}>
              <span style={{ color: '#555' }}>🎁 Gift Aid (25%)</span>
              <span style={{ color: '#2d6a4f', fontWeight: 600 }}>+£{(giftAidAmount / 100).toFixed(2)}</span>
            </div>
          )}
          <div style={{ borderTop: '1px solid #ddd', paddingTop: 10, display: 'flex', justifyContent: 'space-between', fontSize: 16, fontWeight: 700 }}>
            <span>Total to charity</span>
            <span>£{(totalWithGA / 100).toFixed(2)}</span>
          </div>
        </div>

        {/* Gift Aid checkbox */}
        <div style={{ background: '#f0f7f4', border: '1.5px solid #b7d9c8', borderRadius: 14, padding: '14px 16px', display: 'flex', gap: 12, alignItems: 'flex-start' }}>
          <button type="button" onClick={() => setGiftAid(!giftAid)}
            style={{ width: 22, height: 22, borderRadius: 6, border: '2px solid #2d6a4f', background: giftAid ? '#2d6a4f' : '#fff',
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, cursor: 'pointer', marginTop: 2 }}>
            {giftAid && <span style={{ color: '#fff', fontSize: 13, lineHeight: 1 }}>✓</span>}
          </button>
          <div>
            <p style={{ fontSize: 13, fontWeight: 700, color: '#2d6a4f', margin: '0 0 2px' }}>Add Gift Aid — free 25% boost</p>
            <p style={{ fontSize: 12, color: '#555', margin: 0 }}>I am a UK taxpayer and confirm this donation is eligible for Gift Aid.</p>
          </div>
        </div>

        {/* Stripe Payment Element */}
        <PaymentElement />
        {error && <p style={{ fontSize: 13, color: '#dc2626' }}>{error}</p>}
      </div>

      {/* Buttons */}
      <div style={{ padding: '12px 20px 24px', display: 'flex', flexDirection: 'column', gap: 10 }}>
        <button type="submit" disabled={paying || !stripe}
          style={{ width: '100%', padding: '16px', borderRadius: 14, border: 'none', cursor: paying ? 'default' : 'pointer',
            background: '#1a1a1a', color: '#fff', fontSize: 16, fontWeight: 600, opacity: paying ? 0.6 : 1 }}>
          {paying ? 'Processing…' : `Pay £${(totalWithGA / 100).toFixed(2)}`}
        </button>
        <button type="button" onClick={onBack}
          style={{ width: '100%', padding: '14px', borderRadius: 14, border: '1.5px solid #d1d5db', background: '#fff',
            color: '#1a1a1a', fontSize: 15, fontWeight: 500, cursor: 'pointer' }}>
          ← Change charity
        </button>
      </div>
    </form>
  );
}

function StepPay({ potTotal, project, giftAid, setGiftAid, onSuccess, onBack }) {
  const [clientSecret, setClientSecret] = useState('');
  const [error, setError]               = useState('');

  useEffect(() => {
    createGiveIntent({ project_id: project.id, gift_aid: giftAid })
      .then((data) => setClientSecret(data.client_secret))
      .catch((err) => setError(err.message));
  }, [project.id, giftAid]);

  if (error) return (
    <div className="p-6 text-center text-red-600">
      <p className="mb-4">{error}</p>
      <button onClick={onBack} className="underline text-sm">Go back</button>
    </div>
  );

  if (!clientSecret) return (
    <div className="flex-1 flex items-center justify-center p-6 text-gray-400">Preparing payment…</div>
  );

  return (
    <Elements stripe={stripePromise} options={{ clientSecret, appearance: { theme: 'stripe', variables: { colorPrimary: '#2d6a4f' } } }}>
      <PaymentForm potTotal={potTotal} project={project} giftAid={giftAid} setGiftAid={setGiftAid} onSuccess={onSuccess} onBack={onBack} />
    </Elements>
  );
}

function StepSuccess({ project, potTotal, onClose }) {
  return (
    <div className="flex flex-col items-center justify-center h-full px-6 text-center gap-4">
      <div className="text-6xl">🌱</div>
      <h2 className="text-2xl font-bold" style={{ color: 'var(--green-dark)' }}>Thank you!</h2>
      <p className="text-sm" style={{ color: 'var(--muted)' }}>
        £{(potTotal / 100).toFixed(2)} is on its way to <strong>{project.title}</strong>.
      </p>
      <button onClick={onClose} className="mt-4 py-3 px-8 rounded-2xl font-semibold"
        style={{ background: 'var(--green-dark)', color: '#fff' }}>
        Done
      </button>
    </div>
  );
}

export default function GiveModal({ pot, giftAidDeclared, onClose, onDone }) {
  const [step, setStep]       = useState('choose');
  const [project, setProject] = useState(null);
  const [giftAid, setGiftAid] = useState(giftAidDeclared);
  const potTotal = Math.round((pot?.pot_amount ?? 0) * 100);

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.5)', padding: '20px' }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div style={{ background: '#fff', borderRadius: 24, width: '100%', maxWidth: 420, maxHeight: '85vh', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {step === 'choose' && (
          <StepChooseProject potTotal={potTotal} onSelect={(p) => { setProject(p); setStep('pay'); }} onClose={onClose} />
        )}
        {step === 'pay' && project && (
          <StepPay potTotal={potTotal} project={project} giftAid={giftAid} setGiftAid={setGiftAid} onSuccess={() => setStep('success')} onBack={() => setStep('choose')} />
        )}
        {step === 'success' && project && (
          <StepSuccess project={project} potTotal={potTotal} onClose={() => { onDone?.(); onClose(); }} />
        )}
      </div>
    </div>
  );
}
