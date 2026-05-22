import React from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  rounded?: boolean;
  showRing?: boolean;
  className?: string;
}

const sizeMap = {
  sm: 'w-8 h-8',
  md: 'w-14 h-14',
  lg: 'w-20 h-20',
  xl: 'w-28 h-28',
};

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'md',
  rounded = true,
  showRing = false,
  className = '',
}) => {
  return (
    <img
      src="/logo-elwesam.png"
      alt="مطعم الوسام"
      className={`${sizeMap[size]} object-cover ${rounded ? 'rounded-2xl' : ''} ${
        showRing ? 'ring-2 ring-amber-300 ring-offset-2 ring-offset-[#7A1F2B]' : ''
      } shadow-lg ${className}`}
    />
  );
};
