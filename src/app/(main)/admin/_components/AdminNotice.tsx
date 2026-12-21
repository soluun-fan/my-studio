/** A plain message in place of the member figures, e.g. when Clerk did not answer. */
export default function AdminNotice({ message }: { message: string }) {
  return <p className="rounded-lg border border-warn/40 bg-warn/10 px-4 py-3 text-[13px] text-ink">{message}</p>;
}
