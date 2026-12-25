import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { BannerService } from "../../services/BannerService";
import { resolveProductImageUrl } from "../../utils/apiError";

type Slide = {
  id: string;
  badge: string;
  title: string;
  text: string;
  image: string;
  alt: string;
  to: string;
  buttonText: string;
  bg: string;
};

const DEFAULT_SLIDES: Slide[] = [
  {
    id: "default-1",
    badge: "Featured Collection",
    title: "Discover Amazing Products",
    text: "Shop the latest tech & lifestyle gear with verified quality and transparent prices.",
    image:
      "https://i.pinimg.com/1200x/1e/8b/4f/1e8b4f97e74f539bd76860968e0e03d6.jpg",
    alt: "Headphones, laptop, phone and smartwatch",
    to: "/productStore",
    buttonText: "Shop Now",
    bg: "from-slate-100 via-blue-50/70 to-indigo-100/70",
  },
  {
    id: "default-2",
    badge: "Just Landed",
    title: "New Arrivals Every Week",
    text: "Fresh gadgets and accessories curated and added to the store regularly.",
    image:
      "https://i.pinimg.com/736x/a2/0c/16/a20c16e3fb493b3d5b37113392a7c6e1.jpg",
    alt: "New arrival products",
    to: "/productStore",
    buttonText: "Shop Now",
    bg: "from-blue-50 via-indigo-50 to-slate-100",
  },
  {
    id: "default-3",
    badge: "Seasonal Value",
    title: "Big Deals, Smart Prices",
    text: "Save more on your favorite essentials with reliable warranty and fast shipping.",
    image:
      "https://i.pinimg.com/736x/4b/4e/d1/4b4ed1dd817eb1023063e4852f9449f2.jpg",
    alt: "Discounted products",
    to: "/productStore",
    buttonText: "Shop Now",
    bg: "from-amber-50 via-orange-50/80 to-rose-50",
  },
];

const AUTO_PLAY_MS = 5000;

const HeroSection = () => {
  const [slides, setSlides] = useState<Slide[]>(DEFAULT_SLIDES);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    const loadActiveBanners = async () => {
      try {
        const res = await BannerService.getActiveBanners();
        const items = res.data?.data ?? [];
        if (!cancelled && items.length > 0) {
          const mapped: Slide[] = items.map((b) => ({
            id: `banner-${b.id}`,
            badge: b.badge || "Featured",
            title: b.title,
            text: b.description || "",
            image: resolveProductImageUrl(b.imageUrl),
            alt: b.imageAlt || b.title,
            to: b.linkUrl || "/productStore",
            buttonText: b.buttonText || "Shop Now",
            bg: b.bgGradient || "from-slate-100 via-blue-50/70 to-indigo-100/70",
          }));
          setSlides(mapped);
          setIndex(0);
        }
      } catch {
        // Keep DEFAULT_SLIDES fallback if API is unreachable or has no banners yet
      }
    };
    void loadActiveBanners();
    return () => {
      cancelled = true;
    };
  }, []);

  const goTo = useCallback(
    (i: number) => setIndex((i + slides.length) % slides.length),
    [slides.length]
  );
  const next = useCallback(() => goTo(index + 1), [goTo, index]);
  const prev = useCallback(() => goTo(index - 1), [goTo, index]);

  useEffect(() => {
    if (paused || slides.length <= 1) return;
    const id = setTimeout(next, AUTO_PLAY_MS);
    return () => clearTimeout(id);
  }, [index, paused, next, slides.length]);

  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(dx) > 50) (dx < 0 ? next : prev)();
    touchStartX.current = null;
  };

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured promotions"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      className="group relative overflow-hidden rounded-3xl border border-slate-200/70 shadow-sm"
    >
      <div
        className="flex transition-transform duration-700 ease-[cubic-bezier(.65,0,.35,1)]"
        style={{ transform: `translateX(-${index * 100}%)` }}
      >
        {slides.map((slide, i) => {
          const active = i === index;
          return (
            <div
              key={slide.id}
              aria-hidden={!active}
              className={`w-full shrink-0 bg-gradient-to-br ${slide.bg}`}
            >
              <div className="grid items-center gap-6 px-5 py-8 sm:px-10 sm:py-12 md:grid-cols-2 md:gap-10 md:px-14 md:py-14">
                <div
                  key={active ? "on" : "off"}
                  style={
                    active
                      ? {
                          animation:
                            "hero-text .6s .15s cubic-bezier(.2,.8,.2,1) both",
                        }
                      : { opacity: 0 }
                  }
                  className="order-2 text-center md:order-1 md:text-left"
                >
                  {slide.badge && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-3 py-1 text-xs font-semibold text-blue-700 shadow-2xs ring-1 ring-blue-600/10">
                      <Sparkles size={13} />
                      {slide.badge}
                    </span>
                  )}
                  <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
                    {slide.title}
                  </h1>
                  {slide.text && (
                    <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-slate-600 sm:text-base md:mx-0">
                      {slide.text}
                    </p>
                  )}
                  <div className="mt-6 flex flex-wrap items-center justify-center gap-3 md:mt-8 md:justify-start">
                    <Link
                      to={slide.to}
                      tabIndex={active ? 0 : -1}
                      className="group/btn inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue-700 active:translate-y-0"
                    >
                      <span>{slide.buttonText}</span>
                      <ArrowRight
                        size={16}
                        className="transition-transform duration-200 group-hover/btn:translate-x-1"
                      />
                    </Link>
                    <Link
                      to="/wishlistStore"
                      tabIndex={active ? 0 : -1}
                      className="inline-flex items-center gap-2 rounded-xl border border-slate-300/80 bg-white/80 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-white"
                    >
                      View Wishlist
                    </Link>
                  </div>
                </div>

                <div
                  key={active ? "on-img" : "off-img"}
                  style={
                    active
                      ? {
                          animation:
                            "hero-img .7s .12s cubic-bezier(.2,.8,.2,1) both",
                        }
                      : { opacity: 0 }
                  }
                  className="order-1 flex justify-center md:order-2"
                >
                  <div className="relative flex h-56 w-full max-w-sm items-center justify-center overflow-hidden rounded-2xl  p-4  sm:h-72 md:h-80">
                    {slide.image && (
                      <img
                        src={slide.image}
                        alt={slide.alt}
                        style={
                          active
                            ? {
                                animation:
                                  "hero-float 5s 1s ease-in-out infinite",
                              }
                            : undefined
                        }
                        className="max-h-full w-full rounded-xl border-2 border-white/50 shadow-inner object-contain"
                      />
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Navigation Arrows */}
      {slides.length > 1 && (
        <>
          <button
            type="button"
            aria-label="Previous slide"
            onClick={prev}
            className="absolute left-3 top-1/2 hidden h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/85 text-slate-700 shadow-md backdrop-blur transition-all duration-200 hover:scale-105 hover:bg-white sm:flex md:opacity-0 md:group-hover:opacity-100"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            type="button"
            aria-label="Next slide"
            onClick={next}
            className="absolute right-3 top-1/2 hidden h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/85 text-slate-700 shadow-md backdrop-blur transition-all duration-200 hover:scale-105 hover:bg-white sm:flex md:opacity-0 md:group-hover:opacity-100"
          >
            <ChevronRight size={20} />
          </button>

          {/* Progress Dots */}
          <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-2">
            {slides.map((s, i) => (
              <button
                key={s.id}
                type="button"
                aria-label={`Go to slide ${i + 1}`}
                aria-current={i === index}
                onClick={() => goTo(i)}
                className={`relative h-2 cursor-pointer overflow-hidden rounded-full bg-slate-400/40 transition-all duration-300 ${
                  i === index ? "w-8" : "w-2 hover:bg-slate-400/70"
                }`}
              >
                {i === index && (
                  <span
                    key={`${index}-${paused}`}
                    style={{
                      animation: paused
                        ? undefined
                        : `hero-bar ${AUTO_PLAY_MS}ms linear both`,
                      transform: paused ? "scaleX(1)" : undefined,
                    }}
                    className="absolute inset-0 origin-left rounded-full bg-blue-600"
                  />
                )}
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
};

export default HeroSection;
