// Login Google butuh backend, jadi selalu gagal di mode lokal.
export const lovable = {
  auth: {
    async signInWithOAuth(_provider: string, _options?: unknown) {
      return { error: new Error("Login Google belum tersedia") };
    },
  },
};
