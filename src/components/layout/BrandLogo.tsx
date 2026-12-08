import Image from "next/image";

/** The Uran round logo (pink disc with the U and pin). Size is set by the `className` (e.g. `size-7`). */
export default function BrandLogo({ className = "size-7" }: { className?: string }) {
  return <Image src="/logo.jpg" alt="" width={96} height={96} className={`shrink-0 rounded-full ${className}`} />;
}
