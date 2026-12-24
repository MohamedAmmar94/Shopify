export class ApiError extends Error {
  constructor(message, { status, code, body } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.body = body;
  }
}

const baseUrl = import.meta.env.VITE_API_URL;

let accessToken = null;
let admin = null;

const toFormErrors = (json) => {
  if (!Array.isArray(json?.errors) || json.errors.length === 0)
    return undefined;
  const errors = { root: { serverError: json.message ?? "Request failed" } };
  for (const { field, message } of json.errors) errors[field] ??= message;
  return errors;
};

const buildUrl = (path, query = {}) => {
  const url = new URL(`${baseUrl}${path}`);
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && value !== "")
      url.searchParams.set(key, String(value));
  }
  return url;
};

async function send(path, { method = "GET", query, body, auth = true } = {}) {
  const headers = {};
  let payload;
  if (body instanceof FormData) {
    payload = body;
  } else if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }
  if (auth && accessToken) headers.Authorization = `Bearer ${accessToken}`;

  const response = await fetch(buildUrl(path, query), {
    method,
    headers,
    body: payload,
    credentials: "include",
  });

  const json = await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiError(json?.message ?? `HTTP ${response.status}`, {
      status: response.status,
      code: json?.code,
      body: { ...json, errors: toFormErrors(json) },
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

function refresh() {
  refreshing ??= withLock(doRefresh).finally(() => {
    refreshing = null;
  });
  return refreshing;
}

async function request(path, options = {}) {
  try {
    return await send(path, options);
  } catch (error) {
    const expired =
      error instanceof ApiError &&
      error.status === 401 &&
      error.code === "TOKEN_EXPIRED";
    if (!expired) throw error;
    if (!(await refresh())) throw error;
    return send(path, options);
  }
}
console.log(accessToken);
export const http = {
  get: (path, query) => request(path, { query }),
  post: (path, body) => request(path, { method: "POST", body }),
  put: (path, body) => request(path, { method: "PUT", body }),
  patch: (path, body) => request(path, { method: "PATCH", body }),
  del: (path, body) => request(path, { method: "DELETE", body }),

  hasToken: () => accessToken !== null,
  getAdmin: () => admin,
  refresh,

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
};
