// Simpan data ke Google Drive pengguna sendiri (skop drive.file: app hanya nampak fail yang ia cipta).
// Fail: "Data Follow Up Customer" (JSON). Token akses (skop drive.file, tamat 1 jam) disimpan dalam peranti supaya
// app tidak minta sambung semula setiap kali dibuka; ia dipadam bila tamat atau bila Google Drive diputuskan.
// Dengan config.tokenServer, app juga simpan kunci kekal (refresh token) dan minta token baru senyap tanpa tetingkap Google.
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
  // Wan 5 Dec: semua fail app disimpan dalam satu folder Drive bernama ini.
  const folderName = () => (window.FUC_CONFIG || {}).driveFolderName || "App Follow Up Customer - Wan Jasni";
  let folderId = "";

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

  // ---- Kunci kekal (refresh token) melalui pelayan token sendiri (Cloudflare Worker, lihat worker/BACA-SAYA.md) ----
  // Refresh token disimpan dalam peranti ini sahaja; client secret kekal di Worker, tidak dalam app.
  // Tanpa config.tokenServer, atau jika Worker gagal, app guna cara lama (token 1 jam).
  const RT = "fuc.rt";
  // Worker tidak dapat dicapai (cth router/ISP sekat workers.dev, Wan 4 Dec: DNS router beri 127.0.0.1): guna cara lama
  // selama 10 minit, kemudian cuba Worker semula. Kunci kekal dalam peranti tidak dibuang.
  let rt = "", refreshing = null, badUntil = 0;
  try { rt = localStorage.getItem(RT) || ""; } catch (e) {}
  const keepRt = () => { try { rt ? localStorage.setItem(RT, rt) : localStorage.removeItem(RT); } catch (e) {} };
  const server = () => Date.now() < badUntil ? "" : ((window.FUC_CONFIG || {}).tokenServer || "").trim().replace(/\/+$/, "");
  const markBad = () => { badUntil = Date.now() + 10 * 60000; };
  const setTok = (a, s) => { token = a; expiry = Date.now() + (s || 3600) * 1000; keep(); };
  async function post(path, body) {
    const r = await fetch(server() + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    let j = {}; try { j = await r.json(); } catch (e) {}
    if (!r.ok) throw new Error(j.error || "SERVER_" + r.status);
    return j;
  }
  function refresh() {
    if (!refreshing) refreshing = post("/refresh", { refresh_token: rt })
      .then(j => { setTok(j.access_token, j.expires_in); return token; })
      .catch(e => { if (e.message === "invalid_grant") { rt = ""; keepRt(); } throw e; })
      .finally(() => { refreshing = null; });
    return refreshing;
  }
  // Tetingkap Google sekali (persetujuan) -> kod -> Worker tukar kepada token akses + kunci kekal.
  function codeGrant(id, hint) {
    return new Promise((res, rej) => {
      const c = google.accounts.oauth2.initCodeClient({
        client_id: id, scope: SCOPE, ux_mode: "popup", prompt: "consent", select_account: !hint,
        ...(hint ? { login_hint: hint } : {}),
        callback: async r => {
          if (r.error) return rej(new Error(r.error));
          try {
            const j = await post("/exchange", { code: r.code });
            if (j.refresh_token) { rt = j.refresh_token; keepRt(); }
            setTok(j.access_token, j.expires_in); res(token);
          } catch (e) { if (e.message !== "invalid_grant" && e.message !== "missing_code") markBad(); rej(e); }
        },
        error_callback: e => rej(new Error(e.type || "popup_failed"))
      });
      c.requestCode();
    });
  }

  // interactive: pilih akaun. Tanpa interactive (hint = emel): sambung semula senyap, tetingkap Google tutup sendiri.
  // grant: boleh buka tetingkap persetujuan untuk dapat kunci kekal (hanya bila pengguna tekan butang).
  async function getToken(interactive, hint, grant) {
    if (token && Date.now() < expiry - 60000) return token;
    if (rt && server()) {
      try { return await refresh(); }
      catch (e) { if (e.message !== "invalid_grant") markBad(); } // Worker tidak dapat dihubungi: terus ke cara lama
    }
    const id = clientId();
    if (!id) throw new Error("NO_CLIENT_ID");
    await gisReady();
    if (server() && (interactive || grant)) {
      try { return await codeGrant(id, interactive ? "" : hint); }
      catch (e) { if (server()) throw e; } // Worker gagal (ditanda rosak): terus ke cara lama, bukan berhenti dengan ralat
    }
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

  // Folder app dalam Drive: cari (yang app ini cipta sendiri, skop drive.file), jika tiada cipta baru.
  async function folder() {
    if (folderId) return folderId;
    const q = encodeURIComponent(`name='${folderName().replace(/'/g, "\'")}' and mimeType='application/vnd.google-apps.folder' and trashed=false`);
    const j = await (await api(`${API}?q=${q}&spaces=drive&fields=files(id)&orderBy=createdTime&pageSize=5`)).json();
    if (j.files && j.files[0]) return (folderId = j.files[0].id);
    const r = await api(`${API}?fields=id`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: folderName(), mimeType: "application/vnd.google-apps.folder", description: "Fail app Follow Up Cust" }) });
    return (folderId = (await r.json()).id);
  }

  // Untuk fail baharu: jika folder gagal dicipta, fail tetap disimpan (di akar Drive) dan dipindah pada sync seterusnya.
  const parentsOrNone = () => folder().then(f => [f], () => undefined);

  // Pastikan fail berada dalam folder app (pindah fail lama dari akar Drive; tiada yang dipadam).
  async function toFolder(id) {
    const f = await folder();
    const m = await (await api(`${API}/${id}?fields=id,parents`)).json();
    const parents = m.parents || [];
    if (parents.includes(f)) return false;
    const rm = parents.length ? "&removeParents=" + encodeURIComponent(parents.join(",")) : "";
    await api(`${API}/${id}?addParents=${encodeURIComponent(f)}${rm}&fields=id`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: "{}" });
    return true;
  }

  /* Wan 8 Dec 2026: SEMUA fail sync (SA Hub, VSO Order, Follow Up Cust) dalam SATU folder Drive "SA Hub Data".
     Sekali setiap kali app dibuka: fail dalam folder lama dipindah ke folder ini (id fail sama, tiada yang dipadam;
     fail dicari ikut nama di seluruh Drive, jadi sync tidak terjejas). Folder lama yang kosong dibiarkan, tidak dibuang. */
  var OLD_FOLDERS = ["App SA Hub", "App VSO Order - Wan Jasni", "App Follow Up Customer - Wan Jasni"];
  var gathering = null;
  function gatherOld() {
    if (gathering) return gathering;
    var esc = function (s) { return String(s).split("'").join("\\'"); };
    var js = function (r) { return r.json(); };
    var names = OLD_FOLDERS.filter(function (n) { return n !== folderName(); });
    if (!names.length) return Promise.resolve(0);
    var moved = 0;
    gathering = folder().then(function (dest) {
      var qs = encodeURIComponent("(" + names.map(function (n) { return "name='" + esc(n) + "'"; }).join(" or ") +
        ") and mimeType='application/vnd.google-apps.folder' and trashed=false");
      return api(API + "?q=" + qs + "&spaces=drive&fields=files(id)&pageSize=20").then(js).then(function (j) {
        /* also app files left at the top of My Drive (made before the apps had a folder) */
        return (j.files || []).concat([{ id: "root" }]).reduce(function (p, old) {
          return p.then(function () {
            var cq = encodeURIComponent("'" + old.id + "' in parents and trashed=false" + (old.id !== "root" ? "" :
              " and mimeType != 'application/vnd.google-apps.folder' and (name contains 'Data SA Hub' or name contains 'Data VSO Order' or name contains 'Data Follow Up Customer')"));
            return api(API + "?q=" + cq + "&spaces=drive&fields=files(id,parents)&pageSize=500").then(js).then(function (k) {
              return (k.files || []).filter(function (f) { return f.id !== dest; }).reduce(function (p2, f) {
                return p2.then(function () {
                  return api(API + "/" + f.id + "?addParents=" + encodeURIComponent(dest) + "&removeParents=" + encodeURIComponent((f.parents || [old.id]).join(",")) + "&fields=id",
                    { method: "PATCH", headers: { "Content-Type": "application/json" }, body: "{}" }).then(function () { moved++; });
                });
              }, Promise.resolve());
            });
          });
        }, Promise.resolve());
      });
    }).then(function () { return moved; }, function (e) { gathering = null; if (e && e.message === "AUTH_EXPIRED") throw e; return moved; });
    return gathering;
  }

  // Semua fail data dengan nama ini (phone lain mungkin pernah cipta fail sendiri).
  async function findFiles() {
    gatherOld().catch(() => {});
    const q = encodeURIComponent(`name='${fileName().replace(/'/g, "\\'")}' and trashed=false`);
    const r = await api(`${API}?q=${q}&spaces=drive&fields=files(id,name,modifiedTime)&orderBy=modifiedTime desc&pageSize=50`);
    return (await r.json()).files || [];
  }

  // Salinan sandaran dalam Drive sebelum phone baru mula sync (nama lain, jadi tidak dibaca sebagai data utama).
  async function copy(id, name) {
    const parents = await parentsOrNone();
    const r = await api(`${API}/${id}/copy?fields=id`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, parents, description: "Sandaran automatik Follow Up Cust" }) });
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
    const meta = { name: fileName(), mimeType: "application/json", description: "Data Follow Up Cust app", parents: await parentsOrNone() };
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

  // ---- Salinan V.O.C customer (Wan 28 Dis): folder berasingan dalam Drive, dicipta jika belum ada ----
  // Skop drive.file hanya nampak folder/fail yang app ini cipta sendiri. Folder dengan nama sama yang dicipta manual TIDAK kelihatan kepada app.
  const docFolderName = () => (window.FUC_CONFIG || {}).vocFolderName || "Follow Up Customer App";
  let docFolderId = "";
  async function docFolder() {
    if (docFolderId) return docFolderId;
    const q = encodeURIComponent(`name='${docFolderName().replace(/'/g, "\\'")}' and mimeType='application/vnd.google-apps.folder' and trashed=false`);
    const j = await (await api(`${API}?q=${q}&spaces=drive&fields=files(id)&orderBy=createdTime&pageSize=5`)).json();
    if (j.files && j.files[0]) return (docFolderId = j.files[0].id);
    const r = await api(`${API}?fields=id`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: docFolderName(), mimeType: "application/vnd.google-apps.folder", description: "Salinan V.O.C customer (app Follow Up Cust)" }) });
    return (docFolderId = (await r.json()).id);
  }
  // Muat naik satu fail (maks ±5 MB, kaedah multipart) ke folder V.O.C.
  async function upload(name, blob, mime) {
    const parent = await docFolder();
    const meta = { name, mimeType: mime, parents: [parent], description: "V.O.C customer (app Follow Up Cust)" };
    const b = "fucb" + Math.random().toString(36).slice(2);
    const body = new Blob([`--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n--${b}\r\nContent-Type: ${mime}\r\n\r\n`, blob, `\r\n--${b}--`]);
    const r = await api(`${UP}?uploadType=multipart&fields=id,name`, { method: "POST", headers: { "Content-Type": "multipart/related; boundary=" + b }, body });
    return r.json();
  }
  async function download(id) { return (await api(`${API}/${id}?alt=media`)).blob(); }

  async function email() {
    try {
      const r = await api("https://www.googleapis.com/oauth2/v3/userinfo");
      return (await r.json()).email || "";
    } catch { return ""; }
  }

  function signOut() {
    if (rt && server()) post("/revoke", { token: rt }).catch(() => {});
    else if (token && window.google && google.accounts) google.accounts.oauth2.revoke(token, () => {});
    token = null; expiry = 0; keep(); rt = ""; keepRt();
  }

  const hasToken = () => !!token && Date.now() < expiry - 60000;
  const canRefresh = () => !!rt && !!server();
  // Butang "Aktifkan kunci kekal": phone yang sudah bersambung (token 1 jam) terus dapat kunci kekal.
  async function grantKey(hint) {
    const id = clientId();
    if (!id) throw new Error("NO_CLIENT_ID");
    await gisReady();
    return codeGrant(id, hint);
  }
  window.Drive = { clientId, fileName, folderName, folder, toFolder, getToken, findFile, findFiles, copy, meta, read, create, update, email, signOut, docFolder, upload, download,
    hasToken, canRefresh, grantKey, hasServer: () => !!server(), connected: () => hasToken() || canRefresh() };
})();
