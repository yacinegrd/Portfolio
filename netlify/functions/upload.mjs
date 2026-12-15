import { guard, json } from "./_lib/auth.mjs";
import { putFile } from "./_lib/github.mjs";

const MAX = 2 * 1024 * 1024;
const TYPES = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp" };

// Check magic bytes so a renamed file can't slip through.
function sniff(buf) {
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return "image/png";
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg";
  if (buf.slice(0, 4).toString() === "RIFF" && buf.slice(8, 12).toString() === "WEBP") return "image/webp";
  return null;
}

export default async (req) => {
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  const denied = guard(req, { write: true });
  if (denied) return denied;

  const form = await req.formData();
  const file = form.get("file");
  const name = String(form.get("name") || "cover");
  if (!file || typeof file === "string") return json({ error: "No file" }, 400);
  if (file.size > MAX) return json({ error: "Image must be under 2 MB" }, 413);

  const buf = Buffer.from(await file.arrayBuffer());
  const type = sniff(buf);
  if (!type) return json({ error: "Use a PNG, JPG or WebP image" }, 415);

  const base = name.toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 50) || "cover";
  const path = `public/work/${base}-${Date.now().toString(36)}.${TYPES[type]}`;
  try {
    await putFile(path, buf, `content: upload cover ${path.split("/").pop()}`);
  } catch (e) {
    return json({ error: e.message }, e.status || 500);
  }
  return json({ ok: true, cover: path.replace(/^public/, "") });
};

export const config = { path: "/api/upload" };
