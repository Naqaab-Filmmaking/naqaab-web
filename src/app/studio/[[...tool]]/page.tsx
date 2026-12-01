import { StudioSetup } from "@/sanity/StudioSetup";
import { isSanityConfigured } from "@/sanity/env";
import { Studio } from "./Studio";

export { metadata, viewport } from "next-sanity/studio";

/**
 * Naqaab Studio at /studio. Renders full-screen (outside the site chrome, see app/(site)/layout).
 * Without NEXT_PUBLIC_SANITY_PROJECT_ID it shows the setup steps instead of a broken Studio.
 */
export default function StudioPage() {
  return isSanityConfigured ? <Studio /> : <StudioSetup />;
}
