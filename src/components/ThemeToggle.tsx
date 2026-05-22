import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { playClickSound } from '../utils/uiEffects';

interface ThemeToggleProps {
  variant?: 'icon' | 'full';
  className?: string;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ variant = 'icon', className = '' }) => {
  const { theme, toggleTheme, isDark } = useTheme();

  const handleClick = () => {
    playClickSound();
    toggleTheme();
  };

  if (variant === 'full') {
    return (
      <button
        onClick={handleClick}
        className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold transition active:scale-95 ${
          isDark
            ? 'bg-slate-700 text-amber-300 hover:bg-slate-600'
            : 'bg-amber-100 text-slate-800 hover:bg-amber-200'
        } ${className}`}
      >
        {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        <span>{theme === 'dark' ? 'الوضع الفاتح' : 'الوضع الداكن'}</span>
      </button>
    );
  }

  // Icon-only variant (compact)
  return (
    <button
      onClick={handleClick}
      className={`w-9 h-9 rounded-full flex items-center justify-center transition active:scale-90 ${
        isDark
          ? 'bg-slate-700 text-amber-300 hover:bg-slate-600'
          : 'bg-amber-100 text-slate-700 hover:bg-amber-200'
      } ${className}`}
      aria-label="تبديل المظهر"
      title={theme === 'dark' ? 'الوضع الفاتح' : 'الوضع الداكن'}
    >
      {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
    </button>
  );
};

/**
 * Switch-style toggle (used in settings/drawer)
 */
export const ThemeSwitch: React.FC = () => {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      onClick={() => {
        playClickSound();
        toggleTheme();
      }}
      className={`relative w-14 h-7 rounded-full transition-colors duration-300 ${
        isDark ? 'bg-slate-700' : 'bg-amber-300'
      }`}
      aria-label="تبديل المظهر"
    >
      <span
        className={`absolute top-0.5 w-6 h-6 rounded-full bg-white shadow-md flex items-center justify-center transition-transform duration-300 ${
          isDark ? 'translate-x-0.5' : 'translate-x-7'
        }`}
      >
        {isDark ? (
          <Moon className="w-3.5 h-3.5 text-slate-700" />
        ) : (
          <Sun className="w-3.5 h-3.5 text-amber-500" />
        )}
      </span>
    </button>
  );
};
