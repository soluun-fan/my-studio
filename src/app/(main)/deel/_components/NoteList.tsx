type NoteListProps = { title: string; items: string[]; ordered?: boolean; note?: string };

/** A titled list of steps or notes under the pattern preview. */
export default function NoteList({ title, items, ordered = false, note }: NoteListProps) {
  const List = ordered ? "ol" : "ul";
  return (
    <section>
      <h3 className="text-[15px] font-semibold text-ink">{title}</h3>
      <List className={`mt-2 space-y-2 pl-5 text-[14px] leading-relaxed text-ink-2 ${ordered ? "list-decimal" : "list-disc"} marker:text-gold-ink`}>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </List>
      {note && <p className="mt-2 text-[12.5px] text-ink-3">{note}</p>}
    </section>
  );
}
