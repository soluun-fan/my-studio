export const homeText = {
  /** The one main call to action (how-it-works, phone sticky bar). */
  primaryCta: "Get your free pattern",
  meta: {
    title: "Uran · A T-shirt pattern made to your measurements, in 3D — free",
    description: "Design a garment, fit it to your measurements in 3D and print the sewing pattern at true scale.",
    /** The share picture (og:image, Pinterest cover). */
    image: { title: "A pattern that fits your measurements, in minutes", sub: "Free · No sign-up · Prints on A4" },
  },
  landing: {
    hero: {
      title: "Upload your photo.",
      titleAccent: "Get your pattern.",
      lead: "Upload your photo, fit it in 3D and print it on A4.",
      explore: "See it in 3D",
      imageAlt: "A mannequin in a burgundy tee and wide charcoal trousers, sewn in Uran's 3D studio",
      patternAlt: "The pattern pieces of this tee",
    },
  },
  nav: { menuOpen: "Open menu", menuClose: "Close menu", menu: "Menu", models: "Designs", contact: "Feedback" },
  /** "Sewn with Uran": real garments beside their 3D render (shown once there are any). */
  /** Answers only from what the site already says; "TODO: answer" where the owner has to decide. */
  faq: {
    title: "Questions",
    items: [
      { question: "What printer do I need?", answer: "An ordinary A4 printer: the pattern prints as tiled A4 pages at true scale. For a plotter, download the 1:1 SVG." },
      { question: "Which measurements do I take?", answer: "Chest, waist, hip and the garment length (and sleeve length for sleeves), in cm." },
      { question: "How do I check the printed size is right?", answer: "Print at 100% / Actual size, not “fit to page”. Every pattern has a 5 × 5 cm test square: measure it with a ruler before you tape the pages together." },
      { question: "Which garments does it support?", answer: "T-shirts, dresses, skirts, trousers, jackets, the deel and the khantaaz vest. A photo of anything else opens as the nearest of these, and what it could not draft is listed apart." },
      { question: "Is my photo kept?", answer: "No. The photo is only sent, for a moment, to an AI service that reads the garment's style; Uran's server does not keep it. The photo shown in the studio stays in this browser tab only and is gone when you close it." },
      { question: "Will it stay free?", answer: "TODO: answer" },
    ],
  },
  made: { title: "Sewn with Uran", render: "3D", photo: "Sewn" },
  models: {
    title: "Start from a design",
    open: "Explore design",
    /** Each ready-made design's link into the studio. */
    start: "Start with this design",
    study: {
      tag: "Experimental design",
      title: "Ruffle top",
      href: "/studio?construction=ruffle",
      image: "/models/cutout/ruffle.webp",
      imageAlt: "Orange off-shoulder ruffle top on a 3D body",
    },
  },
  contact: {
    title: "Tell us what you think",
    lead: "A question, an idea, or a garment you would like us to add: write to us.",
    message: "Your message",
    messagePlaceholder: "What would make this more useful to you?",
    reply: "Email or phone (if you want a reply)",
    replyPlaceholder: "you@example.com",
    submit: "Send",
    sent: "Thank you, we have your message.",
    failed: "Sorry, that did not send. Your message is still here: please try again in a moment.",
  },
  footer: {
    productTitle: "Product",
    learnTitle: "Learn",
    tee: "Tee studio",
    dress: "Dresses — coming soon",
    models: "Designs",
    note: "Uran · Beta — your feedback matters to us",
    feedback: "Send feedback",
    contactTitle: "Contact",
    email: "Email",
  },
};
