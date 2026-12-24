/** One message left on the home page; `contact` is an email or phone number, only when the person gave one. */
export type FeedbackMessage = { id: string; message: string; contact: string | null; createdAt: Date };
