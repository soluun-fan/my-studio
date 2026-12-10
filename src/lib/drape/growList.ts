/** A list with room for `needed` numbers: the same one while it is long enough, otherwise a copy twice that length. */
export function growList(list: Int32Array, needed: number): Int32Array {
  if (list.length >= needed) return list;
  const longer = new Int32Array(needed * 2);
  longer.set(list);
  return longer;
}
