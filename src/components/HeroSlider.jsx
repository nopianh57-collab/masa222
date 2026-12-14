import { useState, useEffect, useCallback } from 'react'

/**
 * HeroSlider component for displaying image slides with auto-play and manual navigation
 * Supports responsive design and accessible navigation
 */
export default function HeroSlider({ slides, autoPlayInterval = 5000, className = '' }) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isHovered, setIsHovered] = useState(false)
  const [isFocused, setIsFocused] = useState(false)
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false)
  const isPaused = isHovered || isFocused || prefersReducedMotion

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const updatePreference = (event) => setPrefersReducedMotion(event.matches)
    setPrefersReducedMotion(preference.matches)
    preference.addEventListener('change', updatePreference)
    return () => preference.removeEventListener('change', updatePreference)
  }, [])

  // Auto-play with pause on hover
  useEffect(() => {
    if (isPaused || !slides?.length || slides.length <= 1) return

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % slides.length)
    }, autoPlayInterval)

    return () => clearInterval(interval)
  }, [slides, autoPlayInterval, isPaused])

  const goToSlide = useCallback((index) => {
    setCurrentIndex(index)
  }, [])

  const goToPrevious = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length)
  }, [slides.length])

  const goToNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % slides.length)
  }, [slides.length])

  function handleKeyDown(event) {
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      goToPrevious()
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      goToNext()
    }
  }

  if (!slides?.length) return null

  const currentSlide = slides[currentIndex]

  return (
    <div
      className={`hero-slider ${className}`.trim()}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => setIsFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setIsFocused(false)
      }}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      role="region"
      aria-label="Image slider"
      aria-roledescription="carousel"
    >
      {/* Slides */}
      <div className="hero-slider__slides">
        {slides.map((slide, index) => (
          <div
            key={index}
            className={`hero-slider__slide ${index === currentIndex ? 'hero-slider__slide--active' : ''}`}
            aria-hidden={index !== currentIndex}
            aria-roledescription="slide"
            aria-label={slide.title || `Slide ${index + 1}`}
          >
            {slide.image && (
              <img
                src={slide.image}
                alt={slide.alt || slide.title || ''}
                className="hero-slider__image"
                loading={index === currentIndex ? 'eager' : 'lazy'}
              />
            )}
            {slide.overlay && (
              <div className="hero-slider__overlay">
                {slide.overlay}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Navigation arrows */}
      {slides.length > 1 && (
        <>
          <button
            type="button"
            className="hero-slider__nav hero-slider__nav--prev"
            onClick={goToPrevious}
            aria-label="Previous slide"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>
          <button
            type="button"
            className="hero-slider__nav hero-slider__nav--next"
            onClick={goToNext}
            aria-label="Next slide"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        </>
      )}

      {/* Dots indicator */}
      {slides.length > 1 && (
        <div className="hero-slider__dots" role="tablist" aria-label="Slide navigation">
          {slides.map((_, index) => (
            <button
              key={index}
              type="button"
              className={`hero-slider__dot ${index === currentIndex ? 'hero-slider__dot--active' : ''}`}
              onClick={() => goToSlide(index)}
              aria-label={`Go to slide ${index + 1}`}
              aria-selected={index === currentIndex}
              role="tab"
            />
          ))}
        </div>
      )}

      {/* Slide content (if provided) */}
      {currentSlide.content && (
        <div className="hero-slider__content">
          {currentSlide.content}
        </div>
      )}
    </div>
  )
}
