import Image from "next/image";
import Link from "next/link";

const steps: { title: string; body: React.ReactNode }[] = [
  {
    title: "Create the Sanity project",
    body: (
      <>
        Sign in at <a className="text-gold underline" href="https://www.sanity.io/manage" target="_blank" rel="noreferrer">sanity.io/manage</a> with the club account and
        create a project named <b>Naqaab</b> with a dataset called <code>production</code>.
      </>
    ),
  },
  {
    title: "Add the keys",
    body: (
      <>
        Copy <code>.env.example</code> to <code>.env.local</code> and set <code>NEXT_PUBLIC_SANITY_PROJECT_ID</code> (and the tokens). On Vercel, add the same
        variables under Project → Settings → Environment Variables.
      </>
    ),
  },
  {
    title: "Allow the site to talk to Sanity",
    body: (
      <>
        In the project&apos;s API settings add CORS origins <code>http://localhost:3000</code> and the live domain, both <b>with credentials</b>.
      </>
    ),
  },
  {
    title: "Copy today's content in",
    body: (
      <>
        Run <code>npm run sanity:seed</code> once. It uploads every film, event, slide, photo and setting from <code>src/content</code>.
      </>
    ),
  },
  {
    title: "Turn on instant publish",
    body: (
      <>
        Add a webhook (API → Webhooks) to <code>https://&lt;domain&gt;/api/revalidate</code>, trigger on create/update/delete, projection{" "}
        <code>{"{_type}"}</code>, secret = <code>SANITY_REVALIDATE_SECRET</code>.
      </>
    ),
  },
];

/** Shown at /studio until the Sanity project ID is configured. */
export function StudioSetup() {
  return (
    <main className="mx-auto min-h-dvh max-w-2xl px-6 py-16">
      <Image src="/media/brand/mask.png" alt="" width={56} height={56} />
      <p className="mt-6 text-[13px] font-bold uppercase tracking-[0.18em] text-gold">Naqaab Studio</p>
      <h1 className="headline mt-2">Almost ready.</h1>
      <p className="mt-4 text-lg leading-relaxed text-ink-300">
        The Studio is built into the site, but it isn&apos;t connected to a Sanity project yet. Until it is, the site reads its content from{" "}
        <code className="text-paper">src/content/*</code>, so nothing is broken. Five steps, about 15 minutes:
      </p>
      <ol className="mt-10 space-y-6">
        {steps.map((s, i) => (
          <li key={s.title} className="flex gap-4">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-gold font-black text-ink-950">{i + 1}</span>
            <div>
              <p className="font-bold">{s.title}</p>
              <p className="mt-1 leading-relaxed text-ink-300 [&_code]:rounded [&_code]:bg-white/8 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:text-paper">{s.body}</p>
            </div>
          </li>
        ))}
      </ol>
      <p className="mt-12 text-sm text-ink-400">
        Full guide: <code className="text-paper">README.md → Naqaab Studio</code>.{" "}
        <Link href="/" className="font-semibold text-gold">
          Back to the site
        </Link>
      </p>
    </main>
  );
}
