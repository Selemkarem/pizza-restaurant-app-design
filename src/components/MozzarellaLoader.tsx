import React from 'react';

interface MozzarellaLoaderProps {
  size?: 'sm' | 'md' | 'lg';
  text?: string;
}

/**
 * Animated mozzarella cheese stretching loader
 * Used for loading states, success confirmations
 */
export const MozzarellaLoader: React.FC<MozzarellaLoaderProps> = ({
  size = 'md',
  text,
}) => {
  const sizeMap = {
    sm: { container: 'w-16 h-16', emoji: 'text-3xl' },
    md: { container: 'w-24 h-24', emoji: 'text-5xl' },
    lg: { container: 'w-32 h-32', emoji: 'text-7xl' },
  };

  const cfg = sizeMap[size];

  return (
    <div className="flex flex-col items-center justify-center gap-3">
      <div className={`relative ${cfg.container} flex items-center justify-center`}>
        {/* Pizza base */}
        <div className={`${cfg.emoji} animate-pulse`}>🍕</div>

        {/* Cheese strands stretching effect */}
        <div className="absolute inset-0 flex items-end justify-center pointer-events-none">
          <div className="flex gap-0.5">
            {[0, 1, 2, 3, 4].map((i) => (
              <span
                key={i}
                className="block w-1 bg-gradient-to-b from-yellow-300 to-yellow-200 rounded-full origin-top animate-cheeseStretch"
                style={{
                  height: '20px',
                  animationDelay: `${i * 0.1}s`,
                  animationDuration: '1.2s',
                }}
              ></span>
            ))}
          </div>
        </div>

        {/* Floating dots (steam) */}
        <div className="absolute -top-2 left-1/2 -translate-x-1/2 flex gap-1">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="block w-1.5 h-1.5 bg-white/60 rounded-full"
              style={{
                animation: `floatUp 1.5s ${i * 0.3}s ease-out infinite`,
              }}
            ></span>
          ))}
        </div>
      </div>

      {text && (
        <p className="text-sm font-bold text-slate-600 animate-pulse">{text}</p>
      )}
    </div>
  );
};

/**
 * Cheese melting drop overlay animation (one-time)
 * Shows when something is added to cart
 */
export const CheeseDropEffect: React.FC<{ onComplete?: () => void }> = ({ onComplete }) => {
  React.useEffect(() => {
    const timer = setTimeout(() => {
      onComplete?.();
    }, 800);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-50">
      <div className="relative">
        <span className="text-7xl block animate-cheeseDrop">🧀</span>
        {/* Cheese drips */}
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 flex gap-1">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="block w-1.5 bg-yellow-300 rounded-full"
              style={{
                height: '10px',
                animation: `floatUp 0.8s ${i * 0.1}s ease-out forwards`,
              }}
            ></span>
          ))}
        </div>
      </div>
    </div>
  );
};

/**
 * Confetti celebration for successful orders
 */
export const ConfettiEffect: React.FC<{ count?: number }> = ({ count = 25 }) => {
  const colors = ['#ef4444', '#fbbf24', '#10b981', '#3b82f6', '#a855f7', '#f97316'];
  const items = Array.from({ length: count }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    delay: Math.random() * 0.5,
    color: colors[i % colors.length],
    rotation: Math.random() * 360,
  }));

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-50">
      {items.map((item) => (
        <div
          key={item.id}
          className="absolute w-2 h-3 animate-confettiDrop"
          style={{
            left: `${item.left}%`,
            top: '-20px',
            background: item.color,
            animationDelay: `${item.delay}s`,
            transform: `rotate(${item.rotation}deg)`,
          }}
        ></div>
      ))}
    </div>
  );
};

/**
 * Floating "+points" indicator that drifts upward
 */
export const FloatingPoints: React.FC<{ points: number; x: number; y: number }> = ({
  points,
  x,
  y,
}) => {
  return (
    <div
      className="fixed pointer-events-none z-[400] animate-floatUp"
      style={{ left: x, top: y }}
    >
      <div
        className="text-white px-3 py-1.5 rounded-full font-black text-sm shadow-2xl flex items-center gap-1"
        style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)' }}
      >
        ⭐ +{points}
      </div>
    </div>
  );
};
