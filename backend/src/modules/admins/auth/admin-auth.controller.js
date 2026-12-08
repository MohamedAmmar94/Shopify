import { refreshCookie } from "../../../common/auth/refresh-token.js";
import { success } from "../../../common/utils/api-response.js";
import { AdminResource } from "../admin.resource.js";
import * as authService from "./admin-auth.service.js";

export const cookie = refreshCookie(
  "admin_refresh_token",
  "/api/v1/auth/admin",
);

const context = (req) => ({ ip: req.ip, userAgent: req.get("user-agent") });

const respond = (res, { admin, accessToken, refreshToken, expiresIn }) => {
  cookie.set(res, refreshToken);
  return success(res, { admin: AdminResource(admin), accessToken, expiresIn });
};

export const login = async (req, res) =>
  respond(res, await authService.login(req.validated.body, context(req)));

export const refresh = async (req, res) => {
  try {
    return respond(
      res,
      await authService.refresh(cookie.read(req), context(req)),
    );
  } catch (err) {
    cookie.clear(res);
    throw err;
  }
};

export const logout = async (req, res) => {
  await authService.logout(cookie.read(req));
  cookie.clear(res);
  return success(res, null, { message: "logged out" });
};

export const me = (req, res) =>
  success(res, { admin: AdminResource(req.account) });
