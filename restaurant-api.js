(() => {
  const config = window.restaurantConfig;
  function isPublicKey(key) {
    if (typeof key !== "string") return false;
    if (key.startsWith("sb_publishable_")) return true;
    const parts = key.split(".");
    if (parts.length !== 3) return false;
    try { return JSON.parse(atob(parts[1].replace(/-/g, "+").replace(/_/g, "/"))).role === "anon"; }
    catch { return false; }
  }
  const configured = Boolean(config?.url && isPublicKey(config?.publishableKey));
  const base = configured ? config.url.replace(/\/+$/, "") : "";
  const sessionKey = "baan-kiao-staff-session";

  async function request(path, body, token, method = "POST") {
    if (!configured) throw new Error("ยังไม่ได้ตั้งค่า Supabase หรือ API key ไม่ใช่ publishable/anon key");
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    let response;
    let text;
    try {
      const headers = { "Content-Type": "application/json", apikey: config.publishableKey };
      if (token) headers.Authorization = `Bearer ${token}`;
      response = await fetch(`${base}${path}`, {
        method,
        headers,
        body: JSON.stringify(body),
        signal: controller.signal,
      });
      text = await response.text();
    } finally { clearTimeout(timer); }
    const data = text ? JSON.parse(text) : null;
    if (!response.ok) {
      const error = new Error(data?.msg || data?.message || `HTTP ${response.status}`);
      error.code = data?.code;
      error.status = response.status;
      throw error;
    }
    return data;
  }

  async function token() {
    const raw = sessionStorage.getItem(sessionKey);
    if (!raw) throw new Error("กรุณาเข้าสู่ระบบพนักงาน");
    let session = JSON.parse(raw);
    if (session.expiresAt <= Date.now() + 30000) {
      const refreshed = await request("/auth/v1/token?grant_type=refresh_token", { refresh_token: session.refreshToken });
      session = {
        accessToken: refreshed.access_token,
        refreshToken: refreshed.refresh_token,
        expiresAt: Date.now() + refreshed.expires_in * 1000,
      };
      sessionStorage.setItem(sessionKey, JSON.stringify(session));
    }
    return session.accessToken;
  }

  window.restaurantAPI = {
    configured,
    async signIn(email, password) {
      const data = await request("/auth/v1/token?grant_type=password", { email, password });
      sessionStorage.setItem(sessionKey, JSON.stringify({
        accessToken: data.access_token,
        refreshToken: data.refresh_token,
        expiresAt: Date.now() + data.expires_in * 1000,
      }));
    },
    async updatePassword(accessToken, password) {
      return request("/auth/v1/user", { password }, accessToken, "PUT");
    },
    hasSession() { return Boolean(sessionStorage.getItem(sessionKey)); },
    async signOut() {
      const accessToken = await token();
      await request("/auth/v1/logout", {}, accessToken);
      sessionStorage.removeItem(sessionKey);
    },
    clearSession() { sessionStorage.removeItem(sessionKey); },
    async customer(name, args) { return request(`/rest/v1/rpc/${name}`, args); },
    async staff(name, args = {}) { return request(`/rest/v1/rpc/${name}`, args, await token()); },
  };
})();
