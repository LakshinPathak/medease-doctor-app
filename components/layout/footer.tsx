import Link from "next/link";
import { Heart } from "lucide-react";
import { AppLogo } from "@/components/layout/app-logo";

const NAV = {
  Platform: [
    { label: "Find Doctors",    href: "/doctors" },
    { label: "Book Appointment",href: "/register" },
    { label: "Doctor Portal",   href: "/doctor-register" },
    { label: "Admin Portal",    href: "/admin-register" },
  ],
  Support: [
    { label: "Help Center",     href: "#" },
    { label: "Privacy Policy",  href: "/policy" },
    { label: "Terms of Service",href: "#" },
    { label: "Contact Us",      href: "#" },
  ],
};

export default function Footer() {
  return (
    <footer
      className="relative overflow-hidden"
      style={{ background: "#0A0F0E" }}
    >
      {/* Grain */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
          backgroundSize: "200px 200px",
        }}
      />

      {/* Teal top accent line */}
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-primary/60 to-transparent" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 py-16 sm:px-6">

        {/* Main grid */}
        <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-4">

          {/* ── Brand ── */}
          <div className="lg:col-span-1 space-y-5">
            <Link href="/" className="inline-block">
              <AppLogo />
            </Link>

            <p className="text-sm text-white/45 leading-relaxed max-w-xs">
              India&apos;s trusted healthcare platform. Book with verified specialists, manage prescriptions, and own your health journey.
            </p>

            {/* Status */}
            <div className="flex items-center gap-2">
              <span className="relative flex h-1.5 w-1.5 flex-shrink-0">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-75" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
              </span>
              <span className="text-xs text-white/35">All systems operational</span>
            </div>

            {/* Social icons */}
            <div className="flex gap-2 pt-1">
              {/* X (Twitter) */}
              <a
                href="#"
                aria-label="X"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/8 bg-white/4 text-white/40 hover:border-primary/40 hover:bg-primary/10 hover:text-primary transition-all duration-200"
              >
                <svg className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              {/* LinkedIn */}
              <a
                href="#"
                aria-label="LinkedIn"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/8 bg-white/4 text-white/40 hover:border-primary/40 hover:bg-primary/10 hover:text-primary transition-all duration-200"
              >
                <svg className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                </svg>
              </a>
            </div>
          </div>

          {/* ── Nav columns ── */}
          {Object.entries(NAV).map(([title, links]) => (
            <div key={title}>
              <h3 className="text-xs font-semibold text-white/30 mb-5 uppercase tracking-widest">{title}</h3>
              <ul className="space-y-3.5">
                {links.map((l) => (
                  <li key={l.label}>
                    <Link
                      href={l.href}
                      className="text-sm text-white/50 hover:text-white transition-colors duration-150"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* ── Newsletter ── */}
          <div>
            <h3 className="text-xs font-semibold text-white/30 mb-5 uppercase tracking-widest">Stay Updated</h3>
            <p className="text-sm text-white/45 mb-5 leading-relaxed">
              Health tips and platform updates, straight to your inbox.
            </p>
            <form className="space-y-2.5" onSubmit={(e) => e.preventDefault()}>
              <input
                type="email"
                placeholder="your@email.com"
                className="w-full h-10 rounded-xl border border-white/10 bg-white/5 px-3.5 text-sm text-white placeholder:text-white/25 focus:outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all"
              />
              <button
                type="submit"
                className="w-full h-10 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 hover:-translate-y-px transition-all duration-150 shadow-md shadow-primary/20"
              >
                Subscribe
              </button>
            </form>
          </div>
        </div>

        {/* ── Bottom bar ── */}
        <div className="mt-14 flex flex-col items-center justify-between gap-3 border-t border-white/8 pt-8 sm:flex-row">
          <p className="text-xs text-white/30">
            &copy; {new Date().getFullYear()} MedEase. All rights reserved.
          </p>
          <p className="text-xs text-white/30 flex items-center gap-1.5">
            Made with
            <Heart className="h-3 w-3 fill-rose-500 text-rose-500" />
            in India
          </p>
        </div>
      </div>
    </footer>
  );
}
