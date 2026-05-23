type AsyncStorageLike = {
  getItem: (key: string) => Promise<string | null>;
  setItem: (key: string, value: string) => Promise<void>;
  removeItem: (key: string) => Promise<void>;
};

const createNoopStorage = (): AsyncStorageLike => ({
  getItem: async () => null,
  setItem: async () => undefined,
  removeItem: async () => undefined,
});

export const createWebSafeStorage = (): AsyncStorageLike => {
  if (typeof window === "undefined") {
    return createNoopStorage();
  }

  return {
    getItem: async (key: string) => window.localStorage.getItem(key),
    setItem: async (key: string, value: string) => {
      window.localStorage.setItem(key, value);
    },
    removeItem: async (key: string) => {
      window.localStorage.removeItem(key);
    },
  };
};