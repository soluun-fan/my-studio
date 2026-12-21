/**
 * A drape that went past the longest time a visitor is kept waiting (`DrapeWorkerPool`), told apart from one that broke so the
 * studio can say "took too long, try a coarser quality" in place of "could not fit". Thrown on the server and again in the browser.
 */
export class DrapeTooLongError extends Error {
  constructor() {
    super("The drape took too long");
    this.name = "DrapeTooLongError";
  }
}
