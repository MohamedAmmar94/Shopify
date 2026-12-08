import { http } from "../api/http.js";

export const authProvider = {
  async login({ username, password }) {
    await http.login(username, password);
  },

  async logout() {
    await http.logout();
  },

  async checkAuth() {
    // if (http.hasToken()) return;
    // if (!(await http.refresh())) throw new Error("Not authenticated");
  },

  async checkError(error) {
    if (error?.status === 401) throw error;
  },

  async getIdentity() {
    if (!http.getAdmin()) await http.refresh();
    const admin = http.getAdmin();
    return {
      id: admin.id,
      fullName: admin.fullName,
      avatar: admin.avatar ?? undefined,
    };
  },
};
