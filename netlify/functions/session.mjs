import { isAuthed, json } from "./_lib/auth.mjs";

export default async (req) => json({ authed: isAuthed(req) });

export const config = { path: "/api/session" };
