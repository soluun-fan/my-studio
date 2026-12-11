/** Pictures for the deel history: the banner, then one per era in the order of `deelHistory.eras`. Sources in `deelHistory.credit`. */
export const HISTORY_PHOTOS = {
  banner: { src: "/home/history/naadam-riders.jpg", width: 2200, height: 1466 },
  eras: [
    { src: "/home/history/noin-ula.jpg", width: 772, height: 1160, position: "50% 40%" },
    { src: "/home/history/chabi.jpg", width: 854, height: 1100, position: "50% 62%" },
    { src: "/home/history/deel-19c.jpg", width: 719, height: 1300, position: "50% 45%" },
    { src: "/home/history/khalkh-couple.jpg", width: 1300, height: 866, position: "45% 40%" },
    { src: "/home/hero-deel-couple.jpg", width: 735, height: 913, position: "50% 20%" },
  ],
} as const;
