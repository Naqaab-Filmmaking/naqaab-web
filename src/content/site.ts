/** Club-wide facts and copy. Only verified facts go here. */

export const site = {
  name: "Naqaab Filmmaking",
  short: "Naqaab",
  college: "MIT Manipal",
  tagline: "We make films.",
  description:
    "Naqaab is the filmmaking club of MIT Manipal. We make short films, run the 10 Day Filmmaking Challenge and screen cinema for the whole campus.",
  email: "naqaabfilms.mit@manipal.edu",
  /** Add when confirmed; links are hidden while undefined. */
  instagramUrl: undefined as string | undefined,
  youtubeUrl: undefined as string | undefined,
};

export const collective = {
  meaning: "Naqaab means mask.",
  brief:
    "Naqaab Filmmaking is the official film club of MIT Manipal. Every semester we write, shoot, edit and screen short films, and we run the 10 Day Filmmaking Challenge for every MAHE college.",
  about: [
    "We are a crew of writers, directors, shooters, editors, sound designers and actors who make films together every semester.",
    "Our flagship, the 10 Day Filmmaking Challenge, gives teams ten days to write, shoot and cut a short film on a secret theme, then screens every one of them.",
  ],
  crafts: [
    "Writing",
    "Direction",
    "Cinematography",
    "Editing & colour",
    "Sound",
    "Acting",
    "Production design",
    "Publicity & design",
  ],
  achievements: [
    { title: "Indian Film Project", detail: "Naqaab teams have taken part in IFP." },
    { title: "WAVES", detail: "Represented at WAVES." },
    { title: "Mannpasand", detail: "Our most-watched release on YouTube." },
  ],
  /**
   * Statistics show only when `verified` is true. Source: club records, 2026–27.
   * Shown on request of the president (26 Nov 2026); re-check the numbers before launch.
   */
  statsSource: "Club records, 2026–27",
  stats: [
    { label: "Active members", value: 150, suffix: "+", verified: true },
    { label: "Short films in one semester", value: 13, suffix: "", verified: true },
    { label: "Views on Mannpasand", value: 120, suffix: "K+", verified: true },
    { label: "Instagram followers", value: 2500, suffix: "+", verified: true },
    { label: "YouTube subscribers", value: 1200, suffix: "+", verified: true },
  ],
};
