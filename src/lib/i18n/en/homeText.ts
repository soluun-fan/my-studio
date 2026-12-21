export const homeText = {
  /** The one main call to action (header, hero, how-it-works, closing screen, phone sticky bar). */
  primaryCta: "Get your free pattern",
  meta: {
    title: "Uran · A T-shirt pattern made to your measurements, in 3D — free",
    description: "Design a garment, fit it to your measurements in 3D and print the sewing pattern at true scale.",
    /** The share picture (og:image, Pinterest cover). */
    image: { title: "A pattern that fits your measurements, in minutes", sub: "Free · No sign-up · Prints on A4" },
  },
  landing: {
    hero: {
      eyebrow: "3D sewing-pattern studio",
      title: "From idea",
      titleAccent: "to real pattern.",
      live: "Truly sewn in 3D",
      marks: [{ label: "Gathers", note: "Sewn by one solver" }, { label: "Flared sleeve", note: "Real drape" }],
      fit: "To your measurements",
      sheet: { title: "Pattern ready", caption: "A4 · true scale" },
      lead: "Get a T-shirt pattern that fits your measurements in minutes. Pick a style, fit it in 3D, print on A4.",
      /** Phones: the lead and trust line, short enough for the first screen. */
      leadShort: "A T-shirt pattern that fits you, in minutes.",
      trust: ["Free", "No sign-up", "Prints on A4"],
      trustShort: ["Free", "No sign-up", "A4"],
      explore: "See it in 3D",
      scroll: "Scroll",
      imageAlt: "Close-up of a ruffle top sewn in Uran's 3D studio",
    },
    showcase: {
      eyebrow: "The 3D experience",
      title: "See every fold before you cut.",
      items: [
        {
          tag: "01 · Construction",
          title: "Sewn seam by seam",
          text: "Panels, darts, flared sleeves and a gathered ruffle, stitched on the same cloth solver that drapes every garment.",
          cta: "Open the ruffle study",
          href: "/studio?construction=ruffle",
          image: "/home/hero-ruffle-slim.jpg",
          /** A short film of the step (muted, looping); empty until one is made, the picture shows instead. */
          video: "",
          imageAlt: "Orange off-shoulder ruffle top on a 3D body",
        },
        {
          tag: "02 · Fit",
          title: "Draped on your numbers",
          text: "The 3D garment is built from the very pieces you print, so what you see is what you cut.",
          cta: "Try the oversized tee",
          href: "/studio?model=oversized-long-sleeve",
          image: "/home/tee-form.jpg",
          video: "",
          imageAlt: "Cream long-sleeve tee on a slim sculpted 3D mannequin",
        },
      ],
    },
  },
  nav: { menuOpen: "Open menu", menuClose: "Close menu", menu: "Menu", showcase: "3D", how: "How it works", models: "Designs", },
  how: {
    eyebrow: "How Uran works",
    title: "Create. Fit. Generate.",
    steps: [
      {
        tag: "01 · Create",
        title: "Choose a design, describe it or drop a photo",
        text: "From a tee photo, AI reads the style (neckline, fit, sleeves) and the studio drafts the pattern from it.",
      },
      {
        tag: "02 · Fit",
        title: "Your measurements, in 3D",
        text: "Enter chest, waist, hip and lengths. The garment is sewn on a body your size and drapes as real cloth.",
      },
      {
        tag: "03 · Generate",
        title: "A pattern you can print",
        text: "Tiled A4 at true scale with a test square, or a 1:1 SVG for a plotter. Free, no account.",
      },
    ],
    fitImageAlt: "A tee fitted on a 3D dress form",
    patternLabel: "The drafted pattern pieces of a crew-neck tee",
  },
  /** "Sewn with Uran": real garments beside their 3D render (shown once there are any). */
  /** Answers only from what the site already says; "TODO: answer" where the owner has to decide. */
  faq: {
    title: "Questions",
    items: [
      { question: "What printer do I need?", answer: "An ordinary A4 printer: the pattern prints as tiled A4 pages at true scale. For a plotter, download the 1:1 SVG." },
      { question: "Which measurements do I take?", answer: "Chest, waist, hip and the garment length (and sleeve length for sleeves), in cm." },
      { question: "How do I check the printed size is right?", answer: "Print at 100% / Actual size, not “fit to page”. Every pattern has a 5 × 5 cm test square: measure it with a ruler before you tape the pages together." },
      { question: "Will it stay free?", answer: "TODO: answer" },
    ],
  },
  waitlist: {
    title: "Get notified when the dress studio opens",
    label: "Your email",
    placeholder: "you@example.com",
    submit: "Notify me",
    saved: "Thanks — we'll email you when it opens.",
    failed: "Sorry, we couldn't save your email right now. Please try again later.",
  },
  made: { title: "Sewn with Uran", render: "3D", photo: "Sewn" },
  models: {
    eyebrow: "Explore designs",
    title: "Start from a design",
    lead: "Open one, then change the fit, neckline, sleeves and your measurements.",
    open: "Explore design",
    /** Each ready-made model's link: "Start with …" (written out per model, since Mongolian suffixes follow the name). */
    startWith: { "relaxed-crew-tee": "Start with the relaxed crew tee", "slim-v-neck": "Start with the slim V-neck", "oversized-long-sleeve": "Start with the oversized long sleeve" },
    topsTag: "Tops",
    study: {
      tag: "Construction study",
      title: "Ruffle top",
      text: "Front and back panels, four darts, flared sleeves and a gathered ruffle on a stayed band.",
      href: "/studio?construction=ruffle",
      image: "/home/hero-ruffle-slim.jpg",
      imageAlt: "Orange off-shoulder ruffle top on a 3D body",
    },
  },
  cta: {
    title: "Your next creation starts here.",
    lead: "Free, in your browser, nothing to install.",
  },
  footer: {
    productTitle: "Product",
    learnTitle: "Learn",
    tee: "Tee studio",
    dress: "Dresses — coming soon",
    models: "Designs",
    showcase: "3D",
    how: "How it works",
    note: "Uran · Beta — your feedback matters to us",
    feedback: "Send feedback",
    contactTitle: "Contact",
    email: "Email",
  },
};
