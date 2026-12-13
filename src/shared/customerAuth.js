import { apiBaseUrl } from "./apiConfig";

const tokenKey = "tramessy-customer-token";
const userKey = "tramessy-customer-user";
const changedEvent = "tramessy-customer-auth-changed";

/** Error from the API, with Laravel's per-field validation messages when there are any. */
export class ApiError extends Error {
  constructor(message, status, fieldErrors = {}) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

export function getCustomerToken() {
  return localStorage.getItem(tokenKey) || "";
}

export function getStoredCustomer() {
  try {
    return JSON.parse(localStorage.getItem(userKey) || "null");
  } catch {
    return null;
  }
}

function storeSession(token, user) {
  if (token) localStorage.setItem(tokenKey, token);
  localStorage.setItem(userKey, JSON.stringify(user));
  window.dispatchEvent(new Event(changedEvent));
}

export function clearCustomerSession() {
  localStorage.removeItem(tokenKey);
  localStorage.removeItem(userKey);
  window.dispatchEvent(new Event(changedEvent));
}

export function onCustomerAuthChange(callback) {
  const onStorage = (event) => {
    if (event.key === tokenKey) callback();
  };
  window.addEventListener(changedEvent, callback);
  // Logging in or out in one tab updates the other open tabs.
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(changedEvent, callback);
    window.removeEventListener("storage", onStorage);
  };
}

async function request(path, { method = "GET", body, auth = false } = {}) {
  const headers = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (auth) headers.Authorization = `Bearer ${getCustomerToken()}`;

  let response;
  try {
    response = await fetch(`${apiBaseUrl}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError("Can't reach the server. Check your internet connection and try again.", 0);
  }

  const data = await response.json().catch(() => ({}));

  if (response.status === 401 && auth) {
    clearCustomerSession();
  }

  if (!response.ok) {
    const fieldErrors = Object.fromEntries(
      Object.entries(data.errors || {}).map(([field, messages]) => [field, messages[0]]),
    );
    const message =
      response.status === 429
        ? "Too many attempts. Please wait a minute and try again."
        : data.message || `Request failed (${response.status}).`;
    throw new ApiError(message, response.status, fieldErrors);
  }

  return data;
}

export async function registerCustomer(details) {
  const { data } = await request("/customer/register", { method: "POST", body: details });
  storeSession(data.token, data.user);
  return data.user;
}

export async function loginCustomer(email, password) {
  const { data } = await request("/customer/login", { method: "POST", body: { email, password } });
  storeSession(data.token, data.user);
  return data.user;
}

export async function fetchCurrentCustomer() {
  const { data } = await request("/customer/me", { auth: true });
  storeSession(null, data);
  return data;
}

export async function updateCustomerProfile(details) {
  const { data } = await request("/customer/profile", { method: "PUT", body: details, auth: true });
  storeSession(null, data);
  return data;
}

export async function updateCustomerPassword(passwords) {
  await request("/customer/password", { method: "PUT", body: passwords, auth: true });
}

export async function logoutCustomer() {
  try {
    await request("/customer/logout", { method: "POST", auth: true });
  } catch {
    // The session ends on this device even if the server can't be reached.
  } finally {
    clearCustomerSession();
  }
}
