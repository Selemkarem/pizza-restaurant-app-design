import React, { useEffect, useState } from 'react';

interface FlyingItem {
  id: string;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  image: string;
  emoji?: string;
}

// Global handler for fly-to-cart animations (registered by Provider)
let globalHandler: ((fromEl: HTMLElement, image: string) => void) | null = null;

export function triggerCartFly(fromElement: HTMLElement, image: string) {
  if (globalHandler) globalHandler(fromElement, image);
}

export const CartFlyAnimationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [flyingItems, setFlyingItems] = useState<FlyingItem[]>([]);

  useEffect(() => {
    globalHandler = (fromElement: HTMLElement, image: string) => {
      // Find cart icon
      const cartIcons = document.querySelectorAll('[data-cart-icon="true"]');
      const cartIcon = cartIcons[0] as HTMLElement | undefined;
      if (!cartIcon) return;

      const fromRect = fromElement.getBoundingClientRect();
      const cartRect = cartIcon.getBoundingClientRect();

      const newItem: FlyingItem = {
        id: `fly-${Date.now()}-${Math.random()}`,
        startX: fromRect.left + fromRect.width / 2,
        startY: fromRect.top + fromRect.height / 2,
        endX: cartRect.left + cartRect.width / 2,
        endY: cartRect.top + cartRect.height / 2,
        image,
      };

      setFlyingItems((prev) => [...prev, newItem]);

      // Trigger cart bounce
      cartIcon.classList.add('animate-cartBounce');
      setTimeout(() => cartIcon.classList.remove('animate-cartBounce'), 600);

      // Cleanup after animation
      setTimeout(() => {
        setFlyingItems((prev) => prev.filter((i) => i.id !== newItem.id));
      }, 900);
    };

    return () => {
      globalHandler = null;
    };
  }, []);

  return (
    <>
      {children}
      {/* Fixed overlay for flying items */}
      <div className="fixed inset-0 pointer-events-none z-[300]">
        {flyingItems.map((item) => {
          const dx = item.endX - item.startX;
          const dy = item.endY - item.startY;
          return (
            <div
              key={item.id}
              className="absolute w-14 h-14 rounded-full overflow-hidden shadow-2xl ring-4 ring-white animate-flyToCart"
              style={
                {
                  left: item.startX - 28,
                  top: item.startY - 28,
                  '--fly-x': `${dx}px`,
                  '--fly-y': `${dy}px`,
                } as React.CSSProperties
              }
            >
              <img src={item.image} alt="" className="w-full h-full object-cover" />
              {/* Cheese drip overlay */}
              <div className="absolute inset-0 bg-yellow-300/30 mix-blend-overlay"></div>
            </div>
          );
        })}
      </div>
    </>
  );
};
