import { site, socials, footer } from "@/content/copy";

export function Footer() {
  return (
    <footer className="relative z-10 border-t border-ivory/10 px-6 py-10 sm:px-10">
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-6 text-center sm:flex-row sm:justify-between sm:text-left">
        <div>
          <p className="font-display text-lg tracking-[0.15em] text-ivory">MYSSAH</p>
          <p className="mt-1 text-sm text-ivory-dim">
            <a href={site.phoneHref} className="focus-ring hover:text-gold-bright">
              {site.phone}
            </a>
            {" · "}
            <a href={site.emailHref} className="focus-ring hover:text-gold-bright">
              {site.email}
            </a>
          </p>
        </div>

        <nav aria-label="Social links" className="flex gap-5">
          {socials.map((s) => (
            <a
              key={s.label}
              href={s.href}
              target="_blank"
              rel="noreferrer noopener"
              className="focus-ring text-sm tracking-wide text-ivory-dim hover:text-gold-bright"
            >
              {s.label}
            </a>
          ))}
        </nav>
      </div>
      <p className="mx-auto mt-8 max-w-5xl text-center text-xs text-ivory-dim/70 sm:text-left">
        © {new Date().getFullYear()} Myssah. All rights reserved. · {footer.credit}
      </p>
    </footer>
  );
}
