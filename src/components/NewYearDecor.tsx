import { useEffect, useRef } from 'react';
import { Star } from 'lucide-react';

interface Flake {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  phase: number;
  spin: number;
  spinSpeed: number;
  isCrystal: boolean;
  alpha: number;
}

export function Snowfall() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const prefersReduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = canvas.getContext('2d');
    } catch {
      return;
    }
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const count = width < 640 ? 26 : 48;
    const flakes: Flake[] = Array.from({ length: count }, (_, idx) => {
      const isCrystal = idx % 3 === 0;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: isCrystal ? 4.5 + Math.random() * 5.8 : 1.7 + Math.random() * 3.0,
        vy: isCrystal ? 0.42 + Math.random() * 0.68 : 0.65 + Math.random() * 1.15,
        vx: -0.25 + Math.random() * 0.5,
        phase: Math.random() * Math.PI * 2,
        spin: Math.random() * Math.PI * 2,
        spinSpeed: (Math.random() - 0.5) * 0.014,
        isCrystal,
        alpha: isCrystal ? 0.72 + Math.random() * 0.25 : 0.58 + Math.random() * 0.34,
      };
    });

    const drawCrystal = (f: Flake) => {
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.spin);
      ctx.globalAlpha = f.alpha;

      const drawArms = (stroke: string, lineWidth: number) => {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = lineWidth;
        ctx.lineCap = 'round';
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const angle = (i * Math.PI) / 3;
          const cos = Math.cos(angle);
          const sin = Math.sin(angle);
          const tipX = cos * f.r;
          const tipY = sin * f.r;
          ctx.moveTo(0, 0);
          ctx.lineTo(tipX, tipY);

          const branchStart = f.r * 0.56;
          const branchLen = f.r * 0.34;
          const bx = cos * branchStart;
          const by = sin * branchStart;
          const a1 = angle + Math.PI / 4;
          const a2 = angle - Math.PI / 4;
          ctx.moveTo(bx, by);
          ctx.lineTo(bx + Math.cos(a1) * branchLen, by + Math.sin(a1) * branchLen);
          ctx.moveTo(bx, by);
          ctx.lineTo(bx + Math.cos(a2) * branchLen, by + Math.sin(a2) * branchLen);
        }
        ctx.stroke();
      };

      drawArms('rgba(148, 184, 219, 0.78)', 2.2);
      drawArms('rgba(255, 255, 255, 0.97)', 1.05);
      ctx.restore();
    };

    const drawDot = (f: Flake) => {
      ctx.save();
      ctx.globalAlpha = f.alpha;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
      ctx.fill();
      ctx.lineWidth = 0.8;
      ctx.strokeStyle = 'rgba(164, 194, 224, 0.6)';
      ctx.stroke();
      ctx.restore();
    };

    let rafId = 0;
    let time = 0;

    const tick = () => {
      time += 0.012;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.vy;
        f.x += f.vx + Math.sin(time + f.phase) * 0.38;
        f.spin += f.spinSpeed;

        if (f.y - f.r > height) {
          f.y = -f.r - 4;
          f.x = Math.random() * width;
        }
        if (f.x < -f.r - 12) f.x = width + f.r + 6;
        if (f.x > width + f.r + 12) f.x = -f.r - 6;

        if (f.isCrystal) {
          drawCrystal(f);
        } else {
          drawDot(f);
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    window.addEventListener('resize', resize, { passive: true });

    const onVisibility = () => {
      if (document.hidden) {
        window.cancelAnimationFrame(rafId);
      } else {
        rafId = window.requestAnimationFrame(tick);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-50 pointer-events-none"
      aria-hidden="true"
    />
  );
}

const BULB_PALETTE = [
  'ny-bulb-gold',
  'ny-bulb-red',
  'ny-bulb-warm',
  'ny-bulb-green',
  'ny-bulb-lada',
];

const HEADER_BULBS = [
  { x: 6, y: 12 },
  { x: 18, y: 16 },
  { x: 31, y: 19 },
  { x: 44, y: 17 },
  { x: 56, y: 13 },
  { x: 68, y: 17 },
  { x: 81, y: 19 },
  { x: 94, y: 15 },
];

type BaubleColor = 'red' | 'gold' | 'silver' | 'lada' | 'green' | 'striped';

export function SatinBow({
  color = 'red',
  size = 'sm',
  className = '',
}: {
  color?: 'red' | 'gold';
  size?: 'xs' | 'sm' | 'md';
  className?: string;
}) {
  return (
    <span
      className={`ny-bow ny-bow-${color} ny-bow-${size} ${className}`}
      aria-hidden="true"
    >
      <span className="ny-bow-loop ny-bow-loop-l" />
      <span className="ny-bow-loop ny-bow-loop-r" />
      <span className="ny-bow-tail ny-bow-tail-l" />
      <span className="ny-bow-tail ny-bow-tail-r" />
      <span className="ny-bow-knot" />
    </span>
  );
}

export function HollySprig({
  className = '',
  size = 'md',
}: {
  className?: string;
  size?: 'sm' | 'md';
}) {
  const scale = size === 'sm' ? 'scale-75' : '';
  return (
    <span
      className={`ny-holly inline-flex items-center justify-center pointer-events-none select-none ${scale} ${className}`}
      aria-hidden="true"
    >
      <span className="ny-holly-leaf ny-holly-leaf-l" />
      <span className="ny-holly-leaf ny-holly-leaf-r" />
      <span className="ny-holly-berry ny-holly-berry-1" />
      <span className="ny-holly-berry ny-holly-berry-2" />
      <span className="ny-holly-berry ny-holly-berry-3" />
    </span>
  );
}

export function CandyCane({
  className = '',
  flip = false,
}: {
  className?: string;
  flip?: boolean;
}) {
  return (
    <span
      className={`ny-candy-cane pointer-events-none select-none ${flip ? 'ny-candy-cane-flip' : ''} ${className}`}
      aria-hidden="true"
    />
  );
}

function GarlandLoop({
  count,
  baubleColor,
  baubleSize = 14,
  baubleDrop = 14,
  showBauble = true,
  showBow = false,
  keyPrefix,
  offsetIdx = 0,
  lush = true,
}: {
  count: number;
  baubleColor?: BaubleColor;
  baubleSize?: number;
  baubleDrop?: number;
  showBauble?: boolean;
  showBow?: boolean;
  keyPrefix: string;
  offsetIdx?: number;
  lush?: boolean;
}) {
  return (
    <div className="relative flex-1 min-w-[116px] h-[62px] flex-shrink-0">
      {/* Lush pine-needle festoon arc */}
      {lush ? (
        <div className="ny-pine-arc" aria-hidden="true" />
      ) : (
        <div
          className="w-full h-[20px] border-b-[2px] border-[#264635]/80 rounded-b-[100%]"
          aria-hidden="true"
        />
      )}
      {/* Tiny bow at left seam */}
      {showBow && (
        <span className="absolute -left-[9px] top-[2px] z-10">
          <SatinBow color={offsetIdx % 4 === 0 ? 'red' : 'gold'} size="xs" />
        </span>
      )}
      {/* Twinkling bulbs along arc */}
      {HEADER_BULBS.slice(0, count).map((b, i) => {
        const colorCls = BULB_PALETTE[(i + offsetIdx) % BULB_PALETTE.length];
        const delay = ((i * 0.45 + offsetIdx * 0.3) % 3.2).toFixed(2);
        return (
          <span
            key={`${keyPrefix}-b-${i}`}
            className={`ny-bulb ${colorCls}`}
            style={{
              left: `${b.x}%`,
              top: `${b.y}px`,
              animationDelay: `${delay}s`,
            }}
          />
        );
      })}
      {/* Tiny hanging glossy bauble */}
      {showBauble && baubleColor && (
        <span
          className="ny-bauble-wrap"
          style={{
            left: '50%',
            top: '20px',
            animationDelay: `${((offsetIdx * 0.7) % 2.4).toFixed(2)}s`,
          }}
        >
          <span
            className="block w-px bg-[#c9ad6c]/90 mx-auto"
            style={{ height: `${baubleDrop}px` }}
          />
          <span className="ny-bauble-cap" />
          <span
            className={`ny-bauble ny-bauble-${baubleColor}`}
            style={{ width: `${baubleSize}px`, height: `${baubleSize}px` }}
          />
        </span>
      )}
    </div>
  );
}

export function HeaderGarland() {
  const colors: BaubleColor[] = ['red', 'gold', 'striped', 'lada', 'green', 'silver'];
  const loops = Array.from({ length: 13 }, (_, i) => i);

  return (
    <div
      className="absolute left-0 right-0 top-full h-[64px] pointer-events-none overflow-hidden select-none z-30"
      aria-hidden="true"
    >
      <div className="flex w-full -mt-[2px]">
        {loops.map((i) => (
          <GarlandLoop
            key={i}
            keyPrefix={`hg-${i}`}
            count={i % 2 === 0 ? 4 : 3}
            offsetIdx={i}
            lush
            showBow={i > 0 && i % 2 === 0}
            showBauble={i % 2 === 0}
            baubleColor={colors[Math.floor(i / 2) % colors.length]}
            baubleSize={i % 4 === 0 ? 16 : 13}
            baubleDrop={i % 4 === 0 ? 14 : 9}
          />
        ))}
      </div>
    </div>
  );
}

export function FooterGarland() {
  const loops = Array.from({ length: 11 }, (_, i) => i);
  const colors: BaubleColor[] = ['gold', 'red', 'silver', 'striped', 'green'];

  return (
    <div
      className="relative w-full h-[58px] -mt-[1px] pointer-events-none overflow-hidden select-none"
      aria-hidden="true"
    >
      <div className="flex w-full">
        {loops.map((i) => (
          <GarlandLoop
            key={i}
            keyPrefix={`fg-${i}`}
            count={i % 2 === 0 ? 4 : 3}
            offsetIdx={i + 2}
            lush
            showBow={i > 0 && i % 2 === 1}
            showBauble={i % 2 === 0}
            baubleColor={colors[i % colors.length]}
            baubleSize={14}
            baubleDrop={11}
          />
        ))}
      </div>
    </div>
  );
}

export function SectionGarland({
  variant = 'bulbs',
  bgClass = 'bg-transparent',
}: {
  variant?: 'bulbs' | 'lush';
  bgClass?: string;
}) {
  if (variant === 'lush') {
    const loops = Array.from({ length: 10 }, (_, i) => i);
    const colors: BaubleColor[] = ['red', 'gold', 'lada', 'silver', 'green', 'striped'];
    return (
      <div
        className={`relative w-full h-[46px] ${bgClass} pointer-events-none overflow-hidden select-none -mb-[20px] z-20`}
        aria-hidden="true"
      >
        <div className="flex w-full">
          {loops.map((i) => (
            <GarlandLoop
              key={i}
              keyPrefix={`sg-${i}`}
              count={3}
              offsetIdx={i + 1}
              lush
              showBow={i > 0 && i % 3 === 0}
              showBauble={i % 3 === 1}
              baubleColor={colors[i % colors.length]}
              baubleSize={13}
              baubleDrop={9}
            />
          ))}
        </div>
      </div>
    );
  }

  const bulbs = Array.from({ length: 14 }, (_, i) => i);

  return (
    <div
      className={`relative w-full h-[26px] ${bgClass} pointer-events-none overflow-hidden select-none flex items-start justify-center -mb-[6px] z-20`}
      aria-hidden="true"
    >
      <div className="relative w-full h-[22px]">
        <div className="w-full h-[8px] border-b-[2px] border-[#244c36]/65 bg-gradient-to-b from-[#2c5e42]/20 to-transparent" />
        <div className="max-w-7xl mx-auto px-4 md:px-6 relative">
          {bulbs.map((i) => {
            const left = 1.5 + (i / (bulbs.length - 1)) * 97;
            const colorCls = BULB_PALETTE[i % BULB_PALETTE.length];
            const delay = ((i * 0.35) % 2.8).toFixed(2);
            return (
              <span
                key={i}
                className={`ny-bulb ny-bulb-sm ${colorCls}`}
                style={{ left: `${left}%`, top: '-2px', animationDelay: `${delay}s` }}
              />
            );
          })}
          {/* Tiny center-flank bows */}
          <span className="hidden md:block absolute left-[18%] -top-[6px]">
            <SatinBow color="red" size="xs" />
          </span>
          <span className="hidden md:block absolute left-[50%] -translate-x-1/2 -top-[6px]">
            <SatinBow color="gold" size="xs" />
          </span>
          <span className="hidden md:block absolute right-[18%] -top-[6px]">
            <SatinBow color="red" size="xs" />
          </span>
        </div>
      </div>
    </div>
  );
}

export function HeroOrnaments() {
  const ornaments: {
    right: string;
    drop: number;
    size: number;
    color: BaubleColor;
    delay: string;
  }[] = [
    { right: '2.5%', drop: 60, size: 34, color: 'red', delay: '0s' },
    { right: '7.5%', drop: 88, size: 26, color: 'striped', delay: '0.8s' },
    { right: '12%', drop: 48, size: 24, color: 'gold', delay: '1.5s' },
    { right: '16.2%', drop: 74, size: 28, color: 'lada', delay: '0.4s' },
    { right: '20.5%', drop: 52, size: 20, color: 'green', delay: '1.1s' },
  ];

  return (
    <div
      className="hidden sm:block absolute top-0 right-0 w-full h-[168px] pointer-events-none select-none overflow-hidden z-10"
      aria-hidden="true"
    >
      {ornaments.map((o, idx) => (
        <span
          key={idx}
          className="ny-bauble-wrap"
          style={{
            right: o.right,
            left: 'auto',
            top: '-2px',
            animationDelay: o.delay,
          }}
        >
          <span
            className="block w-px bg-gradient-to-b from-[#d9be7a]/95 to-[#f7e7b3]/75 mx-auto"
            style={{ height: `${o.drop}px` }}
          />
          <span className="ny-bauble-cap ny-bauble-cap-lg" />
          <span
            className={`ny-bauble ny-bauble-${o.color}`}
            style={{ width: `${o.size}px`, height: `${o.size}px` }}
          />
        </span>
      ))}
    </div>
  );
}

export function SnowDrift({
  className = '',
  variant = 'card',
}: {
  className?: string;
  variant?: 'card' | 'thin' | 'hero-bottom';
}) {
  return (
    <div
      className={`ny-snow-drift ny-snow-drift-${variant} pointer-events-none select-none ${className}`}
      aria-hidden="true"
    />
  );
}

type GiftTheme = 'red-gold' | 'lada-cream' | 'pine-gold' | 'navy-silver' | 'cream-red';

export function GiftBox({
  theme = 'red-gold',
  size = 42,
  snowTop = true,
  className = '',
  tilt = 0,
}: {
  theme?: GiftTheme;
  size?: number;
  snowTop?: boolean;
  className?: string;
  tilt?: number;
}) {
  const height = Math.round(size * 0.88);
  return (
    <div
      className={`ny-gift ny-gift-${theme} relative flex-shrink-0 pointer-events-none select-none ${className}`}
      style={{
        width: `${size}px`,
        height: `${height}px`,
        transform: tilt ? `rotate(${tilt}deg)` : undefined,
      }}
      aria-hidden="true"
    >
      {/* Top bow */}
      <span className="ny-gift-bow" />
      {/* Lid */}
      <span className="ny-gift-lid">
        <span className="ny-gift-ribbon-h-lid" />
        <span className="ny-gift-ribbon-v" />
        {snowTop && <span className="ny-gift-snow" />}
      </span>
      {/* Base */}
      <span className="ny-gift-body">
        <span className="ny-gift-ribbon-v" />
        <span className="ny-gift-ribbon-h" />
      </span>
    </div>
  );
}

export function GiftCluster({
  className = '',
  preset = 'trio',
  withCandyCane = false,
}: {
  className?: string;
  preset?: 'pair' | 'trio' | 'mini' | 'grand';
  withCandyCane?: boolean;
}) {
  const posClass = className.includes('absolute') ? '' : 'relative';

  if (preset === 'mini') {
    return (
      <div
        className={`${posClass} inline-flex items-end pointer-events-none select-none ${className}`}
        aria-hidden="true"
      >
        <GiftBox theme="red-gold" size={30} tilt={-3} />
        <GiftBox theme="lada-cream" size={24} className="-ml-2.5 z-10" tilt={2} />
      </div>
    );
  }

  if (preset === 'pair') {
    return (
      <div
        className={`${posClass} inline-flex items-end pointer-events-none select-none ${className}`}
        aria-hidden="true"
      >
        {withCandyCane && <CandyCane className="-mr-2 mb-1 z-0" />}
        <GiftBox theme="pine-gold" size={40} tilt={-2} />
        <GiftBox theme="red-gold" size={32} className="-ml-3 z-10" tilt={3} />
      </div>
    );
  }

  if (preset === 'grand') {
    return (
      <div
        className={`${posClass} inline-flex items-end pointer-events-none select-none ${className}`}
        aria-hidden="true"
      >
        {withCandyCane && <CandyCane className="-mr-2.5 mb-1.5 z-0" />}
        <GiftBox theme="navy-silver" size={42} tilt={-3} />
        <GiftBox theme="red-gold" size={50} className="-ml-3.5 z-10" />
        <GiftBox theme="lada-cream" size={34} className="-ml-3 z-20" tilt={4} />
        <GiftBox theme="pine-gold" size={28} className="-ml-2 z-10" tilt={-2} />
      </div>
    );
  }

  // trio
  return (
    <div
      className={`${posClass} inline-flex items-end pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      {withCandyCane && <CandyCane className="-mr-2 mb-1 z-0" />}
      <GiftBox theme="pine-gold" size={36} tilt={-3} />
      <GiftBox theme="red-gold" size={44} className="-ml-3 z-10" />
      <GiftBox theme="cream-red" size={30} className="-ml-2.5 z-20" tilt={3} />
    </div>
  );
}

export function ChristmasTreeMini({
  size = 'md',
  withGifts = true,
  className = '',
}: {
  size?: 'sm' | 'md' | 'lg';
  withGifts?: boolean;
  className?: string;
}) {
  const scaleClass =
    size === 'sm' ? 'scale-[0.78] origin-bottom' : size === 'lg' ? 'scale-[1.12] origin-bottom' : '';

  return (
    <div
      className={`relative inline-flex flex-col items-center pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      <div className={`relative flex flex-col items-center ${scaleClass}`}>
        {/* Glowing star topper */}
        <Star
          size={18}
          strokeWidth={1.6}
          className="text-[#f4b942] fill-[#ffd978] drop-shadow-[0_0_6px_rgba(255,210,96,0.9)] -mb-1.5 z-30 ny-star-twinkle"
        />
        {/* Layered evergreen tiers with snow highlights */}
        <div className="ny-tree-tier ny-tree-tier-1 z-20">
          <span className="ny-bulb ny-bulb-sm ny-bulb-red" style={{ left: '46%', top: '16px', animationDelay: '0.2s' }} />
        </div>
        <div className="ny-tree-tier ny-tree-tier-2 z-10">
          <span className="ny-bulb ny-bulb-sm ny-bulb-gold" style={{ left: '28%', top: '20px', animationDelay: '0.8s' }} />
          <span className="ny-bulb ny-bulb-sm ny-bulb-lada" style={{ left: '68%', top: '22px', animationDelay: '1.3s' }} />
        </div>
        <div className="ny-tree-tier ny-tree-tier-3">
          <span className="ny-bulb ny-bulb-sm ny-bulb-warm" style={{ left: '24%', top: '24px', animationDelay: '0.5s' }} />
          <span className="ny-bulb ny-bulb-sm ny-bulb-red" style={{ left: '52%', top: '27px', animationDelay: '1.6s' }} />
          <span className="ny-bulb ny-bulb-sm ny-bulb-gold" style={{ left: '78%', top: '23px', animationDelay: '0.1s' }} />
        </div>
        {/* Trunk */}
        <div className="w-[14px] h-[14px] bg-gradient-to-b from-[#5d3b26] to-[#3f2617] rounded-b-[2px] -mt-[2px]" />
      </div>

      {/* Tiny gifts at base */}
      {withGifts && (
        <div className="flex items-end -mt-3.5 z-30">
          <GiftBox theme="red-gold" size={24} tilt={-3} />
          <GiftBox theme="lada-cream" size={28} className="-ml-2 z-10" />
          <GiftBox theme="navy-silver" size={20} className="-ml-1.5 z-20" tilt={4} />
        </div>
      )}
    </div>
  );
}

export function PineCornerSwag({
  position = 'top-left',
  baubleColor = 'red',
  className = '',
}: {
  position?: 'top-left' | 'top-right';
  baubleColor?: BaubleColor;
  className?: string;
}) {
  const isRight = position === 'top-right';

  return (
    <div
      className={`ny-corner-swag ${isRight ? 'ny-corner-swag-right' : 'ny-corner-swag-left'} pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      <div className="ny-pine-cluster" />
      <HollySprig
        size="md"
        className={`absolute top-2 ${isRight ? 'right-2.5' : 'left-2.5'} z-20`}
      />
      {/* Hanging bauble */}
      <span
        className="ny-bauble-wrap"
        style={{
          [isRight ? 'right' : 'left']: '30px',
          top: '16px',
          animationDelay: isRight ? '0.9s' : '0.2s',
        }}
      >
        <span className="block w-px h-[22px] bg-[#c9ad6c]/90 mx-auto" />
        <span className="ny-bauble-cap" />
        <span
          className={`ny-bauble ny-bauble-${baubleColor}`}
          style={{ width: '18px', height: '18px' }}
        />
      </span>
      {/* Tiny bow & warm fairy lights */}
      <span
        className="ny-bulb ny-bulb-sm ny-bulb-gold"
        style={{ [isRight ? 'right' : 'left']: '54px', top: '8px', animationDelay: '0.4s' }}
      />
      <span
        className="ny-bulb ny-bulb-sm ny-bulb-warm"
        style={{ [isRight ? 'right' : 'left']: '12px', top: '34px', animationDelay: '1.1s' }}
      />
    </div>
  );
}

export function HangingBaubles({
  className = '',
  count = 3,
  align = 'right',
}: {
  className?: string;
  count?: 2 | 3 | 4;
  align?: 'left' | 'right';
}) {
  const allSpecs: { offset: number; drop: number; size: number; color: BaubleColor; delay: string }[] = [
    { offset: 14, drop: 26, size: 18, color: 'red', delay: '0s' },
    { offset: 40, drop: 40, size: 15, color: 'gold', delay: '0.7s' },
    { offset: 64, drop: 18, size: 14, color: 'striped', delay: '1.3s' },
    { offset: 88, drop: 32, size: 16, color: 'lada', delay: '0.4s' },
  ];
  const specs = allSpecs.slice(0, count);

  return (
    <div
      className={`pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      {specs.map((s, idx) => (
        <span
          key={idx}
          className="ny-bauble-wrap"
          style={{
            [align]: `${s.offset}px`,
            top: '0px',
            animationDelay: s.delay,
          }}
        >
          <span
            className="block w-px bg-[#c9ad6c]/90 mx-auto"
            style={{ height: `${s.drop}px` }}
          />
          <span className="ny-bauble-cap" />
          <span
            className={`ny-bauble ny-bauble-${s.color}`}
            style={{ width: `${s.size}px`, height: `${s.size}px` }}
          />
        </span>
      ))}
    </div>
  );
}
