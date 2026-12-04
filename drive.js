// Simpan data ke Google Drive pengguna sendiri (skop drive.file: app hanya nampak fail yang ia cipta).
// Fail: "Data Follow Up Customer" (JSON). Token akses (skop drive.file, tamat 1 jam) disimpan dalam peranti supaya
// app tidak minta sambung semula setiap kali dibuka; ia dipadam bila tamat atau bila Google Drive diputuskan.
(function () {
  const SCOPE = "https://www.googleapis.com/auth/drive.file https://www.googleapis.com/auth/userinfo.email";
  const API = "https://www.googleapis.com/drive/v3/files";
  const UP = "https://www.googleapis.com/upload/drive/v3/files";
  const TK = "fuc.tok";
  let token = null, expiry = 0, client = null, clientFor = "", pending = null;
  try { const s = JSON.parse(localStorage.getItem(TK) || "null"); if (s && s.token && Date.now() < s.expiry - 60000) { token = s.token; expiry = s.expiry; } } catch (e) {}
  const keep = () => { try { token ? localStorage.setItem(TK, JSON.stringify({ token, expiry })) : localStorage.removeItem(TK); } catch (e) {} };

  const clientId = () => ((window.FUC_CONFIG || {}).googleClientId || "").trim();
  const fileName = () => (window.FUC_CONFIG || {}).driveFileName || "Data Follow Up Customer";

  function gisReady() {
    return new Promise((res, rej) => {
      let n = 0;
      (function wait() {
        if (window.google && google.accounts && google.accounts.oauth2) return res();
        if (++n > 100) return rej(new Error("Google sign-in tidak dapat dimuat"));
        setTimeout(wait, 100);
      })();
    });
  }

  // interactive: pilih akaun. Tanpa interactive (hint = emel): sambung semula senyap, tetingkap Google tutup sendiri.
  async function getToken(interactive, hint) {
    if (token && Date.now() < expiry - 60000) return token;
    const id = clientId();
    if (!id) throw new Error("NO_CLIENT_ID");
    await gisReady();
    if (!client || clientFor !== id) {
      client = google.accounts.oauth2.initTokenClient({
        client_id: id, scope: SCOPE,
        callback: r => {
          const p = pending; pending = null;
          if (!p) return;
          if (r.error) return p.rej(new Error(r.error));
          token = r.access_token; expiry = Date.now() + (r.expires_in || 3600) * 1000; keep(); p.res(token);
        },
        error_callback: e => { const p = pending; pending = null; if (p) p.rej(new Error(e.type || "popup_failed")); }
      });
      clientFor = id;
    }
    return new Promise((res, rej) => {
      pending = { res, rej };
      client.requestAccessToken(interactive ? { prompt: "select_account" } : { prompt: "", ...(hint ? { login_hint: hint, hint } : {}) });
    });
  }

  async function api(url, opt = {}) {
    const t = await getToken(false);
    const r = await fetch(url, { ...opt, headers: { Authorization: "Bearer " + t, ...(opt.headers || {}) } });
    if (r.status === 401) { token = null; expiry = 0; keep(); throw new Error("AUTH_EXPIRED"); }
    if (!r.ok) throw new Error("Drive " + r.status + ": " + (await r.text()).slice(0, 200));
    return r;
  }

  async function findFile() {
    const q = encodeURIComponent(`name='${fileName().replace(/'/g, "\\'")}' and trashed=false`);
    const r = await api(`${API}?q=${q}&spaces=drive&fields=files(id,name,modifiedTime)&orderBy=modifiedTime desc`);
    const j = await r.json();
    return j.files && j.files[0];
  }

  // Semua fail data dengan nama ini (phone lain mungkin pernah cipta fail sendiri).
  async function findFiles() {
    const q = encodeURIComponent(`name='${fileName().replace(/'/g, "\\'")}' and trashed=false`);
    const r = await api(`${API}?q=${q}&spaces=drive&fields=files(id,name,modifiedTime)&orderBy=modifiedTime desc&pageSize=50`);
    return (await r.json()).files || [];
  }

  // Salinan sandaran dalam Drive sebelum phone baru mula sync (nama lain, jadi tidak dibaca sebagai data utama).
  async function copy(id, name) {
    const r = await api(`${API}/${id}/copy?fields=id`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, description: "Sandaran automatik Follow Up Cust" }) });
    return r.json();
  }

  // Status fail: dalam Trash atau tidak (fail dalam Trash masih boleh dibaca ikut id, jadi kena semak).
  async function meta(id) {
    const r = await api(`${API}/${id}?fields=id,trashed`);
    return r.json();
  }

  async function read(id) {
    const r = await api(`${API}/${id}?alt=media`);
    const txt = await r.text();
    try { return JSON.parse(txt); } catch { return null; }
  }

  async function create(data) {
    const meta = { name: fileName(), mimeType: "application/json", description: "Data Follow Up Cust app" };
    const b = "fucb" + Math.random().toString(36).slice(2);
    const body = `--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n--${b}\r\nContent-Type: application/json\r\n\r\n${JSON.stringify(data)}\r\n--${b}--`;
    const r = await api(`${UP}?uploadType=multipart&fields=id,modifiedTime`, {
      method: "POST", headers: { "Content-Type": "multipart/related; boundary=" + b }, body
    });
    return r.json();
  }

  async function update(id, data) {
    const r = await api(`${UP}/${id}?uploadType=media&fields=id,modifiedTime`, {
      method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data)
    });
    return r.json();
  }

  async function email() {
    try {
      const r = await api("https://www.googleapis.com/oauth2/v3/userinfo");
      return (await r.json()).email || "";
    } catch { return ""; }
  }

  function signOut() {
    if (token && window.google && google.accounts) google.accounts.oauth2.revoke(token, () => {});
    token = null; expiry = 0; keep();
  }

  window.Drive = { clientId, fileName, getToken, findFile, findFiles, copy, meta, read, create, update, email, signOut,
    hasToken: () => !!token && Date.now() < expiry - 60000 };
})();
