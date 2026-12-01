import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { site } from "@/content/site";
import { getSiteSettings } from "@/lib/cms";

export async function Footer() {
  const settings = await getSiteSettings();
  const social = [
    settings.instagramUrl && { label: "Instagram", href: settings.instagramUrl },
    settings.youtubeUrl && { label: "YouTube", href: settings.youtubeUrl },
  ].filter(Boolean) as { label: string; href: string }[];

  return (
    <footer className="border-t border-white/8 px-5 pb-28 pt-16 md:pb-14 md:pl-[104px] md:pr-14">
      <div className="mx-auto grid max-w-[1400px] gap-12 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="space-y-4">
          <Logo />
          <p className="max-w-xs text-sm leading-relaxed text-ink-400">{site.description}</p>
        </div>
        <FooterCol title="Watch" links={[["Explore movies", "/movies"], ["NQ Picks", "/picks"]]} />
        <FooterCol title="Club" links={[["Events", "/events"], ["Join Naqaab", "/join"], ["Member login", "/login"]]} />
        <div className="space-y-3">
          <p className="eyebrow text-ink-400">Contact</p>
          <p className="select-all text-sm text-ink-300">{settings.email}</p>
          {social.map((s) => (
            <a key={s.label} href={s.href} target="_blank" rel="noreferrer" className="block text-sm text-ink-300 hover:text-paper">
              {s.label}
            </a>
          ))}
        </div>
      </div>
      <p className="mx-auto mt-14 max-w-[1400px] text-xs text-ink-400">
        © 2026 {site.name} · {site.college}
      </p>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div className="space-y-3">
      <p className="eyebrow text-ink-400">{title}</p>
      {links.map(([label, href]) => (
        <Link key={href} href={href} className="block text-sm text-ink-300 transition hover:text-paper">
          {label}
        </Link>
      ))}
    </div>
  );
}
