import React, { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';

type NavSection = 'explore' | 'how-it-works' | 'why-choose-us';

interface NavbarProps {
  onNavigateToLogin: () => void;
  onNavigateToSignup: () => void;
  onNavigateToHome?: () => void;
  onNavigateToSection?: (section: NavSection) => void;
  variant?: 'hero' | 'solid' | 'dark';
}

const NAV_LINKS: { section: NavSection; label: string }[] = [
  { section: 'explore', label: 'Explore Events' },
  { section: 'how-it-works', label: 'How it Works' },
  { section: 'why-choose-us', label: 'Why Choose Us' },
];

export default function Navbar({
  onNavigateToLogin,
  onNavigateToSignup,
  onNavigateToHome,
  onNavigateToSection,
  variant = 'hero',
}: NavbarProps) {
  const isDev = typeof import.meta !== 'undefined' && !!(import.meta as any).env && (import.meta as any).env.DEV;
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const isLightNav = variant === 'solid';
  const isForceDarkNav = variant === 'dark';
  const showDarkBar = isForceDarkNav || (variant === 'hero' && isScrolled);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleHome = () => {
    onNavigateToHome?.();
    setIsMobileMenuOpen(false);
  };

  const handleSection = (section: NavSection) => {
    onNavigateToSection?.(section);
    setIsMobileMenuOpen(false);
  };

  const navLinkClass = isLightNav
    ? 'text-[#1A2B27]/80 hover:text-[#FF7A00] text-sm font-medium transition-colors duration-200'
    : 'text-white/90 hover:text-[#FF7A00] text-sm font-medium transition-colors duration-200';

  const loginBtnClass = isLightNav
    ? 'text-[#1A2B27] hover:text-[#FF7A00] text-sm font-semibold transition-colors duration-200 px-4 py-2'
    : 'text-white hover:text-[#FF7A00] text-sm font-semibold transition-colors duration-200 px-4 py-2';

  const logoTextClass = isLightNav ? 'text-[#1A2B27]' : 'text-white';
  const menuIconClass = isLightNav ? 'text-[#1A2B27]' : 'text-white';

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isLightNav
          ? 'bg-white/95 backdrop-blur-md border-b border-slate-200 py-4 shadow-sm'
          : showDarkBar
            ? 'bg-[#1A2B27] backdrop-blur-md border-b border-white/10 py-4 shadow-lg'
            : 'bg-transparent py-6'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        <button
          type="button"
          onClick={handleHome}
          className="flex items-center space-x-2 group focus:outline-none"
        >
          <span className={`text-2xl font-black tracking-tight ${logoTextClass}`}>
            plannit<span className="text-[#FF7A00]">Kenya</span>
          </span>
        </button>

        <div className="hidden md:flex items-center space-x-8">
          {NAV_LINKS.map(({ section, label }) => (
            <button
              key={section}
              type="button"
              onClick={() => handleSection(section)}
              className={navLinkClass}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="hidden md:flex items-center space-x-4">
          {isDev && (
            <button
              onClick={() => { window.location.href = '/scan'; }}
              className={navLinkClass}
            >
              Scanner
            </button>
          )}
          <button onClick={onNavigateToLogin} className={loginBtnClass}>
            Log In
          </button>
          <button
            onClick={onNavigateToSignup}
            className="bg-[#FF7A00] hover:bg-[#E06B00] text-white text-sm font-semibold px-5 py-2.5 rounded-lg transition-all duration-200 transform hover:-translate-y-0.5 shadow-md shadow-[#FF7A00]/20"
          >
            Register
          </button>
        </div>

        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className={`md:hidden focus:outline-none p-1 ${menuIconClass}`}
        >
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {isMobileMenuOpen && (
        <div
          className={`md:hidden absolute top-full left-0 right-0 border-b px-6 py-6 space-y-4 flex flex-col shadow-xl animate-fadeIn ${
            isLightNav ? 'bg-white border-slate-200' : 'bg-[#1A2B27] border-white/10'
          }`}
        >
          <button
            type="button"
            onClick={handleHome}
            className={`${navLinkClass} text-left text-lg`}
          >
            Home
          </button>
          {NAV_LINKS.map(({ section, label }) => (
            <button
              key={section}
              type="button"
              onClick={() => handleSection(section)}
              className={`${navLinkClass} text-left text-lg`}
            >
              {label}
            </button>
          ))}
          <div className={`h-[1px] ${isLightNav ? 'bg-slate-200' : 'bg-white/10'} my-2`} />
          <button
            onClick={() => { setIsMobileMenuOpen(false); onNavigateToLogin(); }}
            className={`${loginBtnClass} text-left text-lg py-2`}
          >
            Log In
          </button>
          <button
            onClick={() => { setIsMobileMenuOpen(false); onNavigateToSignup(); }}
            className="bg-[#FF7A00] text-white text-center text-lg font-semibold py-3 rounded-lg w-full"
          >
            Register
          </button>
        </div>
      )}
    </nav>
  );
}
