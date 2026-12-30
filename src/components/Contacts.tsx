import { MapPin, Phone, Mail, Clock, Navigation } from 'lucide-react';

export function Contacts() {
  return (
    <section id="contacts" className="bg-white py-16 md:py-24">
      <div className="max-w-7xl mx-auto px-4">
        
        {/* Заголовок */}
        <div className="mb-10 md:mb-12">
          <p className="text-lada text-[11px] font-bold uppercase tracking-[0.2em] mb-3">Свяжитесь с нами</p>
          <h2 className="text-3xl md:text-5xl font-black text-onyx uppercase tracking-tight leading-none">
            Контакты и адрес
          </h2>
        </div>

        {/* Главная карточка контактов */}
        <div className="bg-white rounded-3xl shadow-xl shadow-gray-200/50 border border-gray-100 overflow-hidden flex flex-col lg:grid lg:grid-cols-2 min-h-[500px]">

          {/* Левая часть - Информация */}
          <div className="p-8 md:p-12 flex flex-col justify-between relative">
            <div>
              <div className="mb-10">
                <h3 className="text-2xl md:text-3xl font-black text-onyx uppercase tracking-tight mb-2">LADA Прагматика Парнас</h3>
                <p className="text-gray-500 font-medium">Официальный дилер LADA в Санкт-Петербурге</p>
              </div>

              <div className="space-y-6">
                
                {/* Телефон - Акцентный блок */}
                <div className="flex items-start gap-5">
                  <div className="w-12 h-12 rounded-2xl bg-lada/10 flex items-center justify-center flex-shrink-0 mt-1">
                    <Phone size={24} className="text-lada" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Отдел продаж</span>
                    <a href="tel:+78124496848" className="text-2xl md:text-3xl font-black text-onyx hover:text-lada transition-colors tracking-tight leading-none">
                      +7 (812) 449-68-48
                    </a>
                    <div className="flex items-center gap-2 mt-3 text-sm text-gray-600 font-medium">
                      <Clock size={16} className="text-lada" />
                      <span>Ежедневно с 09:00 до 21:00</span>
                    </div>
                  </div>
                </div>

                <div className="h-px w-full bg-gray-100 my-4" />

                {/* Адрес */}
                <div className="flex items-start gap-5">
                  <div className="w-10 h-10 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <MapPin size={20} className="text-gray-400" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Ждем вас в гости</span>
                    <a href="https://yandex.ru/maps/?text=Санкт-Петербург+ул+Меркурьева+6" target="_blank" rel="noreferrer" className="text-base font-bold text-onyx hover:text-lada transition-colors leading-tight">
                      СПб, ул. Меркурьева, 6 стр.1
                    </a>
                    <span className="text-sm text-gray-500 font-medium mt-1">ст. м. Парнас</span>
                  </div>
                </div>

                {/* Email */}
                <div className="flex items-start gap-5">
                  <div className="w-10 h-10 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Mail size={20} className="text-gray-400" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Для писем</span>
                    <a href="mailto:call@lada-parnas.ru" className="text-base font-bold text-onyx hover:text-lada transition-colors">
                      call@lada-parnas.ru
                    </a>
                  </div>
                </div>

              </div>
            </div>

            {/* Кнопки действий */}
            <div className="mt-10 pt-4 flex flex-col sm:flex-row gap-3">
              <a
                href="tel:+78124496848"
                className="flex-1 flex items-center justify-center gap-2 bg-lada text-white px-6 py-4 rounded-xl font-bold text-sm uppercase tracking-widest hover:bg-orange-600 active:scale-95 transition-all shadow-md shadow-lada/20"
              >
                <Phone size={18} />
                Позвонить
              </a>
              <a
                href="https://yandex.ru/maps/?text=Санкт-Петербург+ул+Меркурьева+6"
                target="_blank"
                rel="noreferrer"
                className="flex-1 flex items-center justify-center gap-2 bg-gray-50 border border-gray-200 text-onyx px-6 py-4 rounded-xl font-bold text-sm uppercase tracking-widest hover:bg-white hover:border-gray-300 active:scale-95 transition-all"
              >
                <Navigation size={18} className="text-gray-400" />
                Маршрут
              </a>
            </div>
          </div>

          {/* Правая часть - Карта */}
<div className="relative min-h-[350px] lg:min-h-full bg-gray-100 border-t lg:border-t-0 lg:border-l border-gray-100">
            <iframe
              src="https://yandex.ru/map-widget/v1/?from=mapframe&ll=30.342450%2C60.072399&mode=poi&poi%5Bpoint%5D=30.340078%2C60.071757&poi%5Buri%5D=ymapsbm1%3A%2F%2Forg%3Foid%3D1324287546&z=16.4"
              width="100%"
              height="100%"
              frameBorder="0"
              title="Прагматика LADA Парнас на карте"
              // Слегка приглушаем цвета карты, чтобы она выглядела более стильно и дорого
              className="absolute inset-0 w-full h-full grayscale-[0.1] contrast-125 saturate-110" 
              allowFullScreen
            />
          </div>

        </div>
      </div>
    </section>
  );
}
