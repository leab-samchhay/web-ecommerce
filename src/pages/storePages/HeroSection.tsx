import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";

type Slide = {
    title: string;
    text: string;
    image: string;
    alt: string;
    to: string;
    bg: string; // tailwind gradient classes
};

// Replace the images with your own files in /public
const SLIDES: Slide[] = [
    {
        title: "Discover Amazing Products",
        text: "Shop the latest trends with the best quality and unbeatable prices.",
        image: "https://i.pinimg.com/1200x/1e/8b/4f/1e8b4f97e74f539bd76860968e0e03d6.jpg",
        alt: "Headphones, laptop, phone and smartwatch",
        to: "/productStore",
        bg: "from-slate-100 via-slate-200 to-slate-100",
    },
    {
        title: "New Arrivals Every Week",
        text: "Fresh gadgets and accessories, added to the store all the time.",
        image: "https://i.pinimg.com/736x/a2/0c/16/a20c16e3fb493b3d5b37113392a7c6e1.jpg",
        alt: "New arrival products",
        to: "/productStore",
        bg: "from-blue-100 via-indigo-100 to-blue-50",
    },
    {
        title: "Big Deals, Small Prices",
        text: "Save more on your favorite items with limited-time offers.",
        image: "https://i.pinimg.com/736x/4b/4e/d1/4b4ed1dd817eb1023063e4852f9449f2.jpg",
        alt: "Discounted products",
        to: "/productStore",
        bg: "from-rose-100 via-orange-100 to-amber-50",
    },
];

const AUTO_PLAY_MS = 5000;

const HeroSection = () => {
    const [index, setIndex] = useState(0);
    const [paused, setPaused] = useState(false);
    const touchStartX = useRef<number | null>(null);

    const goTo = useCallback((i: number) => setIndex((i + SLIDES.length) % SLIDES.length), []);
    const next = useCallback(() => goTo(index + 1), [goTo, index]);
    const prev = useCallback(() => goTo(index - 1), [goTo, index]);

    // Auto-play: restarts whenever the slide changes
    useEffect(() => {
        if (paused) return;
        const id = setTimeout(next, AUTO_PLAY_MS);
        return () => clearTimeout(id);
    }, [index, paused, next]);

    // Swipe support for touch screens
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
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
            className="group relative overflow-hidden rounded-2xl"
        >
            <style>{`
                @keyframes heroText { from { opacity: 0; transform: translateX(-32px); } to { opacity: 1; transform: translateX(0); } }
                @keyframes heroImg { from { opacity: 0; transform: translateX(48px) scale(.92); } to { opacity: 1; transform: translateX(0) scale(1); } }
                @keyframes heroBar { from { transform: scaleX(0); } to { transform: scaleX(1); } }
                @keyframes heroFloat { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
                @media (prefers-reduced-motion: reduce) { * { animation: none !important; transition: none !important; } }
            `}</style>

            {/* Track: slides sit side by side and the whole track slides */}
            <div
                className="flex transition-transform duration-700 ease-[cubic-bezier(.65,0,.35,1)]"
                style={{ transform: `translateX(-${index * 100}%)` }}
            >
                {SLIDES.map((slide, i) => {
                    const active = i === index;
                    return (
                        <div
                            key={slide.title}
                            aria-hidden={!active}
                            className={`w-full shrink-0 bg-gradient-to-br ${slide.bg}`}
                        >
                            <div className="grid items-center gap-6 px-1 py-1  sm:px-10 sm:py-12 md:grid-cols-2 md:gap-8 md:px-14 md:py-14">
                                {/* Text (re-animates each time its slide becomes active) */}
                                <div
                                    key={active ? "on" : "off"}
                                    style={active ? { animation: "heroText .7s .25s cubic-bezier(.2,.8,.2,1) both" } : { opacity: 0 }}
                                    className="order-2 text-center md:order-1 md:text-left"
                                >
                                    <h1 className="text-3xl font-bold leading-tight text-slate-900 sm:text-4xl md:text-5xl">
                                        {slide.title}
                                    </h1>
                                    <p className="mx-auto mt-4 max-w-sm text-sm text-slate-600 md:mx-0">{slide.text}</p>
                                    <Link
                                        to={slide.to}
                                        tabIndex={active ? 0 : -1}
                                        className="group/btn mt-6 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/30 transition-all duration-200 hover:-translate-y-0.5 hover:bg-blue-700 active:translate-y-0 md:mt-8"
                                    >
                                        Shop Now
                                        <ArrowRight size={16} className="transition-transform duration-200 group-hover/btn:translate-x-1" />
                                    </Link>
                                </div>
                                
                                {/* Image */}
                                <div
                                    key={active ? "on-img" : "off-img"}
                                    style={active ? { animation: "heroImg .8s .2s cubic-bezier(.2,.8,.2,1) both" } : { opacity: 0 }}
                                    className="order-1 flex justify-center md:order-2"
                                >
                                    <img
                                        src={slide.image}
                                        alt={slide.alt}
                                        style={active ? { animation: "heroFloat 5s 1s ease-in-out infinite" } : undefined}
                                        className="w-full max-h-[15rem] object-contain sm:max-w-xs md:max-w-md"
                                    />
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Arrows (always visible on touch, fade in on hover for desktop) */}
            <button
                aria-label="Previous slide"
                onClick={prev}
                className="absolute left-2 top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/80 text-slate-700 shadow-md backdrop-blur transition-all duration-200 hover:scale-110 hover:bg-white sm:flex md:opacity-0 md:group-hover:opacity-100"
            >
                <ChevronLeft size={20} />
            </button>
            <button
                aria-label="Next slide"
                onClick={next}
                className="absolute right-2 top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/80 text-slate-700 shadow-md backdrop-blur transition-all duration-200 hover:scale-110 hover:bg-white sm:flex md:opacity-0 md:group-hover:opacity-100"
            >
                <ChevronRight size={20} />
            </button>

            {/* Dots with progress bar on the active one */}
            <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-2">
                {SLIDES.map((s, i) => (
                    <button
                        key={s.title}
                        aria-label={`Go to slide ${i + 1}`}
                        aria-current={i === index}
                        onClick={() => goTo(i)}
                        className={`relative h-2 overflow-hidden rounded-full bg-slate-400/40 transition-all duration-300 ${
                            i === index ? "w-8" : "w-2 hover:bg-slate-400/70"
                        }`}
                    >
                        {i === index && (
                            <span
                                key={`${index}-${paused}`}
                                style={{
                                    animation: paused ? undefined : `heroBar ${AUTO_PLAY_MS}ms linear both`,
                                    transform: paused ? "scaleX(1)" : undefined,
                                }}
                                className="absolute inset-0 origin-left rounded-full bg-blue-600"
                            />
                        )}
                    </button>
                ))}
            </div>
        </section>
    );
};

export default HeroSection;