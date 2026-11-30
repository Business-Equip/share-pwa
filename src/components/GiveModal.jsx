'use client';

import { useState, useEffect } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { getProjects, createGiveIntent } from '@/lib/api';

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY);

function StepChooseProject({ potTotal, onSelect, onClose }) {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    getProjects().then(setProjects).finally(() => setLoading(false));
  }, []);

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between p-5 border-b border-gray-100">
        <h2 className="text-lg font-bold">Choose a project</h2>
        <button onClick={onClose} className="text-2xl text-gray-400 leading-none">×</button>
      </div>
      <div className="p-4 text-sm text-center" style={{ color: 'var(--muted)' }}>
        You're giving <strong style={{ color: 'var(--green-dark)' }}>£{(potTotal / 100).toFixed(2)}</strong> from your pot
      </div>
      {loading ? (
        <div className="flex-1 flex items-center justify-center text-gray-400">Loading projects…</div>
      ) : (
        <div className="flex-1 overflow-y-auto px-4 pb-6 flex flex-col gap-3">
          {projects.map((project) => {
            const pct = project.goal_pence > 0 ? Math.min(100, Math.round((project.raised_pence / project.goal_pence) * 100)) : 0;
            return (
              <button key={project.id} onClick={() => onSelect(project)}
                className="text-left rounded-2xl p-4 shadow-sm active:scale-95 transition-transform"
                style={{ background: '#fff', border: '1.5px solid #e5e7eb' }}>
                <p className="font-semibold text-sm mb-1">{project.title}</p>
                <p className="text-xs mb-3" style={{ color: 'var(--muted)' }}>{project.charity_name}</p>
                <div className="h-1.5 rounded-full" style={{ background: '#e5e7eb' }}>
                  <div className="h-1.5 rounded-full" style={{ width: `${pct}%`, background: 'var(--green-light)' }} />
                </div>
                <p className="text-xs mt-1" style={{ color: 'var(--muted)' }}>
                  £{(project.raised_pence / 100).toFixed(2)} raised of £{(project.goal_pence / 100).toFixed(2)} ({pct}%)
                </p>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function PaymentForm({ potTotal, project, giftAid, onSuccess, onBack }) {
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
    <form onSubmit={handlePay} className="flex flex-col h-full">
      <div className="flex items-center gap-3 p-5 border-b border-gray-100">
        <button type="button" onClick={onBack} className="text-gray-400 text-xl">←</button>
        <h2 className="text-lg font-bold">Confirm & pay</h2>
      </div>
      <div className="flex-1 overflow-y-auto px-5 py-4 flex flex-col gap-5">
        <div className="rounded-2xl p-4" style={{ background: 'var(--green-dark)', color: '#fff' }}>
          <p className="text-sm opacity-70 mb-1">{project.charity_name}</p>
          <p className="font-semibold mb-3">{project.title}</p>
          <div className="flex justify-between text-sm">
            <span className="opacity-70">Your pot</span>
            <span>£{(potTotal / 100).toFixed(2)}</span>
          </div>
          {giftAid && (
            <div className="flex justify-between text-sm mt-1">
              <span className="opacity-70">Gift Aid (25%)</span>
              <span>+£{(giftAidAmount / 100).toFixed(2)}</span>
            </div>
          )}
          <div className="border-t border-white/20 mt-2 pt-2 flex justify-between font-bold">
            <span>Total to charity</span>
            <span>£{(totalWithGA / 100).toFixed(2)}</span>
          </div>
        </div>
        <PaymentElement />
        {error && <p className="text-sm text-red-600">{error}</p>}
      </div>
      <div className="p-5 border-t border-gray-100">
        <button type="submit" disabled={paying || !stripe}
          className="w-full py-4 rounded-2xl font-semibold text-base transition-opacity"
          style={{ background: 'var(--green-dark)', color: '#fff', opacity: paying ? 0.6 : 1 }}>
          {paying ? 'Processing…' : `Give £${(potTotal / 100).toFixed(2)}`}
        </button>
      </div>
    </form>
  );
}

function StepPay({ potTotal, project, giftAid, onSuccess, onBack }) {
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
      <PaymentForm potTotal={potTotal} project={project} giftAid={giftAid} onSuccess={onSuccess} onBack={onBack} />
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
  const potTotal = pot?.total_pence ?? 0;

  return (
    <div className="fixed inset-0 z-50 flex items-end" style={{ background: 'rgba(0,0,0,0.5)' }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="w-full rounded-t-3xl flex flex-col safe-bottom" style={{ background: '#fff', height: '90vh' }}>
        {step === 'choose' && (
          <StepChooseProject potTotal={potTotal} onSelect={(p) => { setProject(p); setStep('pay'); }} onClose={onClose} />
        )}
        {step === 'pay' && project && (
          <>
            <div className="px-5 pt-4 pb-3 flex items-center justify-between gap-3" style={{ borderBottom: '1px solid #f3f4f6' }}>
              <div>
                <p className="text-sm font-medium">Gift Aid</p>
                <p className="text-xs" style={{ color: 'var(--muted)' }}>Boost your gift by 25% at no cost (UK taxpayers only)</p>
              </div>
              <button type="button" onClick={() => setGiftAid(!giftAid)}
                className="relative w-11 h-6 rounded-full transition-colors flex-shrink-0"
                style={{ background: giftAid ? 'var(--green-mid)' : '#d1d5db' }}>
                <span className="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform"
                  style={{ transform: giftAid ? 'translateX(20px)' : 'translateX(0)' }} />
              </button>
            </div>
            <StepPay potTotal={potTotal} project={project} giftAid={giftAid} onSuccess={() => setStep('success')} onBack={() => setStep('choose')} />
          </>
        )}
        {step === 'success' && project && (
          <StepSuccess project={project} potTotal={potTotal} onClose={() => { onDone?.(); onClose(); }} />
        )}
      </div>
    </div>
  );
}
