const ACCESS = 'bugboard_access';
const REFRESH = 'bugboard_refresh';

// Storage can throw (private mode, blocked cookies), so every call is guarded
const safe = (fn) => {
  try { return fn(); } catch { return null; }
};

export const tokenStorage = {
  getAccess: () => safe(() => localStorage.getItem(ACCESS)),
  getRefresh: () => safe(() => localStorage.getItem(REFRESH)),
  setAccess: (t) => safe(() => localStorage.setItem(ACCESS, t)),
  setTokens: (access, refresh) =>
    safe(() => {
      localStorage.setItem(ACCESS, access);
      localStorage.setItem(REFRESH, refresh);
    }),
  clear: () =>
    safe(() => {
      localStorage.removeItem(ACCESS);
      localStorage.removeItem(REFRESH);
    }),
};