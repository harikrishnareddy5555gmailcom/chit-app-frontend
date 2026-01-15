// src/utils/storage.js
export const safeGetItem = (key) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

export const safeSetItem = (key, value) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    // storage may be blocked in some contexts; ignore
  }
};

export const safeClear = () => {
  try {
    localStorage.clear();
  } catch {
    // ignore
  }
};
