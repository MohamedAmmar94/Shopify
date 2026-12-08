import { UnauthorizedError } from "../../../common/errors/app-error.js";
import { verifyPassword } from "../../../common/auth/password.js";
import { createSessionService } from "../../auth/session.service.js";
import * as repo from "../admin.repository.js";

const sessions = createSessionService({
  type: "admin",
  findAccountById: repo.findById,
});

export async function login({ email, password }, ctx) {
  const admin = await repo.findByEmailWithPassword(email);
  const passwordOk = await verifyPassword(password, admin?.password);
  if (!admin || !passwordOk || !admin.isActive) {
    throw new UnauthorizedError("Invalid email or password", {
      code: "INVALID_CREDENTIALS",
    });
  }
  return { admin, ...(await sessions.issue(admin, { ctx })) };
}

export async function refresh(rawToken, ctx) {
  const { account, ...session } = await sessions.refresh(rawToken, ctx);
  return { admin: account, ...session };
}

export const logout = (rawToken) => sessions.logout(rawToken);
