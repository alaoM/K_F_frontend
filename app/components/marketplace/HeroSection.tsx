'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';

const SLIDES = [
  {
    image: '/slides/slider1-web.jpg',
    badge: 'New Season Arrivals',
    title: 'Elevate Your Everyday Style',
    desc: 'Curated fashion pieces & designer bags from verified brands across Nigeria.',
    cta: 'Shop Collection',
    href: '/collections',
  },
  {
    image: '/slides/slider2-web.jpg',
    badge: 'Menswear & Urban Edit',
    title: 'Modern Tailored Essentials',
    desc: 'Sharp silhouettes, breathable fabrics, and standout wardrobe staples.',
    cta: 'Explore Trends',
    href: '/collections',
  },
];

const HeroSection = () => {
  const [current, setCurrent] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const nextSlide = useCallback(() => {
    setCurrent((prev) => (prev + 1) % SLIDES.length);
  }, []);

  const prevSlide = useCallback(() => {
    setCurrent((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
  }, []);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(nextSlide, 5500);
    return () => clearInterval(timer);
  }, [isPaused, nextSlide]);

  return (
    <section
      className="relative w-full h-[300px] sm:h-[360px] md:h-[420px] lg:h-[460px] xl:h-[500px] 2xl:h-[540px] overflow-hidden bg-[#df740c] group"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {SLIDES.map((slide, index) => {
        const isActive = index === current;
        return (
          <div
            key={slide.image}
            className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
              isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
            }`}
          >
            <Image
              src={slide.image}
              alt={slide.title}
              fill
              sizes="100vw"
              className="object-cover object-[76%_18%] sm:object-[center_18%]"
              priority={index === 0}
            />

            {/* Soft mobile contrast scrim; keeps the warm amber/orange gradient vibrant on desktop */}
            <div className="absolute inset-0 bg-gradient-to-r from-[#042972]/80 via-[#042972]/35 to-transparent sm:from-black/15 sm:via-transparent sm:to-transparent" />

            {/* Copy cleanly placed in the open orange/gold safe zone (clears left watermark & right model) */}
            <div className="absolute inset-0 flex items-center pl-6 pr-12 sm:pl-[14%] sm:pr-[46%] md:pl-[15%] md:pr-[47%]">
              <div
                className={`max-w-lg space-y-2.5 sm:space-y-3.5 transform transition-all duration-700 ${
                  isActive ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
                }`}
              >
                <span className="inline-block bg-[#042972] text-[#f6c947] font-black text-[9px] sm:text-[11px] tracking-[0.22em] uppercase px-3.5 py-1 rounded-full shadow-xs">
                  {slide.badge}
                </span>

                <h1 className="text-2xl sm:text-3xl md:text-4xl xl:text-5xl font-black text-white leading-[1.06] tracking-tight uppercase drop-shadow-[0_2px_12px_rgba(0,0,0,0.28)]">
                  {slide.title}
                </h1>

                <p className="text-white/95 text-xs sm:text-sm md:text-[15px] font-medium leading-relaxed drop-shadow-[0_1px_6px_rgba(0,0,0,0.25)] max-w-sm md:max-w-md">
                  {slide.desc}
                </p>

                <div className="pt-1">
                  <Link
                    href={slide.href}
                    className="inline-flex items-center gap-2 bg-[#042972] text-[#f6c947] hover:bg-white hover:text-[#042972] font-black text-[11px] sm:text-xs uppercase tracking-widest px-5 sm:px-7 py-2.5 sm:py-3 rounded-full shadow-lg transition-all"
                  >
                    <span>{slide.cta}</span>
                    <ArrowRight size={15} />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        );
      })}

      {/* PREV / NEXT ARROWS */}
      <button
        type="button"
        onClick={prevSlide}
        aria-label="Previous slide"
        className="absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-[#042972]/65 hover:bg-[#042972] text-white hover:text-[#f6c947] backdrop-blur-xs flex items-center justify-center transition-all opacity-80 sm:opacity-0 sm:group-hover:opacity-100 cursor-pointer"
      >
        <ChevronLeft size={20} />
      </button>
      <button
        type="button"
        onClick={nextSlide}
        aria-label="Next slide"
        className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-[#042972]/65 hover:bg-[#042972] text-white hover:text-[#f6c947] backdrop-blur-xs flex items-center justify-center transition-all opacity-80 sm:opacity-0 sm:group-hover:opacity-100 cursor-pointer"
      >
        <ChevronRight size={20} />
      </button>

      {/* SLIDE INDICATORS */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 bg-white/85 backdrop-blur-xs px-3.5 py-1.5 rounded-full shadow-sm">
        {SLIDES.map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setCurrent(i)}
            className={`h-2 rounded-full transition-all cursor-pointer ${
              i === current ? 'w-8 bg-[#042972]' : 'w-2.5 bg-[#042972]/35 hover:bg-[#042972]/70'
            }`}
            aria-label={`Go to slide ${i + 1}`}
          />
        ))}
      </div>
    </section>
  );
};

export default HeroSection;
