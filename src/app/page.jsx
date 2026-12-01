'use client';

import { useState, useEffect, useCallback } from 'react';
import PotCard from '@/components/PotCard';
import SkipGrid from '@/components/SkipGrid';
import RecentSkips from '@/components/RecentSkips';
import GiveModal from '@/components/GiveModal';
import { getPot, logSkip, getSkipPresets, getToken } from '@/lib/api';

export default function HomePage() {
  const [pot, setPot]             = useState(null);
  const [presets, setPresets]     = useState([]);
  const [skipping, setSkipping]   = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [authed, setAuthed]       = useState(false);

  // Redirect to login if no JWT is present.
  useEffect(() => {
    if (!getToken()) {
      window.location.replace('/login');
    } else {
      setAuthed(true);
    }
  }, []);

  const fetchPot = useCallback(async () => {
    try {
      const data = await getPot();
      setPot(data);
    } catch (err) {
      console.error('getPot failed', err);
    }
  }, []);

  useEffect(() => {
    if (!authed) return;
    fetchPot();
    getSkipPresets().then(setPresets).catch(console.error);
  }, [authed, fetchPot]);

  async function handleSkip(preset) {
    setSkipping(true);
    try {
      await logSkip({ amount_pence: preset.amount_pence, preset_id: preset.id });
      await fetchPot();
      setRefreshKey((k) => k + 1);
    } catch (err) {
      console.error('logSkip failed', err);
    } finally {
      setSkipping(false);
    }
  }

  async function handleDone() {
    await fetchPot();
    setRefreshKey((k) => k + 1);
    setModalOpen(false);
  }

  // Don't flash the home UI while redirecting unauthenticated users.
  if (!authed) return null;

  return (
    <main className="min-h-screen flex flex-col" style={{ background: 'var(--cream)', color: 'var(--text)' }}>
      <header className="px-5 pt-safe pt-4 pb-3 flex items-center justify-between" style={{ background: 'var(--green-dark)' }}>
        <span className="text-white font-bold text-xl tracking-tight">Share</span>
        <span className="text-white/60 text-sm">This week</span>
      </header>

      <div className="px-4 pt-4">
        <PotCard pot={pot} onGive={() => setModalOpen(true)} />
      </div>

      <div className="px-4 pt-5">
        <p className="text-sm font-semibold mb-3" style={{ color: 'var(--muted)' }}>What are you skipping?</p>
        <SkipGrid presets={presets} onSkip={handleSkip} loading={skipping} />
      </div>

      <div className="px-4 pt-6 pb-10 flex-1">
        <RecentSkips key={refreshKey} skips={pot?.skips ?? []} />
      </div>

      {modalOpen && (
        <GiveModal
          pot={pot}
          giftAidDeclared={pot?.gift_aid_declared ?? false}
          onClose={() => setModalOpen(false)}
          onDone={handleDone}
        />
      )}
    </main>
  );
}
