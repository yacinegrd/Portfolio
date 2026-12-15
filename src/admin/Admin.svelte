<script>
  import { onMount } from "svelte";
  import { CATEGORIES } from "../data/categories.js";

  let state = "loading"; // loading | login | ready
  let password = "";
  let loginError = "";
  let busy = false;

  let projects = [];
  let sha = null;
  let selectedId = null;
  let dirty = false;
  let notice = "";
  let error = "";
  let uploading = false;

  $: selected = projects.find((p) => p.id === selectedId);
  $: published = projects.filter((p) => p.published).length;

  async function api(path, opts = {}) {
    const res = await fetch(path, { credentials: "same-origin", ...opts });
    const data = await res.json().catch(() => ({}));
    if (res.status === 401 && path !== "/api/login") state = "login";
    if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
    return data;
  }

  async function load() {
    const data = await api("/api/projects");
    projects = data.projects || [];
    sha = data.sha;
    selectedId = projects[0]?.id ?? null;
    dirty = false;
    state = "ready";
  }

  onMount(async () => {
    try {
      const { authed } = await api("/api/session");
      if (authed) await load();
      else state = "login";
    } catch (e) {
      state = "login";
      loginError = e.message;
    }
  });

  async function login() {
    busy = true;
    loginError = "";
    try {
      await api("/api/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ password }),
      });
      password = "";
      await load();
    } catch (e) {
      loginError = e.message;
    } finally {
      busy = false;
    }
  }

  async function logout() {
    await api("/api/logout", { method: "POST" }).catch(() => {});
    state = "login";
    projects = [];
  }

  function touch() {
    dirty = true;
    notice = "";
    projects = projects;
  }

  function move(i, dir) {
    const j = i + dir;
    if (j < 0 || j >= projects.length) return;
    [projects[i], projects[j]] = [projects[j], projects[i]];
    touch();
  }

  function slug(s) {
    return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
  }

  function addProject() {
    let id = "new-project";
    let n = 2;
    while (projects.some((p) => p.id === id)) id = `new-project-${n++}`;
    projects = [
      { id, title: "New project", type: "", category: "saas", url: "", cover: "", color: "#1A1A18", description: "", featured: false, published: false },
      ...projects,
    ];
    selectedId = id;
    touch();
  }

  function removeProject() {
    if (!selected) return;
    if (!confirm(`Delete "${selected.title}"? You can still recover it from git history.`)) return;
    projects = projects.filter((p) => p.id !== selectedId);
    selectedId = projects[0]?.id ?? null;
    touch();
  }

  function renameId() {
    // Only new projects get an id from their title; existing ids stay stable.
    if (!selected || !selected.id.startsWith("new-project")) return;
    const next = slug(selected.title) || selected.id;
    if (next !== selected.id && !projects.some((p) => p.id === next)) {
      selected.id = next;
      selectedId = next;
    }
    touch();
  }

  async function upload(e) {
    const file = e.target.files?.[0];
    if (!file || !selected) return;
    error = "";
    if (file.size > 2 * 1024 * 1024) {
      error = "Image must be under 2 MB.";
      return;
    }
    uploading = true;
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("name", selected.id);
      const { cover } = await api("/api/upload", { method: "POST", body: fd });
      selected.cover = cover;
      touch();
      notice = "Image uploaded. Save to publish it.";
    } catch (err) {
      error = err.message;
    } finally {
      uploading = false;
      e.target.value = "";
    }
  }

  async function save() {
    busy = true;
    error = "";
    notice = "";
    try {
      const data = await api("/api/projects", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ projects, sha }),
      });
      sha = data.sha;
      dirty = false;
      notice = "Saved. The site rebuilds in about a minute.";
    } catch (e) {
      error = e.message;
    } finally {
      busy = false;
    }
  }

</script>

<svelte:window on:beforeunload={(e) => { if (dirty) e.preventDefault(); }} />

{#if state === "loading"}
  <main class="center"><p class="mono faint">Loading…</p></main>
{:else if state === "login"}
  <main class="center">
    <form class="login" on:submit|preventDefault={login}>
      <img src="/GRD.svg" alt="GRD" width="56" />
      <h1>Admin</h1>
      <label>
        <span class="mono">Password</span>
        <input type="password" bind:value={password} autocomplete="current-password" required />
      </label>
      {#if loginError}<p class="err" role="alert">{loginError}</p>{/if}
      <button class="btn primary" disabled={busy || !password}>{busy ? "Signing in…" : "Sign in"}</button>
    </form>
  </main>
{:else}
  <div class="shell">
    <aside>
      <img src="/GRD.svg" alt="GRD" width="40" />
      <nav>
        <span class="nav active">Projects <em>{projects.length}</em></span>
        <a class="nav" href="/" target="_blank" rel="noopener">View live site ↗</a>
      </nav>
      <button class="nav out" on:click={logout}>Sign out</button>
    </aside>

    <main class="body">
      <header>
        <div>
          <p class="mono faint">{published} published · {projects.length - published} hidden</p>
          <h1>Projects</h1>
        </div>
        <div class="actions">
          {#if notice}<span class="ok mono" role="status">{notice}</span>{/if}
          {#if error}<span class="err" role="alert">{error}</span>{/if}
          <button class="btn" on:click={addProject}>New project</button>
          <button class="btn primary" on:click={save} disabled={busy || !dirty}>{busy ? "Saving…" : dirty ? "Save changes" : "Saved"}</button>
        </div>
      </header>

      <div class="grid">
        <table>
          <thead>
            <tr><th>Order</th><th>Project</th><th>Category</th><th>Featured</th><th>Status</th></tr>
          </thead>
          <tbody>
            {#each projects as p, i (p.id)}
              <tr class:sel={p.id === selectedId} on:click={() => (selectedId = p.id)}>
                <td class="order">
                  <button aria-label="Move up" disabled={i === 0} on:click|stopPropagation={() => move(i, -1)}>↑</button>
                  <button aria-label="Move down" disabled={i === projects.length - 1} on:click|stopPropagation={() => move(i, 1)}>↓</button>
                </td>
                <td>
                  <div class="proj">
                    <span class="thumb" style="background:{p.color}">{#if p.cover}<img src={p.cover} alt="" />{/if}</span>
                    <span><strong>{p.title}</strong><small>{p.type || "No type"}</small></span>
                  </div>
                </td>
                <td class="mono">{CATEGORIES.find((c) => c.id === p.category)?.label}</td>
                <td>
                  <button class="star" class:on={p.featured} aria-label="Featured" aria-pressed={p.featured} on:click|stopPropagation={() => { p.featured = !p.featured; touch(); }}>★</button>
                </td>
                <td><span class="pill" class:live={p.published}>{p.published ? "Published" : "Hidden"}</span></td>
              </tr>
            {/each}
          </tbody>
        </table>

        {#if selected}
          <section class="edit">
            <h2>Edit project</h2>
            <label><span class="mono">Title</span><input bind:value={selected.title} on:input={touch} on:blur={renameId} maxlength="120" /></label>
            <label><span class="mono">Link</span><input type="url" bind:value={selected.url} on:input={touch} placeholder="https://" /></label>
            <div class="two">
              <label><span class="mono">Type</span><input bind:value={selected.type} on:input={touch} placeholder="ERP module" maxlength="80" /></label>
              <label>
                <span class="mono">Category</span>
                <select bind:value={selected.category} on:change={touch}>
                  {#each CATEGORIES as c}<option value={c.id}>{c.label}</option>{/each}
                </select>
              </label>
            </div>
            <label><span class="mono">Description</span><textarea rows="3" bind:value={selected.description} on:input={touch} maxlength="1000"></textarea></label>
            <div class="two">
              <label>
                <span class="mono">Card colour</span>
                <span class="color"><input type="color" bind:value={selected.color} on:input={touch} /><code>{selected.color}</code></span>
              </label>
              <label>
                <span class="mono">Cover image</span>
                <input type="file" accept="image/png,image/jpeg,image/webp" on:change={upload} disabled={uploading} />
                <small class="faint">{uploading ? "Uploading…" : selected.cover || "PNG, JPG or WebP, under 2 MB"}</small>
              </label>
            </div>
            <div class="toggles">
              <label class="check"><input type="checkbox" bind:checked={selected.published} on:change={touch} /> Published</label>
              <label class="check"><input type="checkbox" bind:checked={selected.featured} on:change={touch} /> Featured</label>
            </div>
            <button class="btn danger" on:click={removeProject}>Delete project</button>
          </section>
        {/if}
      </div>
    </main>
  </div>
{/if}

<style lang="scss">
  .center { min-height: 100vh; display: grid; place-items: center; padding: 24px; }
  .faint { color: var(--faint); }
  .login {
    width: min(360px, 100%); display: grid; gap: 18px; padding: 32px;
    background: var(--panel); border: 1px solid var(--line); border-radius: 16px;
    h1 { font-family: var(--display); font-size: 32px; font-weight: 600; }
  }
  label { display: grid; gap: 8px; min-width: 0; }
  label > .mono { font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; color: var(--muted); }
  input:not([type="checkbox"]):not([type="color"]):not([type="file"]), select, textarea {
    box-sizing: border-box; min-width: 0;
    width: 100%; padding: 11px 12px; color: var(--paper); font: inherit; font-size: 14px;
    background: var(--ink); border: 1px solid var(--line); border-radius: 8px;
    &:focus { border-color: var(--signal); outline: none; }
  }
  input[type="file"] { font-size: 12px; color: var(--muted); width: 100%; }
  textarea { resize: vertical; }
  .btn {
    padding: 10px 16px; border-radius: 999px; font-size: 14px; font-weight: 500;
    border: 1px solid var(--line); color: var(--paper); background: transparent; cursor: pointer;
    &:hover:not(:disabled) { border-color: var(--paper); }
    &:disabled { opacity: 0.45; cursor: default; }
    &.primary { background: var(--signal); border-color: var(--signal); color: var(--ink); }
    &.danger { color: #ff8a6b; justify-self: start; }
  }
  .err { color: #ff8a6b; font-size: 13px; }
  .ok { color: var(--ok); font-size: 12px; }

  .shell { display: grid; grid-template-columns: 220px 1fr; min-height: 100vh; }
  aside {
    display: flex; flex-direction: column; gap: 32px; padding: 28px 18px;
    border-right: 1px solid var(--line); background: var(--panel);
    nav { display: grid; gap: 4px; flex: 1; align-content: start; }
  }
  .nav {
    display: flex; justify-content: space-between; padding: 10px 12px; border-radius: 8px;
    font-size: 14px; color: var(--muted); text-decoration: none; background: none; border: 0; text-align: left; cursor: pointer;
    &:hover { color: var(--paper); }
    &.active { background: var(--raised); color: var(--paper); }
    em { font-style: normal; font-family: var(--mono); font-size: 12px; color: var(--faint); }
  }
  .body { padding: 32px clamp(20px, 3vw, 40px); min-width: 0; }
  header {
    display: flex; flex-wrap: wrap; gap: 16px; justify-content: space-between; align-items: end; margin-bottom: 28px;
    p { font-size: 12px; margin-bottom: 6px; }
    h1 { font-family: var(--display); font-size: 40px; font-weight: 600; letter-spacing: -0.02em; }
  }
  .actions { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; }
  .grid { display: grid; grid-template-columns: minmax(0, 1fr) 360px; gap: 24px; align-items: start; }

  table { width: 100%; border-collapse: collapse; font-size: 14px; }
  th { text-align: left; font-family: var(--mono); font-size: 11px; font-weight: 400; letter-spacing: 0.08em; text-transform: uppercase; color: var(--faint); padding: 0 12px 12px; }
  td { padding: 12px; border-top: 1px solid var(--line-soft); vertical-align: middle; }
  tbody tr { cursor: pointer; &:hover { background: var(--panel); } &.sel { background: var(--raised); } }
  td.mono { font-size: 12px; color: var(--muted); }
  .order { white-space: nowrap; button {
    width: 26px; height: 26px; border-radius: 6px; border: 1px solid var(--line); background: none; color: var(--muted); cursor: pointer;
    &:disabled { opacity: 0.3; cursor: default; } &:hover:not(:disabled) { color: var(--paper); }
  } }
  .proj { display: flex; gap: 12px; align-items: center;
    strong { display: block; font-weight: 500; } small { color: var(--faint); font-size: 12px; } }
  .thumb { width: 56px; height: 38px; border-radius: 6px; overflow: hidden; flex: none;
    img { width: 100%; height: 100%; object-fit: cover; } }
  .star { background: none; border: 0; font-size: 18px; color: var(--faint); cursor: pointer; &.on { color: var(--signal); } }
  .pill { font-family: var(--mono); font-size: 11px; padding: 4px 8px; border-radius: 999px; border: 1px solid var(--line); color: var(--faint);
    &.live { color: var(--ok); border-color: rgba(158, 226, 184, 0.35); } }

  .edit {
    position: sticky; top: 24px; display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px; padding: 22px;
    background: var(--panel); border: 1px solid var(--line); border-radius: 14px;
    h2 { font-size: 16px; font-weight: 600; }
  }
  .two { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .color { display: flex; gap: 10px; align-items: center;
    input { width: 36px; height: 36px; border: 1px solid var(--line); border-radius: 8px; background: none; padding: 2px; }
    code { font-family: var(--mono); font-size: 12px; color: var(--muted); } }
  .toggles { display: flex; gap: 20px; }
  .check { display: flex; gap: 8px; align-items: center; font-size: 14px; accent-color: var(--signal); }

  @media (max-width: 1100px) { .grid { grid-template-columns: 1fr; } .edit { position: static; } }
  @media (max-width: 720px) {
    .shell { grid-template-columns: 1fr; }
    aside { flex-direction: row; align-items: center; gap: 12px; padding: 12px 16px; border-right: 0; border-bottom: 1px solid var(--line);
      nav { display: flex; } }
    th:nth-child(3), td:nth-child(3) { display: none; }
  }
</style>
