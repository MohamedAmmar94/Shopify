import { UniqueConstraintError } from "sequelize";
import { sequelize } from "../../config/database.js";
import {
  ConflictError,
  UnauthorizedError,
} from "../../common/errors/app-error.js";
import { hashPassword, verifyPassword } from "../../common/auth/password.js";
import * as storage from "../../common/storage/storage.service.js";
import { createSessionService } from "../auth/session.service.js";
import * as repo from "./client.repository.js";

const sessions = createSessionService({
  type: "client",
  findAccountById: repo.findById,
});

const emailTaken = () =>
  new ConflictError("Email already registered", {
    code: "EMAIL_TAKEN",
    errors: [
      { field: "email", in: "body", message: "email already registered" },
    ],
  });

export async function register(data, file, ctx) {
  const image = file ? await storage.inspectImage(file) : null;

  if (await repo.emailExists(data.email)) throw emailTaken();

  const avatar = image ? await storage.save(image, "clients") : null;
  try {
    return await sequelize.transaction(async (transaction) => {
      const client = await repo.create(
        { ...data, password: await hashPassword(data.password), avatar },
        { transaction },
      );
      const session = await sessions.issue(client, { ctx, transaction });
      return { client, ...session };
    });
  } catch (err) {
    await storage.remove(avatar);
    if (err instanceof UniqueConstraintError) throw emailTaken();
    throw err;
  }
}

export async function login({ email, password }, ctx) {
  const client = await repo.findByEmailWithPassword(email);
  const passwordOk = await verifyPassword(password, client?.password);
  if (!client || !passwordOk || !client.isActive) {
    throw new UnauthorizedError("Invalid email or password", {
      code: "INVALID_CREDENTIALS",
    });
  }
  return { client, ...(await sessions.issue(client, { ctx })) };
}

export async function refresh(rawToken, ctx) {
  const { account, ...session } = await sessions.refresh(rawToken, ctx);
  return { client: account, ...session };
}

export const logout = (rawToken) => sessions.logout(rawToken);
