
import { ArrowRight, Sparkles } from 'lucide-react';
import Button from '../common/TempButton.jsx';

export default function HeroSection() {
  return (
    <section className="relative mx-auto mt-5 min-h-[330px] max-w-7xl overflow-hidden rounded-3xl bg-[#251126] px-6 py-12 text-white sm:px-10 sm:py-14 lg:min-h-[390px] lg:px-14">

      {/* Background Image */}
      <img
        src="/images/concert-bg.jpg"
        alt="Live concert"
        className="absolute inset-0 z-0 h-full w-full object-cover object-center"
      />

      {/* Dark Overlay */}
      <div className="absolute inset-0 z-10 bg-gradient-to-r from-[#170d1d]/95 via-[#271020]/90 to-[#4b0c48]/30" />

      {/* Hero Content */}
      <div className="relative z-20 max-w-xl">
        <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-white/90">
          <Sparkles size={12} /> Your city. Your scene.
        </span>

        <h1 className="text-5xl font-black leading-[0.98] tracking-[-0.055em] sm:text-6xl lg:text-7xl">
          Life happens<br />
          <span className="text-[#f2a3cb]">live.</span>
        </h1>

        <p className="mt-5 max-w-sm text-sm leading-6 text-white/80 sm:text-base">
          From front-row moments to spontaneous nights out. Find the events worth showing up for.
        </p>

        <Button
          className="mt-7 rounded-lg"
          onClick={() =>
            document.getElementById('events')?.scrollIntoView({
              behavior: 'smooth',
            })
          }
        >
          Explore events <ArrowRight size={16} />
        </Button>
      </div>

      <span className="absolute bottom-5 right-5 z-20 hidden rounded-lg border border-white/40 bg-black/20 px-3 py-2 text-[10px] font-bold uppercase tracking-wider sm:block">
        Get out there
      </span>
    </section>
  );
}
