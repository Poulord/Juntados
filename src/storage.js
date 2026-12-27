// Guardado del navegador tolerante a bloqueos (modo privado, cookies desactivadas).
function safeStorage(type) {
  const memory = new Map();
  return {
    getItem(key) {
      try {
        return window[type].getItem(key) ?? memory.get(key);
      } catch {
        return memory.get(key);
      }
    },
    setItem(key, value) {
      memory.set(key, value);
      try {
        window[type].setItem(key, value);
        return true;
      } catch {
        return false;
      }
    },
    removeItem(key) {
      memory.delete(key);
      try {
        window[type].removeItem(key);
      } catch {}
    },
  };
}
export const tabStore = safeStorage("sessionStorage"),
  preferences = safeStorage("localStorage");
export const read = (key, fallback) => {
  try {
    return JSON.parse(tabStore.getItem(key)) || fallback;
  } catch {
    return fallback;
  }
};
