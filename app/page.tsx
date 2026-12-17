import { Suspense } from 'react';
import BinusSportsBookingApp from '../components/BinusSportsBookingApp';

export default function Home() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#EAEEF8]" />}>
      <BinusSportsBookingApp />
    </Suspense>
  );
}