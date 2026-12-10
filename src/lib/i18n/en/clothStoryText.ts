/** Landing hero story: one length of cloth becoming a deel (OYU method), told in chapters as the page scrolls. */
export const clothStoryText = {
  label: "The making of a deel, told in one length of cloth. Scroll to follow it; every step can be skipped.",
  scroll: "Scroll: the cloth folds as you go",
  skip: "Skip the story",
  rail: "Chapters",
  railNames: ["Cloth", "Fold", "Draw", "Cut", "Open", "Shape", "Finish", "Yours"],
  chapters: [
    {
      kicker: "01 · Fold in four",
      title: "It begins as one length.",
      body: "A deel begins as a single length of cloth. Fold it over the shoulder line, then down the centre. Front and back are one piece, so there is no shoulder seam to sew.",
    },
    {
      kicker: "02 · Draw one quarter",
      title: "A quarter holds the whole.",
      body: "Only one quarter is drawn; the folds mirror it. Five measurements set every line:",
    },
    {
      kicker: "03 · Cut once",
      title: "Through four layers at once.",
      body: "The shears follow the chalk. One cut shapes front and back, both sleeves and the neck. The rest falls away.",
    },
    {
      kicker: "04 · Open",
      title: "Body and sleeves, one piece.",
      body: "Unfolded, the cut is the whole deel: a cross of cloth with the neck at its centre. The back neck sits 0.5 cm above the fold, the front drops to З.",
    },
    {
      kicker: "05 · Fold over the shoulder",
      title: "The cloth becomes a garment.",
      body: "Folded over the shoulder again, the front falls before the body and the back behind. The side and underarm seams close it, and the silk takes its colour.",
    },
    {
      kicker: "06 · Finish",
      title: "Collar, энгэр, a rod to hang on.",
      body: "A standing collar (босоо зах) rises round the neck, and the энгэр curve sweeps from the neck to the underarm: the line that makes it a deel.",
    },
  ],
  unit: "cm",
  rules: ["centre: length + 3 cm", "body: bust ÷ 4 + 5 cm", "sleeve length", "underarm depth, from the bust table", "sleeve end, from the bust"],
  finale: {
    title: "Your deel,",
    titleAccent: "to your measurements.",
    lead: "Enter five measurements and this quarter is drawn for your body, ready to print at true scale.",
    primary: "Draft my deel",
    secondary: "See the pattern",
  },
  note: "The cut is the real OYU block (bust 92 cm). Its 3D shape here is an illustration, not a fitting or drape simulation.",
};
