/** Words of the studio's 3D tools: fit maps and what later 3D features add. */
export const studio3dText = {
  fitMap: {
    title: "Fit map",
    maps: { stretch: "Stretch", strain: "Strain", limit: "Fabric limit", stress: "Stress", pressure: "Pressure" },
    keyTitle: "Key",
    units: { stretch: "%", strain: "%", limit: "% of limit", stress: "N/m", pressure: "Pa" },
    hint: {
      stretch: "How far the cloth is stretched round body, arm or leg.",
      strain: "How far the cloth is stretched in whichever direction it stretches most.",
      limit: "How near each spot is to the stretch at which this fabric's yarns lock: past it the fabric cannot give any more.",
      stress: "How hard the cloth is pulled: the largest tension in it, in newtons per metre of cloth.",
      pressure: "How hard the cloth presses on the body: its tension times how sharply it wraps round.",
    },
    clickToRead: "Click the cloth to read it there.",
    reading: "Here: stretched {stretch}% round, {strain}% at most, {limit}% of the fabric's limit, pulled {stress} N/m, pressing {pressure} Pa.",
    liveStretchOnly: "Live cloth shows stretch only: strain, stress, limit and pressure come with the finished drape.",
  },
  easeTable: {
    title: "Ease table",
    hint: "The garment's room over the body: girths from the draft (before points moved by hand), the body's from the avatar as built. The last column tapes the finished drape on the avatar.",
    level: "Where", body: "Body", garment: "Garment", ease: "Ease", share: "Ease %",
    levels: { bust: "Bust / chest", waist: "Waist", hip: "Hip", hem: "Hem (on the hip)", upperArm: "Upper arm", neck: "Neck" },
    draped: "Ease as draped",
    measuring: "Measuring the avatar…",
    close: "Close",
  },
};
