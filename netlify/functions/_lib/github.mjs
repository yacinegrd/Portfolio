const API = "https://api.github.com";

function cfg() {
  const token = process.env.GITHUB_TOKEN;
  const repo = process.env.GITHUB_REPO;
  const branch = process.env.GITHUB_BRANCH || "main";
  if (!token || !repo) throw new Error("GITHUB_TOKEN and GITHUB_REPO must be set");
  return { token, repo, branch };
}

function headers(token) {
  return {
    authorization: `Bearer ${token}`,
    accept: "application/vnd.github+json",
    "x-github-api-version": "2022-11-28",
    "user-agent": "portfolio-admin",
  };
}

export async function getFile(path) {
  const { token, repo, branch } = cfg();
  const res = await fetch(`${API}/repos/${repo}/contents/${path}?ref=${encodeURIComponent(branch)}`, {
    headers: headers(token),
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`GitHub read failed (${res.status})`);
  const data = await res.json();
  return { sha: data.sha, content: Buffer.from(data.content, "base64") };
}

export async function putFile(path, contentBuffer, message, sha) {
  const { token, repo, branch } = cfg();
  const body = { message, content: contentBuffer.toString("base64"), branch };
  if (sha) body.sha = sha;
  const res = await fetch(`${API}/repos/${repo}/contents/${path}`, {
    method: "PUT",
    headers: { ...headers(token), "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  if (res.status === 409 || res.status === 422) {
    const err = new Error("The file changed since you loaded it. Reload and try again.");
    err.status = 409;
    throw err;
  }
  if (!res.ok) throw new Error(`GitHub write failed (${res.status})`);
  const data = await res.json();
  return { sha: data.content.sha, commit: data.commit.sha };
}
