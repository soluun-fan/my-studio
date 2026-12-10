"use client";

import dynamic from "next/dynamic";

const DeelDisplayCanvas = dynamic(() => import("./DeelDisplayScene"), { ssr: false });

export default DeelDisplayCanvas;
