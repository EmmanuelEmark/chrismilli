import { useEffect, useState } from "react";

import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play
} from "lucide-react";

// ======================================
// HERO IMAGES
// ======================================

const HERO_IMAGES = [
  {
    src: "/images/hero-wine-1.jpg",
    alt: "Order Martell Cognac"
  },
  {
    src: "/images/hero-wine-2.jpg",
    alt: "Order Sweet Kiss"
  },
  {
    src: "/images/hero-wine-3.jpg",
    alt: "Order Four Cousins"
  }
];

// ======================================
// HERO SLIDER COMPONENT
// ======================================

export default function HeroSlider() {

  const [currentSlide, setCurrentSlide] =
    useState(0);

  const [isPaused, setIsPaused] =
    useState(() =>
      window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
    );

  const [isHovered, setIsHovered] =
    useState(false);

  // ======================================
  // AUTOMATIC SLIDING
  // ======================================

  useEffect(() => {

    if (isPaused || isHovered) return;

    const timer = window.setTimeout(() => {

      setCurrentSlide((previous) =>
        (previous + 1) % HERO_IMAGES.length
      );

    }, 4000);

    return () => window.clearTimeout(timer);

  }, [currentSlide, isPaused, isHovered]);

  // ======================================
  // NEXT SLIDE
  // ======================================

  const nextSlide = () => {

    setCurrentSlide((previous) =>
      (previous + 1) % HERO_IMAGES.length
    );

  };

  // ======================================
  // PREVIOUS SLIDE
  // ======================================

  const previousSlide = () => {

    setCurrentSlide((previous) =>
      (
        previous - 1 + HERO_IMAGES.length
      ) % HERO_IMAGES.length
    );

  };

  // ======================================
  // SLIDER DISPLAY
  // ======================================

  return (

    <section
      className="hero-slider"
      aria-label="Promotional banners"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >

      {/* SLIDING IMAGES */}

      <div
        className="hero-slider-track"
        style={{
          transform: `translateX(-${currentSlide * 100}%)`
        }}
      >

        {HERO_IMAGES.map((image, index) => (

          <div
            key={image.src}
            className="hero-slide"
            aria-hidden={currentSlide !== index}
          >

            <img
              src={image.src}
              alt={image.alt}
              className="hero-slide-image"
              loading="eager"
              fetchPriority={
                index === 0 ? "high" : "low"
              }
              width={1920}
              height={800}
              draggable={false}
            />

          </div>

        ))}

      </div>

      {/* PREVIOUS BUTTON */}

      <button
        type="button"
        className="hero-slider-arrow hero-slider-prev"
        onClick={previousSlide}
        aria-label="Previous banner"
      >

        <ChevronLeft size={24} />

      </button>

      {/* NEXT BUTTON */}

      <button
        type="button"
        className="hero-slider-arrow hero-slider-next"
        onClick={nextSlide}
        aria-label="Next banner"
      >

        <ChevronRight size={24} />

      </button>

      {/* NAVIGATION DOTS */}

      <div className="hero-slider-dots">

        {HERO_IMAGES.map((image, index) => (

          <button
            key={image.src}
            type="button"
            className={
              currentSlide === index
                ? "hero-slider-dot active"
                : "hero-slider-dot"
            }
            onClick={() => setCurrentSlide(index)}
            aria-label={`Show banner ${index + 1}`}
            aria-pressed={currentSlide === index}
          />

        ))}

      </div>

      {/* PAUSE AND PLAY BUTTON */}

      <button
        type="button"
        className="hero-slider-pause"
        onClick={() =>
          setIsPaused((previous) => !previous)
        }
        aria-label={
          isPaused
            ? "Play slideshow"
            : "Pause slideshow"
        }
      >

        {isPaused
          ? <Play size={13} />
          : <Pause size={13} />}

      </button>

    </section>

  );
}