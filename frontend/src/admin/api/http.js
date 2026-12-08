export class ApiError extends Error {
  constructor(message, { status, code } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

const baseUrl = import.meta.env.VITE_API_URL;
console.log("baseUrl", baseUrl, import.meta.env.VITE_API_URL);
let accessToken = null;
let admin = null;

async function send(path, { method = "GET", body, auth = true } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (auth && accessToken) headers.Authorization = `Bearer ${accessToken}`;

  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    credentials: "include",
  });

  const json = await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiError(json?.message ?? `HTTP ${response.status}`, {
      status: response.status,
      code: json?.code,
    });
  }
  return json;
}

function saveSession({ data }) {
  accessToken = data.accessToken;
  admin = data.admin;
}

function clearSession() {
  accessToken = null;
  admin = null;
}

let refreshing = null;

async function doRefresh() {
  try {
    saveSession(
      await send("/auth/admin/refresh", { method: "POST", auth: false }),
    );
    return true;
  } catch {
    clearSession();
    return false;
  }
}

const withLock = (fn) =>
  globalThis.navigator?.locks
    ? globalThis.navigator.locks.request("admin-refresh", fn)
    : fn();

export const http = {
  hasToken: () => accessToken !== null,

  async login(email, password) {
    saveSession(
      await send("/auth/admin/login", {
        method: "POST",
        body: { email, password },
        auth: false,
      }),
    );
  },

  async logout() {
    try {
      await send("/auth/admin/logout", { method: "POST", auth: false });
    } finally {
      clearSession();
    }
  },

  refresh() {
    refreshing ??= withLock(doRefresh).finally(() => {
      refreshing = null;
    });
    return refreshing;
  },

  getAdmin: () => admin,
};
