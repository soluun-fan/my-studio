type DisplayTitleProps = {
  title: string;
  accent: string;
  as?: "h1" | "h2";
  id?: string;
  /** Put the italic accent on its own indented line. */
  stacked?: boolean;
  className?: string;
};

/** Landing headline: display serif, light, with the italic accent words in heritage red. */
export default function DisplayTitle({ title, accent, as: Tag = "h2", id, stacked, className = "" }: DisplayTitleProps) {
  return (
    <Tag id={id} className={`font-display font-light tracking-[-0.02em] text-balance text-ink ${className}`}>
      {title}{" "}
      <em className={`text-accent italic ${stacked ? "block pl-[0.9em]" : ""}`}>{accent}</em>
    </Tag>
  );
}
