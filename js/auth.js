(() => {
  "use strict";
  const API = window.KT_AUTH_CONFIG && window.KT_AUTH_CONFIG.API_URL;
  const $ = id => document.getElementById(id);
  const message = $("message");
  let busy = false;

  function showMessage(text, type) {
    message.textContent = text;
    message.className = "message show " + (type || "success");
  }
  function setBusy(button, value, text) {
    button.disabled = value;
    if (value) { button.dataset.originalText = button.textContent; button.textContent = text || "Please wait..."; }
    else if (button.dataset.originalText) { button.textContent = button.dataset.originalText; }
  }
  async function api(action, fields) {
    if (!API || API.includes("PASTE_YOUR")) throw new Error("Website setup is incomplete: add your Apps Script Web App URL in js/auth-config.js.");
    const response = await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(Object.assign({ action }, fields || {}))
    });
    if (!response.ok) throw new Error("Server connection failed. Please try again.");
    return response.json();
  }
  function saveSession(data) {
    if (!data || !data.token || !data.user) throw new Error("The server did not return a valid login session.");
    localStorage.setItem("kt_customer_token", data.token);
    localStorage.setItem("kt_customer_user", JSON.stringify(data.user));
    window.location.href = "account.html";
  }
  function switchPanel(name) {
    document.querySelectorAll(".tab").forEach(b => b.classList.toggle("active", b.dataset.panel === name));
    document.querySelectorAll(".panel").forEach(p => p.classList.toggle("active", p.id === name));
    message.className = "message";
  }
  document.querySelectorAll(".tab").forEach(b => b.addEventListener("click", () => switchPanel(b.dataset.panel)));

  $("customerType").addEventListener("change", () => {
    $("businessFields").classList.toggle("hidden", $("customerType").value !== "B2B");
  });

  $("passwordLogin").addEventListener("click", async e => {
    const btn = e.currentTarget;
    try {
      setBusy(btn, true);
      const result = await api("signin_password", {
        email: $("loginEmail").value, password: $("loginPassword").value
      });
      if (!result.ok) throw new Error(result.message);
      saveSession(result);
    } catch (err) { showMessage(err.message, "error"); }
    finally { setBusy(btn, false); }
  });

  $("sendLoginOtp").addEventListener("click", async e => {
    const btn = e.currentTarget;
    try {
      setBusy(btn, true);
      const result = await api("request_login_otp", { email: $("loginEmail").value });
      if (!result.ok) throw new Error(result.message);
      $("loginOtpBox").classList.remove("hidden");
      showMessage(result.message, "success");
    } catch (err) { showMessage(err.message, "error"); }
    finally { setBusy(btn, false); }
  });

  $("verifyLoginOtp").addEventListener("click", async e => {
    const btn = e.currentTarget;
    try {
      setBusy(btn, true);
      const result = await api("verify_login_otp", {
        email: $("loginEmail").value, otp: $("loginOtp").value
      });
      if (!result.ok) throw new Error(result.message);
      saveSession(result);
    } catch (err) { showMessage(err.message, "error"); }
    finally { setBusy(btn, false); }
  });

  $("sendSignupOtp").addEventListener("click", async e => {
    const btn = e.currentTarget;
    try {
      setBusy(btn, true);
      const result = await api("request_signup_otp", {
        name: $("fullName").value,
        email: $("signupEmail").value,
        mobile: $("mobile").value,
        customerType: $("customerType").value,
        business: $("business").value,
        gst: $("gst").value,
        password: $("signupPassword").value
      });
      if (!result.ok) throw new Error(result.message);
      $("signupOtpBox").classList.remove("hidden");
      showMessage(result.message, "success");
    } catch (err) { showMessage(err.message, "error"); }
    finally { setBusy(btn, false); }
  });

  $("verifySignupOtp").addEventListener("click", async e => {
    const btn = e.currentTarget;
    try {
      setBusy(btn, true);
      const result = await api("verify_signup", {
        email: $("signupEmail").value, otp: $("signupOtp").value
      });
      if (!result.ok) throw new Error(result.message);
      saveSession(result);
    } catch (err) { showMessage(err.message, "error"); }
    finally { setBusy(btn, false); }
  });

  // If a token is already present, check it before showing the login page.
  const existing = localStorage.getItem("kt_customer_token");
  if (existing) {
    api("validate_session", { token: existing })
      .then(r => { if (r.ok) window.location.href = "account.html"; })
      .catch(() => {});
  }
})();
