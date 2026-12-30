import { useState, useMemo, useEffect, useRef } from 'react';
import { SlidersHorizontal, X, ChevronDown, Check, ArrowDownUp } from 'lucide-react';
import { CarCard } from './CarCard';
import { SkeletonCard } from './SkeletonCard';
import { GiftCluster, SnowDrift } from './NewYearDecor';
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

export function Catalog({
  cars,
  loading,
  error,
  onBook,
  onDetail,
  initialModel,
  onModelFilterApplied,
}: Props) {
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState(initialFilters);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 0]);
  const [sortBy, setSortBy] = useState(SORT_OPTIONS[0].value);

  const minMaxPrices = useMemo(() => {
    if (cars.length === 0) return { min: 0, max: 5000000 };
    const prices = cars.map((c) => Number(c.price)).filter((p) => !isNaN(p) && p > 0);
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
      setFilters((prev) => ({ ...prev, model: initialModel }));
      setVisible(PAGE_SIZE);
      onModelFilterApplied?.();
    }
  }, [initialModel, onModelFilterApplied]);

  const handleFilterChange = (key: keyof typeof initialFilters, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setVisible(PAGE_SIZE);
  };

  const options = useMemo(() => {
    const models = [...new Set(cars.map((c) => c.model))].sort();
    const toMapOptions = (entries: [string, string][]) =>
      [...new Map(entries.filter(([label]) => Boolean(label))).entries()].map(([label, value]) => ({
        label,
        value,
      }));
    const transmissions = toMapOptions(
      cars.map((c) => [translateTransmission(c.transmission), c.transmission] as [string, string])
    );
    const drives = toMapOptions(cars.map((c) => [translateDrive(c.drive), c.drive] as [string, string]));
    const bodyTypes = toMapOptions(cars.map((c) => [translateBody(c.bodyType), c.bodyType] as [string, string]));
    const years = [...new Set(cars.map((c) => c.year))].sort((a, b) => b - a).map(String);
    const colors = toMapOptions(cars.map((c) => [translateColor(c.color), c.color] as [string, string]));
    const engines = Object.entries(ENGINE_POWER_RANGES).map(([key, { label }]) => ({
      value: key,
      label,
    }));
    return { models, transmissions, drives, bodyTypes, years, colors, engines };
  }, [cars]);

  const processedCars = useMemo(() => {
    const [minPrice, maxPrice] = [...priceRange].sort((a, b) => a - b);

    const filtered = cars.filter((c) => {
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
        case 'price_asc':
          return Number(a.price) - Number(b.price);
        case 'price_desc':
          return Number(b.price) - Number(a.price);
        case 'year_desc':
          return Number(b.year) - Number(a.year);
        case 'name_asc':
          return `${a.brand} ${a.model}`.localeCompare(`${b.brand} ${b.model}`);
        default:
          return 0;
      }
    });
  }, [cars, filters, priceRange, sortBy]);

  const activeFiltersCount =
    Object.values(filters).filter(Boolean).length +
    (priceRange[0] > minMaxPrices.min || priceRange[1] < minMaxPrices.max ? 1 : 0);

  function resetFilters() {
    setFilters(initialFilters);
    setPriceRange([minMaxPrices.min, minMaxPrices.max]);
    setSortBy(SORT_OPTIONS[0].value);
    setVisible(PAGE_SIZE);
  }

  const shown = processedCars.slice(0, visible);

  const [minVal, maxVal] = [...priceRange].sort((a, b) => a - b);
  const leftPercent = ((minVal - minMaxPrices.min) / (minMaxPrices.max - minMaxPrices.min || 1)) * 100;
  const rightPercent = 100 - ((maxVal - minMaxPrices.min) / (minMaxPrices.max - minMaxPrices.min || 1)) * 100;

  return (
    <section id="catalog" className="bg-surface border-t border-line py-16 md:py-20 catalog-section scroll-mt-[104px] overflow-x-clip">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
          <div className="flex items-end gap-5">
            <div>
              <p className="lada-eyebrow mb-2">Склад дилера</p>
              <h2 className="lada-h2">Автомобили в наличии</h2>
            </div>
            <GiftCluster preset="trio" withCandyCane className="hidden lg:inline-flex mb-0.5" />
          </div>

          {!loading && cars.length > 0 && (
            <button
              onClick={() => setShowFilters((v) => !v)}
              className={`ny-snow-btn inline-flex items-center gap-2 h-[38px] px-5 rounded-[24px] border text-[12px] font-bold uppercase tracking-[1px] transition-colors self-start sm:self-auto whitespace-nowrap ${
                showFilters || activeFiltersCount > 0
                  ? 'bg-steel text-white border-steel'
                  : 'bg-white text-body border-body hover:bg-body hover:text-white'
              }`}
            >
              <SlidersHorizontal size={14} strokeWidth={1.75} />
              <span className="hidden sm:inline">Фильтры</span>
              <span className="sm:hidden">Параметры</span>
              {activeFiltersCount > 0 && (
                <span className="ml-0.5 text-lada tabular-nums">({activeFiltersCount})</span>
              )}
              <ChevronDown
                size={14}
                className={`transition-transform duration-150 ${showFilters ? 'rotate-180' : ''}`}
              />
            </button>
          )}
        </div>

        {/* Collapsible filter panel */}
        <div
          className={`transition-all duration-300 ease-in-out overflow-hidden ${
            showFilters ? 'max-h-[1000px] mb-8' : 'max-h-0'
          }`}
        >
          {cars.length > 0 && (
            <div className="relative bg-white border border-line p-5 md:p-6">
              <SnowDrift variant="thin" />
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-6">
                <CustomSelect
                  label="Модель"
                  value={filters.model}
                  onChange={(v) => handleFilterChange('model', v)}
                  options={options.models.map((m) => ({ label: m, value: m }))}
                  placeholder="Все модели"
                />
                <CustomSelect
                  label="КПП"
                  value={filters.transmission}
                  onChange={(v) => handleFilterChange('transmission', v)}
                  options={options.transmissions}
                  placeholder="Любая"
                />
                <CustomSelect
                  label="Привод"
                  value={filters.drive}
                  onChange={(v) => handleFilterChange('drive', v)}
                  options={options.drives}
                  placeholder="Любой"
                />
                <CustomSelect
                  label="Кузов"
                  value={filters.bodyType}
                  onChange={(v) => handleFilterChange('bodyType', v)}
                  options={options.bodyTypes}
                  placeholder="Любой"
                />
                <CustomSelect
                  label="Год"
                  value={filters.year}
                  onChange={(v) => handleFilterChange('year', v)}
                  options={options.years.map((y) => ({ label: y, value: y }))}
                  placeholder="Любой"
                />
                <CustomSelect
                  label="Цвет"
                  value={filters.color}
                  onChange={(v) => handleFilterChange('color', v)}
                  options={options.colors}
                  placeholder="Любой"
                />
                <CustomSelect
                  label="Мощность"
                  value={filters.engine}
                  onChange={(v) => handleFilterChange('engine', v)}
                  options={options.engines}
                  placeholder="Любая"
                />
              </div>

              <div className="max-w-md">
                <div className="flex items-baseline justify-between mb-2">
                  <label className="lada-label mb-0">Цена</label>
                  <span className="text-[14px] font-bold text-steel tabular-nums">
                    {fmt(minVal)} — {fmt(maxVal)} ₽
                  </span>
                </div>
                <div className="relative h-7 flex items-center">
                  <div className="absolute w-full h-[2px] bg-line-strong" />
                  <div
                    className="absolute h-[2px] bg-lada"
                    style={{ left: `${leftPercent}%`, right: `${rightPercent}%` }}
                  />
                  <input
                    type="range"
                    min={minMaxPrices.min}
                    max={minMaxPrices.max}
                    value={priceRange[0]}
                    onChange={(e) => setPriceRange([Number(e.target.value), priceRange[1]])}
                    aria-label="Минимальная цена"
                    className="absolute w-full bg-transparent cursor-pointer range-thumb"
                  />
                  <input
                    type="range"
                    min={minMaxPrices.min}
                    max={minMaxPrices.max}
                    value={priceRange[1]}
                    onChange={(e) => setPriceRange([priceRange[0], Number(e.target.value)])}
                    aria-label="Максимальная цена"
                    className="absolute w-full bg-transparent cursor-pointer range-thumb"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 mt-4 border-t border-line">
                <p className="text-[14px] text-muted">
                  Найдено: <span className="font-bold text-steel tabular-nums">{processedCars.length}</span>
                </p>
                {activeFiltersCount > 0 && (
                  <button
                    onClick={resetFilters}
                    className="inline-flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[0.06em] text-lada hover:text-lada-hover transition-colors"
                  >
                    <X size={13} /> Сбросить
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Sort row */}
        {!loading && cars.length > 0 && (
          <div className="flex items-end justify-between gap-4 mb-6">
            <p className="text-[13px] text-subtle tabular-nums hidden sm:block">
              Показано {shown.length} из {processedCars.length}
              {processedCars.length < cars.length ? ` (всего: ${cars.length})` : ''}
            </p>
            <div className="w-full sm:w-[240px] ml-auto">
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

        {error && (
          <div className="bg-white border border-lada p-6 text-center text-body mb-8 text-[14px]">
            Не удалось загрузить каталог: {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading
            ? Array.from({ length: PAGE_SIZE }).map((_, i) => <SkeletonCard key={i} />)
            : shown.map((car) => <CarCard key={car.id} car={car} onBook={onBook} onDetail={onDetail} />)}
        </div>

        {!loading && !error && processedCars.length === 0 && (
          <div className="text-center py-20 bg-white border border-line">
            <p className="text-[18px] font-light uppercase text-steel mb-2">Автомобили не найдены</p>
            <p className="text-[14px] text-muted">Попробуйте изменить параметры фильтра</p>
          </div>
        )}

        {!loading && processedCars.length > 0 && (
          <div className="mt-10 flex flex-col items-center gap-3">
            {visible < processedCars.length && (
              <button
                onClick={() => setVisible((v) => v + PAGE_SIZE)}
                className="lada-btn-secondary px-8"
              >
                Показать ещё · {Math.min(PAGE_SIZE, processedCars.length - visible)} авто
              </button>
            )}
            <p className="text-[12px] text-subtle tabular-nums">
              {shown.length} из {processedCars.length}
              {processedCars.length < cars.length ? ` · всего: ${cars.length}` : ''}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

interface CustomSelectProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  placeholder: string;
  icon?: React.ElementType;
}

function CustomSelect({ label, value, onChange, options, placeholder, icon: Icon }: CustomSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const selectedLabel = options.find((o) => o.value === value)?.label || placeholder;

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
      <label className="lada-label">{label}</label>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full h-[46px] flex items-center justify-between border border-line-strong rounded-none px-3.5 text-[14px] text-steel bg-white hover:border-body focus:outline-none focus:border-lada transition-colors"
      >
        <div className="flex items-center gap-2 truncate">
          {Icon && <Icon size={14} className="text-subtle flex-shrink-0" strokeWidth={1.5} />}
          <span className="truncate">{selectedLabel}</span>
        </div>
        <ChevronDown
          size={15}
          className={`text-subtle transition-transform duration-150 ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {isOpen && (
        <div className="absolute top-full mt-1 w-full bg-white border border-line-strong z-20 max-h-60 overflow-y-auto">
          <button
            type="button"
            onClick={() => {
              onChange('');
              setIsOpen(false);
            }}
            className="w-full text-left px-4 py-2.5 text-[14px] text-muted hover:bg-surface"
          >
            {placeholder}
          </button>
          {options.map((o) => (
            <button
              type="button"
              key={o.value}
              onClick={() => {
                onChange(o.value);
                setIsOpen(false);
              }}
              className={`w-full text-left px-4 py-2.5 text-[14px] hover:bg-surface flex items-center justify-between transition-colors ${
                value === o.value ? 'font-bold text-lada bg-lada-tint' : 'text-steel'
              }`}
            >
              <span>{o.label}</span>
              {value === o.value && <Check size={14} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
