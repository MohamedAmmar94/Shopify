import { UnauthorizedError } from "../errors/app-error.js";
import { verifyAccessToken } from "../auth/access-token.js";

// Factory: كل guard بيعمل نسخته. الـ common مبيعرفش حاجة عن الـ modules (loadAccount بيتبعت من برّه).
export const createAuthenticate =
  ({ type, loadAccount }) =>
  async (req, _res, next) => {
    const [scheme, token] = (req.headers.authorization ?? "").split(" ");
    if (scheme !== "Bearer" || !token)
      throw new UnauthorizedError("Authentication required");

    let payload;
    try {
      payload = verifyAccessToken(token);
    } catch (err) {
      // الـ code ده اللي الـ React بيعتمد عليه: TOKEN_EXPIRED => جدّد التوكن وأعد الطلب
      const expired = err.name === "TokenExpiredError";
      throw new UnauthorizedError(expired ? "Token expired" : "Invalid token", {
        code: expired ? "TOKEN_EXPIRED" : "INVALID_TOKEN",
      });
    }

    // توكن عميل مينفعش يفتح route بتاعة بائع أو أدمن حتى لو التوقيع سليم
    if (payload.type !== type)
      throw new UnauthorizedError("Invalid token", { code: "INVALID_TOKEN" });

    const account = await loadAccount(payload.sub);
    if (!account || !account.isActive)
      throw new UnauthorizedError("Account not available");

    req.account = account;
    next();
  };
