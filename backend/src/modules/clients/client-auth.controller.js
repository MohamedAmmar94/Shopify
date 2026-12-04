import * as authService from "./client-auth.service.js";
import { ClientResource } from "./client.resource.js";
import { success, created } from "../../common/utils/api-response.js";
import { refreshCookie } from "../../common/auth/refresh-token.js";

export const cookie = refreshCookie("client_refresh_token", "/api/v1/client");

const context = (req) => ({ ip: req.ip, userAgent: req.get("user-agent") });
const respond = (
  res,
  make,
  { client, accessToken, refreshToken, expiresIn },
) => {
  cookie.set(res, refreshToken);
  return make(res, { client: ClientResource(client), accessToken, expiresIn });
};
export async function login(req, res, next) {
  const response = await authService.login(req.validated.body, context(req));
  return respond(res, created, response);
}
export async function register(req, res, next) {
  const response = await authService.register(
    req.validated.body,
    req.file,
    context(req),
  );
  return respond(res, created, response);
}

export const refresh = async (req, res) => {
  try {
    return respond(
      res,
      success,
      await authService.refresh(cookie.read(req), context(req)),
    );
    return res.status(200).json({ message: "Token refreshed successfully" });
  } catch (err) {
    cookie.clear(res); // توكن مش صالح => نمسح الكوكي عشان المتصفح ميكررش المحاولة
    throw err;
  }
};

export const logout = async (req, res) => {
  await authService.logout(cookie.read(req));
  cookie.clear(res);
  return success(res, null, { message: "logged out" });
};

export const me = (req, res) =>
  success(res, { client: ClientResource(req.account) });
