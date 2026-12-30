import { useState, useEffect, useCallback } from 'react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { PromoSlider } from './components/PromoSlider';
import { ModelRange } from './components/ModelRange';
import { Quiz } from './components/Quiz';
import { Catalog } from './components/Catalog';
import { TradeIn } from './components/TradeIn';
import { TestDrive } from './components/TestDrive';
import { CreditCalculator } from './components/CreditCalculator';
import { Contacts } from './components/Contacts';
import { Footer } from './components/Footer';
import { BookingModal } from './components/BookingModal';
import { CallbackModal } from './components/CallbackModal';
import { ServiceModal } from './components/ServiceModal';
import { CarDetail } from './components/CarDetail';
import { Snowfall, SectionGarland } from './components/NewYearDecor';
import { useCars } from './hooks/useCars';
import { trackPageHit } from './utils/sendLead';
import type { Car } from './types';

function getVinFromPath() {
  const m = window.location.pathname.match(/^\/car\/(.+)/);
  return m ? decodeURIComponent(m[1]) : null;
}

export default function App() {
  const { cars, loading, error } = useCars();
  const [bookingCar, setBookingCar] = useState<Car | null>(null);
  const [detailVin, setDetailVin] = useState<string | null>(getVinFromPath);
  const [pendingModel, setPendingModel] = useState('');
  const [callbackOpen, setCallbackOpen] = useState(false);
  const [serviceModalOpen, setServiceModalOpen] = useState(false);

  // Browser back/forward
  useEffect(() => {
    function onPop() {
      setDetailVin(getVinFromPath());
      trackPageHit(window.location.pathname + window.location.search);
    }
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    if (detailVin) window.scrollTo({ top: 0 });
  }, [detailVin]);

  const handleModelFilterApplied = useCallback(() => {
    setPendingModel('');
  }, []);

  function openDetail(car: Car) {
    const key = car.vin || car.id;
    const nextPath = `/car/${encodeURIComponent(key)}`;
    window.history.pushState({}, '', nextPath);
    setDetailVin(key);
    trackPageHit(nextPath);
  }

  function closeDetail() {
    window.history.pushState({}, '', '/');
    setDetailVin(null);
    trackPageHit('/');
  }

  const detailCar = detailVin
    ? cars.find((c) => c.vin === detailVin || c.id === detailVin) ?? null
    : null;

  if (detailVin && loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface">
        <div className="text-subtle text-[14px]">Загрузка…</div>
      </div>
    );
  }

  if (detailVin && detailCar) {
    return (
      <>
        <Header
          isDetailPage
          onCallbackRequest={() => setCallbackOpen(true)}
          onServiceRequest={() => setServiceModalOpen(true)}
        />
        <CarDetail car={detailCar} onBack={closeDetail} />
        <Footer isDetailPage />
        <BookingModal car={bookingCar} onClose={() => setBookingCar(null)} />
        <CallbackModal open={callbackOpen} onClose={() => setCallbackOpen(false)} />
        <ServiceModal open={serviceModalOpen} onClose={() => setServiceModalOpen(false)} />
        <Snowfall />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-white font-sans">
      <Header
        isDetailPage={false}
        onCallbackRequest={() => setCallbackOpen(true)}
        onServiceRequest={() => setServiceModalOpen(true)}
      />
      <Hero />
      <PromoSlider onSelectModel={setPendingModel} />
      <ModelRange onSelectModel={setPendingModel} />
      <SectionGarland variant="lush" bgClass="bg-surface" />
      <Quiz />
      <SectionGarland variant="bulbs" bgClass="bg-white" />
      <Catalog
        cars={cars}
        loading={loading}
        error={error}
        onBook={setBookingCar}
        onDetail={openDetail}
        initialModel={pendingModel}
        onModelFilterApplied={handleModelFilterApplied}
      />
      <SectionGarland variant="lush" bgClass="bg-surface" />
      <TestDrive />
      <SectionGarland variant="bulbs" bgClass="bg-white" />
      <TradeIn />
      <SectionGarland variant="lush" bgClass="bg-surface" />
      <CreditCalculator />
      <SectionGarland variant="bulbs" bgClass="bg-white" />
      <Contacts />
      <Footer isDetailPage={false} />
      <BookingModal car={bookingCar} onClose={() => setBookingCar(null)} />
      <CallbackModal open={callbackOpen} onClose={() => setCallbackOpen(false)} />
      <ServiceModal open={serviceModalOpen} onClose={() => setServiceModalOpen(false)} />
      <Snowfall />
    </div>
  );
}
