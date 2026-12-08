import express from "express";
import { notFound } from "./common/middlewares/not-found.js";
import { errorHandler } from "./common/middlewares/error-handler.js";
import { sequelize } from "./config/database.js";
import "./database/associations.js"; //import associations only, not used directly

import routes from "./routes.js";
import { logger } from "./config/logger.js";
import { env } from "./config/env.js";
import pinoHttp from "pino-http";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import { randomUUID } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
//create Express app and add middlewares only
export function createApp() {
  const app = express();
  //بيمنع انه يكشف للناس إن السيرفر معمول باستخدام Express
  app.disable("x-powered-by");
  //لما نفعل trust proxy بنقول لـ Express يثق في معلومات الـ Forwarded Headers اللي جاية من الـ Proxy علشان يقدر يشوف الip بتاع العميل صح مش nginx ip مثلا
  app.set("trust proxy", env.TRUST_PROXY);
  //مسؤولة عن HTTP Request Logging باستخدام مكتبة Pino
  app.use(
    pinoHttp({
      logger,
      genReqId: (req, res) => {
        const id = req.headers["x-request-id"] ?? randomUUID();
        res.setHeader("x-request-id", id);
        return id;
      },
    }),
  );
  //مكتبة بتضيف HTTP Security Headers للـ Response زى  Strict-Transport-Security: يساعد على فرض HTTPS و X-Content-Type-Options: يقلل مخاطر MIME sniffing
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: "cross-origin" }, //بيسمح لمواقع مختلفة بتحميل موارد تطبيقك، زي الصور
      contentSecurityPolicy: {
        directives: {
          ...helmet.contentSecurityPolicy.getDefaultDirectives(),

          "script-src": ["'self'", "'unsafe-inline'"],
        },
      },
    }),
  );
  app.use(
    cors({
      origin: env.CORS_ORIGINS, //بنحدد مين مسموح له يتعامل مع الـ API
      credentials: true, //بتسمح للـ Browser بإرسال Credentials مع الطلبات، زي Cookies
    }),
  );

  // app.use(
  //   cors({
  //     origin: "http://localhost:5174",
  //     credentials: true,
  //     // methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  //     // allowedHeaders: ["Content-Type", "Authorization"],
  //   }),
  // );
  app.use(express.json({ limit: "10kb" })); //وظيفتها قراءة الـ Request Body لما يكون Content-Type: application/json
  app.use(cookieParser()); //دي Middleware بتقرأ Cookies الموجودة في Request وتحطها في req.cookie
  //Docker وأي load balancer بينادوا عليه عشان يعرفوا إن السيرفر عايش
  app.get("/health", (_req, res) => res.json({ status: "ok" })); // liveness
  app.get("/health/ready", async (_req, res) => {
    // readiness
    try {
      await sequelize.authenticate();
      res.json({ status: "ready" });
    } catch {
      res.status(503).json({ status: "unavailable" });
    }
  });
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);
  //express.static: Middleware مسؤول عن تقديم الملفات مباشرة.
  // AdminJS
  app.use("/uploads", express.static(path.join(__dirname, "storage/uploads")));
  app.use("/api/v1", routes); // 6. الـ API
  app.use(notFound); // 7. أي حاجة تانية = 404
  app.use(errorHandler); // 8. آخر حاجة دايماً
  return app;
}
