import { Suspense } from "react";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { SplashProvider } from "@/components/motion/Splash";
import { GuestChrome, SessionChrome } from "@/components/shell/Chrome";
import { Footer } from "@/components/shell/Footer";

/** Public site chrome. Every page in the `(site)` group gets it; `/studio` does not. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SmoothScroll />
      <SplashProvider>
        <Suspense fallback={<GuestChrome />}>
          <SessionChrome />
        </Suspense>
        {children}
        <Footer />
      </SplashProvider>
    </>
  );
}
