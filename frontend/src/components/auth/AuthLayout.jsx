
import { Link } from 'react-router';

import Navbar from '../common/Navbar';
import Footer from '../common/Footer';

function AuthLayout({
  title,
  description,
  children,
  footerText,
  footerLinkText,
  footerLink,
}) {
  return (
    <div className="flex min-h-screen flex-col bg-[#f8f7f2]">
      <Navbar />

      <main className="flex flex-1 items-center justify-center w-full overflow-x-hidden p-2 sm:p-4">
        <div className="mx-auto grid w-full max-w-[1100px] overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm md:min-h-[540px] md:grid-cols-2 md:rounded-3xl">

          {/* Left Banner */}
          <section
            className="relative flex min-h-[190px] flex-col justify-end overflow-hidden bg-cover bg-center p-5 text-white sm:min-h-[240px] sm:p-8 md:min-h-[540px] md:p-8 lg:p-12"
            style={{
              backgroundImage:
                "linear-gradient(to top, rgba(20,0,15,0.95), rgba(20,0,15,0.15)), url('/images/concert-bg.jpg')",
            }}
          >
            <div className="relative z-10 max-w-lg">
              <span className="inline-block rounded-full bg-yellow-300 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide text-black sm:text-xs">
                Your city. Your scene.
              </span>

              <h1 className="mt-3 text-3xl font-extrabold leading-tight sm:text-4xl md:text-4xl lg:text-5xl">
                Good nights
                <br />
                <span className="text-pink-400">start here.</span>
              </h1>

              <p className="mt-2 max-w-sm text-xs leading-5 text-white/80 sm:text-sm">
                Discover live music, unforgettable performances and amazing
                events around your city.
              </p>
            </div>
          </section>

          {/* Authentication Form */}
          <section className="flex min-w-0 items-center justify-center px-4 py-7 sm:px-8 sm:py-10 md:px-7 lg:px-12">
            <div className="w-full max-w-[420px]">
              <h2 className="text-2xl font-extrabold tracking-tight text-gray-950 sm:text-3xl">
                {title}
              </h2>

              <p className="mt-2 text-xs leading-5 text-gray-500 sm:text-sm">
                {description}
              </p>

              {children}

              <p className="mt-6 text-xs text-gray-500 sm:text-sm">
                {footerText}{' '}
                <Link
                  to={footerLink}
                  className="font-bold text-[#8b3150] underline underline-offset-4 hover:text-pink-700"
                >
                  {footerLinkText}
                </Link>
              </p>
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default AuthLayout;
