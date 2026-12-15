import { guard, json } from "./_lib/auth.mjs";
import { getFile, putFile } from "./_lib/github.mjs";

const PATH = "src/data/projects.json";
const CATEGORIES = new Set(["saas", "erp", "automation", "web", "tool", "store"]);

const str = (v, max) => typeof v === "string" && v.length <= max;

function clean(p) {
  if (!p || typeof p !== "object") return null;
  if (!str(p.id, 60) || !/^[a-z0-9-]+$/.test(p.id)) return null;
  if (!str(p.title, 120) || !p.title.trim()) return null;
  if (!str(p.type, 80)) return null;
  if (!CATEGORIES.has(p.category)) return null;
  if (!str(p.url, 300) || (p.url && !/^https?:\/\//.test(p.url))) return null;
  if (!str(p.cover, 200) || (p.cover && !/^\/work\/[a-z0-9._-]+$/i.test(p.cover))) return null;
  if (!str(p.color, 20) || (p.color && !/^#[0-9a-f]{3,8}$/i.test(p.color))) return null;
  if (!str(p.description ?? "", 1000)) return null;
  return {
    id: p.id,
    title: p.title.trim(),
    type: p.type.trim(),
    category: p.category,
    url: p.url,
    cover: p.cover,
    color: p.color,
    description: (p.description ?? "").trim(),
    featured: Boolean(p.featured),
    published: Boolean(p.published),
  };
}

export default async (req) => {
  if (req.method === "GET") {
    const denied = guard(req);
    if (denied) return denied;
    const file = await getFile(PATH);
    if (!file) return json({ projects: [], sha: null });
    return json({ ...JSON.parse(file.content.toString("utf8")), sha: file.sha });
  }

  if (req.method === "PUT") {
    const denied = guard(req, { write: true });
    if (denied) return denied;
    let body;
    try {
      body = await req.json();
    } catch {
      return json({ error: "Bad request" }, 400);
    }
    if (!Array.isArray(body.projects) || body.projects.length > 100) return json({ error: "Bad project list" }, 400);
    const projects = body.projects.map(clean);
    const bad = projects.findIndex((p) => !p);
    if (bad !== -1) return json({ error: `Project ${bad + 1} has an invalid field` }, 400);
    if (new Set(projects.map((p) => p.id)).size !== projects.length) return json({ error: "Two projects share an id" }, 400);

    const content = Buffer.from(JSON.stringify({ projects }, null, 2) + "\n");
    try {
      const out = await putFile(PATH, content, "content: update projects from admin", body.sha);
      return json({ ok: true, sha: out.sha });
    } catch (e) {
      return json({ error: e.message }, e.status || 500);
    }
  }

  return json({ error: "Method not allowed" }, 405);
};

export const config = { path: "/api/projects" };
