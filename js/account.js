(() => {
  const API = window.KT_AUTH_CONFIG && window.KT_AUTH_CONFIG.API_URL;
  const token = localStorage.getItem("kt_customer_token");
  const status = document.getElementById("status");
  const profile = document.getElementById("profile");

  async function call(action, fields) {
    const res = await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(Object.assign({ action }, fields || {}))
    });
    return res.json();
  }
  function row(label, value) {
    const div = document.createElement("div");
    div.className = "profile-row";
    const a = document.createElement("span");
    const b = document.createElement("strong");
    a.textContent = label;
    b.textContent = value || "—";
    div.append(a, b);
    profile.appendChild(div);
  }
  async function init() {
    if (!API || !token) { window.location.href = "login.html"; return; }
    try {
      const result = await call("validate_session", { token });
      if (!result.ok) throw new Error(result.message || "Session expired.");
      const u = result.user;
      document.getElementById("welcome").textContent = "Welcome, " + u.name;
      row("Customer type", u.customerType);
      row("Name", u.name);
      row("Email", u.email);
      row("Mobile", u.mobile);
      row("Business", u.business);
      row("GSTIN", u.gst);
      status.textContent = "Your account session is active.";
    } catch (e) {
      localStorage.removeItem("kt_customer_token");
      localStorage.removeItem("kt_customer_user");
      status.textContent = e.message;
      setTimeout(() => window.location.href = "login.html", 1400);
    }
  }
  document.getElementById("logout").addEventListener("click", async () => {
    try { if (API && token) await call("logout", { token }); } catch (_) {}
    localStorage.removeItem("kt_customer_token");
    localStorage.removeItem("kt_customer_user");
    window.location.href = "login.html";
  });
  init();
})();
