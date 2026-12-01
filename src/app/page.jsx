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

  // Redirect unauthenticated users to login.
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

  // Don't flash home UI while redirecting unauthenticated users.
  if (!authed) return null;

  return (
    <div style={{ background: '#f5f4f0', minHeight: '100vh', maxWidth: '420px', margin: '0 auto', paddingBottom: '80px' }}>

      {/* Header */}
      <div style={{ padding: '56px 24px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontFamily: 'Georgia, "Times New Roman", serif', fontSize: '26px', color: '#2d6a4f', letterSpacing: '-0.5px', fontWeight: 400 }}>share</span>
        <div style={{ width: '38px', height: '38px', borderRadius: '50%', background: '#d8f3dc', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2d6a4f', fontWeight: 700, fontSize: '14px' }}>
          JD
        </div>
      </div>

      {/* Pot card */}
      <div style={{ padding: '0 16px 24px' }}>
        <PotCard pot={pot} onGive={() => setModalOpen(true)} />
      </div>

      {/* Skip grid */}
      <div style={{ padding: '0 16px 8px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '12px' }}>
          <span style={{ fontSize: '18px', fontWeight: 700, letterSpacing: '-0.3px', color: '#1a1a18' }}>Log a skip</span>
        </div>
        <SkipGrid presets={presets} onSkip={handleSkip} loading={skipping} />
      </div>

      {/* Recent skips */}
      <div style={{ padding: '16px 16px 0' }}>
        <div style={{ marginBottom: '12px' }}>
          <span style={{ fontSize: '18px', fontWeight: 700, letterSpacing: '-0.3px', color: '#1a1a18' }}>Recent skips</span>
        </div>
        <RecentSkips key={refreshKey} skips={pot?.skips ?? []} />
      </div>

      {/* Bottom nav */}
      <div style={{
        position: 'fixed', bottom: 0, left: '50%', transform: 'translateX(-50%)',
        width: '100%', maxWidth: '420px',
        background: '#fff', borderTop: '1px solid #e0deda',
        display: 'flex', padding: '10px 0 24px',
      }}>
        {[
          { icon: '🏠', label: 'HOME', active: true },
          { icon: '🌱', label: 'CAUSES' },
          { icon: '📊', label: 'IMPACT' },
          { icon: '👤', label: 'PROFILE' },
        ].map(({ icon, label, active }) => (
          <div key={label} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', cursor: 'pointer' }}>
            <span style={{ fontSize: '22px' }}>{icon}</span>
            <span style={{ fontSize: '10px', fontWeight: 600, color: active ? '#2d6a4f' : '#6b6a65', letterSpacing: '0.05em' }}>{label}</span>
          </div>
        ))}
      </div>

      {modalOpen && (
        <GiveModal
          pot={pot}
          giftAidDeclared={pot?.gift_aid_declared ?? false}
          onClose={() => setModalOpen(false)}
          onDone={handleDone}
        />
      )}
    </div>
  );
}
