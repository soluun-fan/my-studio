"use client";

import dynamic from "next/dynamic";

/** The story's 3D canvas, loaded in the browser only (WebGL has no server side). */
const StoryCanvas = dynamic(() => import("./StoryScene"), { ssr: false });

export default StoryCanvas;
