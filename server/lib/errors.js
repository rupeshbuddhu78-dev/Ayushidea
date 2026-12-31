// An error whose message is meant for the person using the website.
export class HttpError extends Error { constructor(status, message) { super(message); this.status = status; } }
export const bad = (m) => new HttpError(400, m);
export const notFound = (what) => new HttpError(404, `${what} not found`);
