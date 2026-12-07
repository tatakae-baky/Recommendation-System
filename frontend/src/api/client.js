const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

const WAKE_NOTICE_DELAY_MS = 4000;
const REQUEST_TIMEOUT_MS = 5 * 60 * 1000;
const RETRY_DELAYS_MS = [3000, 6000, 12000];

let pendingRequests = 0;
let firstPendingAt = null;
let wakeNoticeTimer = null;
let wakeClock = null;
let wakeEpisode = 0;
let status = { waking: false, elapsedMs: 0, episode: 0 };
const statusListeners = new Set();

function emitStatus() {
  for (const listener of statusListeners) {
    listener(status);
  }
}

function updateElapsed() {
  if (!status.waking || firstPendingAt === null) return;
  status = { ...status, elapsedMs: Date.now() - firstPendingAt };
  emitStatus();
}

function beginWakeClock() {
  wakeNoticeTimer = null;
  if (status.waking || pendingRequests === 0) return;

  wakeEpisode += 1;
  status = {
    waking: true,
    elapsedMs: firstPendingAt === null ? 0 : Date.now() - firstPendingAt,
    episode: wakeEpisode,
  };
  emitStatus();
  wakeClock = window.setInterval(updateElapsed, 1000);
}

function endWakeClock() {
  if (wakeNoticeTimer !== null) {
    window.clearTimeout(wakeNoticeTimer);
    wakeNoticeTimer = null;
  }
  if (wakeClock !== null) {
    window.clearInterval(wakeClock);
    wakeClock = null;
  }
  if (status.waking) {
    status = { waking: false, elapsedMs: 0, episode: wakeEpisode };
    emitStatus();
  }
}

function noteRequestStart() {
  if (pendingRequests === 0) {
    firstPendingAt = Date.now();
  }
  pendingRequests += 1;

  if (!status.waking && wakeNoticeTimer === null) {
    wakeNoticeTimer = window.setTimeout(beginWakeClock, WAKE_NOTICE_DELAY_MS);
  }
}

function noteRequestEnd() {
  pendingRequests = Math.max(0, pendingRequests - 1);
  if (pendingRequests === 0) {
    firstPendingAt = null;
    endWakeClock();
  }
}

function delay(ms) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function apiError(message, { retryable = false } = {}) {
  const error = new Error(message);
  error.retryable = retryable;
  return error;
}

async function fetchJson(path, timeoutMs) {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), timeoutMs);

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      cache: "no-store",
      signal: controller.signal,
    });
  } catch (error) {
    if (error.name === "AbortError") {
      throw apiError("The demo server is taking too long to wake up. Please refresh the page and try again.");
    }
    throw apiError("Could not reach the demo server. It may still be waking up.", { retryable: true });
  } finally {
    window.clearTimeout(timeout);
  }

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw apiError(body.detail || `Request failed: ${response.status}`, {
      retryable: [502, 503, 504].includes(response.status),
    });
  }

  return response.json();
}

async function requestWithRetry(path, { timeoutMs = REQUEST_TIMEOUT_MS, retries = RETRY_DELAYS_MS.length } = {}) {
  let attempt = 0;

  while (true) {
    try {
      return await fetchJson(path, timeoutMs);
    } catch (error) {
      if (!error.retryable || attempt >= retries) {
        throw error;
      }
      await delay(RETRY_DELAYS_MS[Math.min(attempt, RETRY_DELAYS_MS.length - 1)]);
      attempt += 1;
    }
  }
}

async function request(path, options) {
  noteRequestStart();
  try {
    return await requestWithRetry(path, options);
  } finally {
    noteRequestEnd();
  }
}

export function subscribeToServerWake(listener) {
  statusListeners.add(listener);
  listener(status);
  return () => {
    statusListeners.delete(listener);
  };
}

export function warmUp() {
  request("/ping", { retries: 1 }).catch(() => {});
}

export const api = {
  health: () => request("/health"),
  customers: () => request("/customers"),
  recommendations: (customerIdx) => request(`/recommendations/${customerIdx}`),
  items: ({ q = "", limit = 250, offset = 0, inHomeFeed, inSimilarItems } = {}) => {
    const params = new URLSearchParams({ limit, offset });
    if (q) params.set("q", q);
    if (typeof inHomeFeed === "boolean") params.set("in_home_feed", inHomeFeed);
    if (typeof inSimilarItems === "boolean") params.set("in_similar_items", inSimilarItems);
    return request(`/items?${params.toString()}`);
  },
  item: (articleId) => request(`/items/${articleId}`),
  similarItems: (articleId) => request(`/items/${articleId}/similar`),
  similarUsers: (customerIdx) => request(`/users/${customerIdx}/similar`),
  tasteSummary: (customerIdx) => request(`/users/${customerIdx}/taste-summary`),
  metrics: () => request("/metrics"),
};

export { API_BASE_URL };
