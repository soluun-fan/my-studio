type SectionHeadingProps = { eyebrow?: string; title: string; lead?: string; align?: "left" | "center" };

/** Shared heading for every landing section: small rose eyebrow, title, lead. */
export default function SectionHeading({ eyebrow, title, lead, align = "left" }: SectionHeadingProps) {
  const centered = align === "center";
  return (
    <div className={centered ? "mx-auto max-w-[40rem] text-center" : "max-w-[40rem]"}>
      {eyebrow && <p className="text-[12px] font-semibold tracking-[0.12em] text-accent-strong uppercase">{eyebrow}</p>}
      <h2 className="mt-2 text-[30px] leading-tight font-semibold tracking-[-0.025em] text-balance sm:text-[36px]">{title}</h2>
      {lead && <p className="mt-3 text-[15.5px] leading-relaxed text-pretty text-ink-2">{lead}</p>}
    </div>
  );
}
