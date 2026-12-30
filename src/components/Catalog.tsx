import { useState, useMemo, useEffect, useRef } from 'react';
import { SlidersHorizontal, X, ChevronDown, Check, ArrowDownUp } from 'lucide-react';
import { CarCard } from './CarCard';
import { SkeletonCard } from './SkeletonCard';
import { translateTransmission, translateDrive, translateBody, translateColor } from '../utils/translations';
import type { Car } from '../types';

const PAGE_SIZE = 6;
const fmt = (n: number) => n.toLocaleString('ru-RU');

const initialFilters = {
  model: '',
  transmission: '',
  drive: '',
  bodyType: '',
  year: '',
  color: '',
  engine: '',
};

const ENGINE_POWER_RANGES = {
  'до-100': { label: 'До 100 л.с.', min: 0, max: 99 },
  '100-120': { label: '100 - 120 л.с.', min: 100, max: 120 },
  '120-150': { label: '120 - 150 л.с.', min: 121, max: 150 },
};

const SORT_OPTIONS = [
  { value: 'price_asc', label: 'Сначала дешевле' },
  { value: 'price_desc', label: 'Сначала дороже' },
  { value: 'year_desc', label: 'По году (сначала новые)' },
  { value: 'name_asc', label: 'По названию (А-Я)' },
];

interface Props {
  cars: Car[];
  loading: boolean;
  error: string | null;
  onBook: (car: Car) => void;
  onDetail: (car: Car) => void;
  initialModel?: string;
  onModelFilterApplied?: () => void;
}

export function Catalog({ cars, loading, error, onBook, onDetail, initialModel, onModelFilterApplied }: Props) {
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState(initialFilters);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 0]);
  const [sortBy, setSortBy] = useState(SORT_OPTIONS[0].value); 

  const minMaxPrices = useMemo(() => {
    if (cars.length === 0) return { min: 0, max: 5000000 };
    const prices = cars.map(c => Number(c.price)).filter(p => !isNaN(p) && p > 0);
    if (prices.length === 0) return { min: 0, max: 5000000 };
    return {
      min: Math.floor(Math.min(...prices) / 10000) * 10000,
      max: Math.ceil(Math.max(...prices) / 10000) * 10000,
    };
  }, [cars]);

  useEffect(() => {
    if (minMaxPrices.max > 0) {
      setPriceRange([minMaxPrices.min, minMaxPrices.max]);
    }
  }, [minMaxPrices]);
  
  useEffect(() => {
    if (initialModel) {
      setFilters(prev => ({ ...prev, model: initialModel }));
      setVisible(PAGE_SIZE);
      onModelFilterApplied?.();
    }
  }, [initialModel, onModelFilterApplied]);

  const handleFilterChange = (key: keyof typeof initialFilters, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setVisible(PAGE_SIZE);
  };

  const options = useMemo(() => {
    const models = [...new Set(cars.map(c => c.model))].sort();
    const toMapOptions = (entries: [string, string][]) =>
      [...new Map(entries.filter(([label]) => Boolean(label))).entries()].map(([label, value]) => ({ label, value }));
    const transmissions = toMapOptions(cars.map(c => [translateTransmission(c.transmission), c.transmission] as [string, string]));
    const drives = toMapOptions(cars.map(c => [translateDrive(c.drive), c.drive] as [string, string]));
    const bodyTypes = toMapOptions(cars.map(c => [translateBody(c.bodyType), c.bodyType] as [string, string]));
    const years = [...new Set(cars.map(c => c.year))].sort((a,b) => b-a).map(String);
    const colors = toMapOptions(cars.map(c => [translateColor(c.color), c.color] as [string, string]));
    const engines = Object.entries(ENGINE_POWER_RANGES).map(([key, {label}]) => ({value: key, label}));
    return { models, transmissions, drives, bodyTypes, years, colors, engines };
  }, [cars]);

  const processedCars = useMemo(() => {
    const [minPrice, maxPrice] = [...priceRange].sort((a, b) => a - b);

    const filtered = cars.filter(c => {
      const price = Number(c.price);
      if (price < minPrice || price > maxPrice) return false;
      if (filters.model && c.model !== filters.model) return false;
      if (filters.transmission && c.transmission !== filters.transmission) return false;
      if (filters.drive && c.drive !== filters.drive) return false;
      if (filters.bodyType && c.bodyType !== filters.bodyType) return false;
      if (filters.year && String(c.year) !== filters.year) return false;
      if (filters.color && c.color !== filters.color) return false;
      if (filters.engine) {
        const range = ENGINE_POWER_RANGES[filters.engine as keyof typeof ENGINE_POWER_RANGES];
        const power = Number(c.enginePower);
        if (!range || !power || power < range.min || power > range.max) return false;
      }
      return true;
    });

    return filtered.sort((a, b) => {
      switch (sortBy) {
        case 'price_asc': return Number(a.price) - Number(b.price);
        case 'price_desc': return Number(b.price) - Number(a.price);
        case 'year_desc': return Number(b.year) - Number(a.year);
        case 'name_asc': return `${a.brand} ${a.model}`.localeCompare(`${b.brand} ${b.model}`);
        default: return 0;
      }
    });
  }, [cars, filters, priceRange, sortBy]);

  const activeFiltersCount = Object.values(filters).filter(Boolean).length + 
    (priceRange[0] > minMaxPrices.min || priceRange[1] < minMaxPrices.max ? 1 : 0);

  function resetFilters() {
    setFilters(initialFilters);
    setPriceRange([minMaxPrices.min, minMaxPrices.max]);
    setSortBy(SORT_OPTIONS[0].value);
    setVisible(PAGE_SIZE);
  }

  const shown = processedCars.slice(0, visible);
  
  const [minVal, maxVal] = [...priceRange].sort((a,b) => a - b);
  const leftPercent = ((minVal - minMaxPrices.min) / (minMaxPrices.max - minMaxPrices.min || 1)) * 100;
  const rightPercent = 100 - (((maxVal - minMaxPrices.min) / (minMaxPrices.max - minMaxPrices.min || 1)) * 100);

  return (
    <section id="catalog" className="bg-gray-50 py-16 md:py-20 catalog-section">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
          <div>
            <p className="text-lada text-xs font-bold uppercase tracking-[0.2em] mb-1">Склад дилера</p>
            <h2 className="text-2xl md:text-4xl font-black text-onyx uppercase tracking-tight">Автомобили в наличии</h2>
          </div>
          {!loading && cars.length > 0 && (
            <button onClick={() => setShowFilters(v => !v)} className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full border text-sm font-semibold transition-all self-start sm:self-auto ${showFilters || activeFiltersCount > 0 ? 'bg-onyx text-white border-onyx shadow-md' : 'bg-white text-onyx border-gray-200 hover:border-onyx hover:shadow-sm'}`}>
              <SlidersHorizontal size={15} /><span className="hidden sm:inline">Фильтры</span><span className="sm:hidden">Параметры</span>
              {activeFiltersCount > 0 && <span className="bg-lada text-white text-[10px] font-black rounded-full w-5 h-5 flex items-center justify-center leading-none">{activeFiltersCount}</span>}
              <ChevronDown size={13} className={`transition-transform duration-200 ${showFilters ? 'rotate-180' : ''}`} />
            </button>
          )}
        </div>

        <div className={`transition-all duration-500 ease-in-out overflow-hidden ${showFilters ? 'max-h-[1000px] mb-8' : 'max-h-0'}`}>
          {cars.length > 0 && (
            <div className="bg-white border border-gray-100 rounded-2xl p-4 md:p-6 shadow-sm">
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-6">
                <CustomSelect label="Модель" value={filters.model} onChange={v => handleFilterChange('model', v)} options={options.models.map(m => ({ label: m, value: m }))} placeholder="Все модели"/>
                <CustomSelect label="КПП" value={filters.transmission} onChange={v => handleFilterChange('transmission', v)} options={options.transmissions} placeholder="Любая"/>
                <CustomSelect label="Привод" value={filters.drive} onChange={v => handleFilterChange('drive', v)} options={options.drives} placeholder="Любой"/>
                <CustomSelect label="Кузов" value={filters.bodyType} onChange={v => handleFilterChange('bodyType', v)} options={options.bodyTypes} placeholder="Любой"/>
                <CustomSelect label="Год" value={filters.year} onChange={v => handleFilterChange('year', v)} options={options.years.map(y => ({label: y, value: y}))} placeholder="Любой"/>
                <CustomSelect label="Цвет" value={filters.color} onChange={v => handleFilterChange('color', v)} options={options.colors} placeholder="Любой"/>
                <CustomSelect label="Мощность" value={filters.engine} onChange={v => handleFilterChange('engine', v)} options={options.engines} placeholder="Любая"/>
              </div>

              <div className="max-w-lg mx-auto md:mx-0 md:max-w-full lg:max-w-md">
                <div className="flex items-baseline justify-between mb-3">
                  <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Цена</label>
                  <span className="text-sm font-semibold text-onyx">{fmt(minVal)} — {fmt(maxVal)} ₽</span>
                </div>
                <div className="relative h-8 flex items-center">
                  <div className="absolute w-full h-1 bg-gray-200 rounded-full" />
                  <div className="absolute h-1 bg-lada rounded-full" style={{ left: `${leftPercent}%`, right: `${rightPercent}%` }}/>
                  <input type="range" min={minMaxPrices.min} max={minMaxPrices.max} value={priceRange[0]} onChange={e => setPriceRange([Number(e.target.value), priceRange[1]])} className="absolute w-full bg-transparent cursor-pointer range-thumb" />
                  <input type="range" min={minMaxPrices.min} max={minMaxPrices.max} value={priceRange[1]} onChange={e => setPriceRange([priceRange[0], Number(e.target.value)])} className="absolute w-full bg-transparent cursor-pointer range-thumb" />
                </div>
              </div>

              <div className="flex items-center justify-between pt-5 mt-4 border-t border-gray-100">
                <p className="text-sm text-gray-500">Найдено:&nbsp;<span className="font-bold text-onyx">{processedCars.length}</span></p>
                {activeFiltersCount > 0 && <button onClick={resetFilters} className="inline-flex items-center gap-1.5 text-sm text-lada font-semibold hover:underline"><X size={13} /> Сбросить</button>}
              </div>
            </div>
          )}
        </div>
        
        {!loading && cars.length > 0 && (
          <div className="flex items-center justify-end mb-6">
            <div className="w-full max-w-[240px]">
              <CustomSelect
                label="Сортировать"
                value={sortBy}
                onChange={setSortBy}
                options={SORT_OPTIONS}
                placeholder="По умолчанию"
                icon={ArrowDownUp}
              />
            </div>
          </div>
        )}

        {error && <div className="bg-red-50 border border-red-100 rounded-2xl p-6 text-center text-red-500 mb-8 text-sm">Не удалось загрузить каталог: {error}</div>}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {loading ? Array.from({ length: PAGE_SIZE }).map((_, i) => <SkeletonCard key={i} />) : shown.map(car => <CarCard key={car.id} car={car} onBook={onBook} onDetail={onDetail} />)}
        </div>
        {!loading && !error && processedCars.length === 0 && <div className="text-center py-20 text-gray-400"><p className="text-lg font-semibold">Автомобили не найдены</p><p className="text-sm mt-1">Попробуйте изменить параметры фильтра</p></div>}
        {!loading && processedCars.length > 0 && (
          <div className="mt-12 flex flex-col items-center gap-3">
            {visible < processedCars.length && <button onClick={() => setVisible(v => v + PAGE_SIZE)} className="px-10 py-3.5 bg-white border border-gray-200 text-onyx font-bold text-sm rounded-full hover:bg-onyx hover:text-white hover:border-onyx transition-all shadow-sm hover:shadow-md">Показать ещё · {Math.min(PAGE_SIZE, processedCars.length - visible)} авто</button>}
            <p className="text-xs text-gray-400">{shown.length} из {processedCars.length}{processedCars.length < cars.length ? ` · всего: ${cars.length}` : ''}</p>
          </div>
        )}
      </div>
    </section>
  );
}

interface CustomSelectProps {
  label: string; value: string; onChange: (v: string) => void;
  options: { value: string; label: string }[]; placeholder: string;
  icon?: React.ElementType;
}

function CustomSelect({ label, value, onChange, options, placeholder, icon: Icon }: CustomSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const selectedLabel = options.find(o => o.value === value)?.label || placeholder;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) setIsOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (options.length === 0) return null;

  return (
    <div className="relative" ref={ref}>
      <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">{label}</label>
      <button onClick={() => setIsOpen(!isOpen)} className="w-full flex items-center justify-between border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-onyx focus:outline-none focus:ring-2 focus:ring-lada bg-white cursor-pointer">
        <div className="flex items-center gap-2 truncate">
          {Icon && <Icon size={14} className="text-gray-400 flex-shrink-0" />}
          <span className="truncate">{selectedLabel}</span>
        </div>
        <ChevronDown size={16} className={`text-gray-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute top-full mt-1.5 w-full bg-white border border-gray-200 rounded-xl shadow-lg z-20 max-h-60 overflow-y-auto">
          <button onClick={() => { onChange(''); setIsOpen(false); }} className="w-full text-left px-4 py-2 text-sm text-gray-500 hover:bg-gray-50">{placeholder}</button>
          {options.map(o => (
            <button key={o.value} onClick={() => { onChange(o.value); setIsOpen(false); }} className={`w-full text-left px-4 py-2.5 text-sm hover:bg-lada hover:text-white flex items-center justify-between ${value === o.value ? 'font-semibold text-lada' : 'text-onyx'}`}>
              {o.label}
              {value === o.value && <Check size={16} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
