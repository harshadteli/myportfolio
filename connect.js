const GAS_CONFIG = {
  WEB_APP_URL: "https://script.google.com/macros/s/AKfycbwzleF6UixAYbGgzwsK4AdJ9OJTmigy4RLyxKYWKPG8-QcvSw4ETSS4cpc5NGbk2zMxKQ/exec",
  TIMEOUT_MS: 15000
};

let pendingBackendRequests = 0;
let loadingOverlayTimer = null;

function getBackendLoadingOverlay() {
  let overlay = document.getElementById("backendLoadingOverlay");
  if (overlay) return overlay;

  overlay = document.createElement("div");
  overlay.id = "backendLoadingOverlay";
  overlay.className = "backend-loading-overlay";
  overlay.popover = "manual";
  overlay.setAttribute("role", "status");
  overlay.setAttribute("aria-live", "polite");
  overlay.innerHTML = '<div class="backend-loading-card"><span class="backend-loading-spinner" aria-hidden="true"></span><span>Please wait...</span></div>';
  document.body.appendChild(overlay);
  return overlay;
}

function beginBackendLoading() {
  pendingBackendRequests += 1;
  if (pendingBackendRequests === 1) {
    loadingOverlayTimer = setTimeout(() => {
      getBackendLoadingOverlay().showPopover?.();
    }, 120);
  }
}

function endBackendLoading() {
  pendingBackendRequests = Math.max(0, pendingBackendRequests - 1);
  if (pendingBackendRequests === 0) {
    clearTimeout(loadingOverlayTimer);
    loadingOverlayTimer = null;
    const overlay = document.getElementById("backendLoadingOverlay");
    if (overlay?.matches(":popover-open")) overlay.hidePopover();
  }
}

const PortfolioAPI = {
  async request(action, payload = {}, method = "GET", options = {}) {
    if (!GAS_CONFIG.WEB_APP_URL || GAS_CONFIG.WEB_APP_URL.includes("PASTE_YOUR_GAS_WEB_APP_URL_HERE")) {
      return { ok: false, message: "Google Apps Script is not configured yet.", notConfigured: true };
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), GAS_CONFIG.TIMEOUT_MS);
    const showLoading = options.showLoading ?? method === "POST";
    if (showLoading) beginBackendLoading();
    try {
      const url = new URL(GAS_CONFIG.WEB_APP_URL);
      if (method === "GET") {
        url.searchParams.set("action", action);
        Object.entries(payload).forEach(([key, value]) => url.searchParams.set(key, String(value)));
      }
      const response = await fetch(method === "GET" ? url : GAS_CONFIG.WEB_APP_URL, {
        method,
        headers: method === "POST" ? { "Content-Type": "text/plain;charset=utf-8" } : undefined,
        body: method === "POST" ? JSON.stringify({ action, ...payload }) : undefined,
        signal: controller.signal
      });
      if (!response.ok) throw new Error(`Backend returned ${response.status}`);
      return await response.json();
    } catch (error) {
      return {
        ok: false,
        message: error.name === "AbortError" ? "The request timed out." : "Unable to reach the portfolio backend."
      };
    } finally {
      clearTimeout(timeout);
      if (showLoading) endBackendLoading();
    }
  },

  fetchPortfolio: () => PortfolioAPI.request("getPortfolio"),
  fetchSkills: () => PortfolioAPI.request("getSkills"),
  fetchProjects: () => PortfolioAPI.request("getProjects"),
  fetchCertificates: () => PortfolioAPI.request("getCertificates"),
  fetchEducation: () => PortfolioAPI.request("getEducation"),
  fetchExperience: () => PortfolioAPI.request("getExperience"),
  fetchUpdates: () => PortfolioAPI.request("getUpdates"),
  fetchGithub: () => PortfolioAPI.request("getGithubData", {}, "GET", { showLoading: false }),
  askGemini: (message, history = []) => PortfolioAPI.request("chatbot", { message, history }, "POST", { showLoading: false }),
  submitContact: (payload) => PortfolioAPI.request("submitContact", payload, "POST"),
  adminLogin: (payload) => PortfolioAPI.request("adminLogin", payload, "POST"),
  adminList: (collection, token) => PortfolioAPI.request("adminList", { collection, token }),
  adminCreate: (collection, item, token) => PortfolioAPI.request("adminCreate", { collection, item, token }, "POST"),
  adminUpdate: (collection, id, item, token) => PortfolioAPI.request("adminUpdate", { collection, id, item, token }, "POST"),
  adminDelete: (collection, id, token) => PortfolioAPI.request("adminDelete", { collection, id, token }, "POST")
};
