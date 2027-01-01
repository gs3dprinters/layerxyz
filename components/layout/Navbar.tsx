'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ShoppingBag, Menu, ChevronDown, ArrowRight } from 'lucide-react';
import { Logo } from './Logo';
import { useCart } from '@/lib/cart-context';
import { MobileMenu } from './MobileMenu';
import { SearchOverlay } from './SearchOverlay';
import { CATEGORIES } from '@/data/categories';

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isCategoriesMenuOpen, setIsCategoriesMenuOpen] = useState(false);
  const closeTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const { totalItems, setIsCartOpen } = useCart();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsCategoriesMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    };
  }, []);

  const handleMouseEnterShop = () => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
    setIsCategoriesMenuOpen(true);
  };

  const handleMouseLeaveShop = () => {
    closeTimeoutRef.current = setTimeout(() => {
      setIsCategoriesMenuOpen(false);
    }, 150);
  };

  return (
    <>
      <AnimatePresence>
        {isCategoriesMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setIsCategoriesMenuOpen(false)}
            className="hidden lg:block fixed inset-0 z-30 bg-[#242321]/15 backdrop-blur-[2px]"
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
          isCategoriesMenuOpen
            ? 'bg-[#F5F0E8] py-3 border-b border-[#E8DCCB]'
            : isScrolled
            ? 'bg-[#F5F0E8]/95 backdrop-blur-xl py-3 border-b border-[#E8DCCB]'
            : 'bg-transparent py-4 sm:py-5'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-3 flex-shrink-0">
            <Logo />
          </div>

          {/* Clean Responsive Desktop Nav: Home, Shop, Manufacturing, Instant Price, Free Tools, Portfolio, About Us, Contact */}
          <nav className="hidden lg:flex items-center space-x-4 xl:space-x-6" aria-label="Primary Navigation">
            <Link
              href="/"
              className="hidden xl:block whitespace-nowrap text-xs xl:text-sm font-medium tracking-wider text-[#242321] hover:text-[#49392E] transition-colors relative group py-2"
            >
              Home
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-[#242321] transition-all group-hover:w-full duration-300" />
            </Link>

            {/* Shop + Accessible Categories Mega Menu */}
            <div
              className="relative"
              onMouseEnter={handleMouseEnterShop}
              onMouseLeave={handleMouseLeaveShop}
            >
              <div className="flex items-center gap-1">
                <Link
                  href="/shop"
                  onClick={() => setIsCategoriesMenuOpen(false)}
                  className="whitespace-nowrap text-xs xl:text-sm font-medium tracking-wider text-[#242321] hover:text-[#49392E] transition-colors relative group py-2"
                >
                  Shop
                  <span
                    className={`absolute bottom-0 left-0 h-0.5 bg-[#242321] transition-all duration-300 ${
                      isCategoriesMenuOpen ? 'w-full' : 'w-0 group-hover:w-full'
                    }`}
                  />
                </Link>
                <button
                  type="button"
                  onClick={() => setIsCategoriesMenuOpen((prev) => !prev)}
                  aria-expanded={isCategoriesMenuOpen}
                  aria-label="Toggle product categories menu"
                  className="p-1 text-[#242321] hover:text-[#49392E]"
                >
                  <ChevronDown
                    size={13}
                    className={`transition-transform duration-200 ${
                      isCategoriesMenuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
              </div>
            </div>

            <Link
              href="/manufacturing"
              className="whitespace-nowrap text-xs xl:text-sm font-medium tracking-wider text-[#242321] hover:text-[#49392E] transition-colors relative group py-2"
            >
              Manufacturing
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-[#242321] transition-all group-hover:w-full duration-300" />
            </Link>

            <Link
              href="/instant-quote"
              className="whitespace-nowrap text-xs xl:text-sm font-medium tracking-wider text-[#242321] hover:text-[#49392E] transition-colors relative group py-2"
            >
              Instant Price
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-[#242321] transition-all group-hover:w-full duration-300" />
            </Link>

            <Link
              href="/tools"
              className="whitespace-nowrap text-xs xl:text-sm font-medium tracking-wider text-[#242321] hover:text-[#49392E] transition-colors relative group py-2"
            >
              Free Tools
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-[#242321] transition-all group-hover:w-full duration-300" />
            </Link>

            <Link
              href="/portfolio"
              className="whitespace-nowrap text-xs xl:text-sm font-medium tracking-wider text-[#242321] hover:text-[#49392E] transition-colors relative group py-2"
            >
              Portfolio
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-[#242321] transition-all group-hover:w-full duration-300" />
            </Link>

            <Link
              href="/about"
              className="whitespace-nowrap text-xs xl:text-sm font-medium tracking-wider text-[#242321] hover:text-[#49392E] transition-colors relative group py-2"
            >
              About Us
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-[#242321] transition-all group-hover:w-full duration-300" />
            </Link>

            <Link
              href="/contact"
              className="whitespace-nowrap text-xs xl:text-sm font-medium tracking-wider text-[#242321] hover:text-[#49392E] transition-colors relative group py-2"
            >
              Contact
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-[#242321] transition-all group-hover:w-full duration-300" />
            </Link>
          </nav>

          {/* Right Actions (one set for all screen sizes) */}
          <div className="flex items-center gap-3 lg:gap-5">
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              aria-label="Search"
              className="text-[#242321] hover:opacity-70 transition-opacity p-1.5"
            >
              <Search size={20} />
            </button>
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label="Open Cart"
              className="text-[#242321] hover:opacity-70 transition-opacity relative p-1.5"
            >
              <ShoppingBag size={20} />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#242321] text-[#F5F0E8] text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {totalItems}
                </span>
              )}
            </button>

            {/* Single Get a Quote button: first on mobile, last on desktop */}
            <Link
              href="/manufacturing#enquiry-form"
              className="order-first lg:order-none whitespace-nowrap inline-flex items-center gap-1.5 px-3.5 py-1.5 lg:px-5 lg:py-2.5 rounded-full bg-[#242321] text-[#F5F0E8] text-[11px] lg:text-xs font-mono uppercase tracking-wider hover:bg-[#49392E] transition-colors lg:shadow-xs font-semibold"
            >
              <span>GET A QUOTE</span>
              <ArrowRight size={13} className="hidden lg:inline" />
            </Link>

            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Open Menu"
              className="lg:hidden text-[#242321] p-1.5"
            >
              <Menu size={22} />
            </button>
          </div>
        </div>

        {/* Desktop Categories Mega Menu Dropdown */}
        <AnimatePresence>
          {isCategoriesMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] as const }}
              className="hidden lg:block absolute top-full left-0 right-0 bg-[#F5F0E8] border-b border-[#E8DCCB] shadow-[0_24px_48px_rgba(36,35,33,0.12)] pt-7 pb-8 px-6 lg:px-8 z-40"
              onMouseEnter={handleMouseEnterShop}
              onMouseLeave={handleMouseLeaveShop}
            >
              <div className="max-w-7xl mx-auto">
                <div className="grid grid-cols-4 gap-6 pb-6 border-b border-[#E8DCCB]">
                  {CATEGORIES.map((category) => (
                    <div key={category.slug} className="space-y-2">
                      <Link
                        href={`/categories/${category.slug}`}
                        onClick={() => setIsCategoriesMenuOpen(false)}
                        className="text-xs font-mono font-semibold uppercase tracking-wider text-[#242321] hover:text-[#A58B70] transition-colors block"
                      >
                        {category.name}
                      </Link>
                      <ul className="space-y-1">
                        {category.subcategories.slice(0, 4).map((sub) => (
                          <li key={sub.slug}>
                            <Link
                              href={`/categories/${category.slug}?subcategory=${sub.slug}`}
                              onClick={() => setIsCategoriesMenuOpen(false)}
                              className="text-xs text-[#6F6B63] hover:text-[#242321] transition-colors block py-0.5"
                            >
                              {sub.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>

                <div className="pt-4 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-6">
                    <Link
                      href="/shop"
                      onClick={() => setIsCategoriesMenuOpen(false)}
                      className="font-mono uppercase tracking-wider text-[#242321] font-semibold hover:text-[#A58B70] flex items-center gap-1.5"
                    >
                      <span>BROWSE FULL SHOP CATALOGUE</span>
                      <ArrowRight size={13} />
                    </Link>
                    <Link
                      href="/categories"
                      onClick={() => setIsCategoriesMenuOpen(false)}
                      className="font-mono uppercase tracking-wider text-[#6F6B63] hover:text-[#242321]"
                    >
                      VIEW ALL CATEGORIES
                    </Link>
                  </div>
                  <Link
                    href="/custom-statues"
                    onClick={() => setIsCategoriesMenuOpen(false)}
                    className="text-[#49392E] hover:text-[#242321] font-medium"
                  >
                    Turn family photographs into bespoke statues →
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <MobileMenu isOpen={isMobileMenuOpen} onClose={() => setIsMobileMenuOpen(false)} />
      <SearchOverlay isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    </>
  );
}
