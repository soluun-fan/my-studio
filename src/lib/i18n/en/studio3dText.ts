/** Words of the studio's 3D tools: fit maps and what later 3D features add. */
export const studio3dText = {
  fitMap: {
    title: "Fit map",
    maps: { stretch: "Stretch", limit: "Fabric limit", pressure: "Pressure" },
    low: { stretch: "0%", limit: "0%", pressure: "0 Pa" },
    high: { stretch: "10% or more", limit: "At the limit", pressure: "500 Pa or more" },
    hint: {
      stretch: "How far the cloth is stretched round body, arm or leg.",
      limit: "How near each spot is to the stretch at which this fabric's yarns lock: past it the fabric cannot give any more.",
      pressure: "How hard the cloth presses on the body: its tension times how sharply it wraps round.",
    },
    clickToRead: "Click the cloth to read it there.",
    reading: "Here: stretched {stretch}%, {limit}% of the fabric's limit, pressing {pressure} Pa.",
    liveStretchOnly: "Live cloth shows stretch only.",
  },
  download: {
    save: "Save",
    label: "3D file (.glb)",
    hint: "The draped garment as a .glb file, for Blender and other 3D programs.",
    obj: "3D file (.obj)",
    objHint: "The draped garment as .obj with its colours (.mtl), for almost any 3D program.",
    picture: "Picture",
    pictureHint: "This view of the garment as a .png picture.",
    turntable: "Turntable",
    turntableHint: "A 6-second video of the garment going once round.",
    filming: "Filming…",
    failed: "Could not save the file. Try again.",
  },
};
