import { useState, useEffect } from 'react';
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
import { useCars } from './hooks/useCars';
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
    }
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  },[]);

  useEffect(() => {
    if (detailVin) window.scrollTo({ top: 0 });
  }, [detailVin]);

  function openDetail(car: Car) {
    const key = car.vin || car.id;
    window.history.pushState({}, '', `/car/${encodeURIComponent(key)}`);
    setDetailVin(key);
  }

  function closeDetail() {
    window.history.pushState({}, '', '/');
    setDetailVin(null);
  }

  const detailCar = detailVin
    ? cars.find((c) => c.vin === detailVin || c.id === detailVin) ?? null
    : null;

  if (detailVin && loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-gray-400 text-sm">Загрузка…</div>
      </div>
    );
  }

  if (detailVin && detailCar) {
    return (
      <>
        <Header onCallbackRequest={() => setCallbackOpen(true)} onServiceRequest={() => setServiceModalOpen(true)} />
        <CarDetail car={detailCar} onBack={closeDetail} onBook={setBookingCar} />
        <Footer />
        <BookingModal car={bookingCar} onClose={() => setBookingCar(null)} />
        <CallbackModal open={callbackOpen} onClose={() => setCallbackOpen(false)} />
        <ServiceModal open={serviceModalOpen} onClose={() => setServiceModalOpen(false)} />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-white font-sans">
      <Header onCallbackRequest={() => setCallbackOpen(true)} onServiceRequest={() => setServiceModalOpen(true)} />
      <Hero />
      <PromoSlider onSelectModel={setPendingModel} />
      <ModelRange onSelectModel={setPendingModel} />
      <Quiz /> {/* <--- ВОТ ЭТА СТРОЧКА БЫЛА ПРОПУЩЕНА */}
      <Catalog
        cars={cars}
        loading={loading}
        error={error}
        onBook={setBookingCar}
        onDetail={openDetail}
        initialModel={pendingModel}
        onModelFilterApplied={() => setPendingModel('')}
      />
      <TestDrive />
      <TradeIn />
      <CreditCalculator />
      <Contacts />
      <Footer />
      <BookingModal car={bookingCar} onClose={() => setBookingCar(null)} />
      <CallbackModal open={callbackOpen} onClose={() => setCallbackOpen(false)} />
      <ServiceModal open={serviceModalOpen} onClose={() => setServiceModalOpen(false)} />
    </div>
  );
}
