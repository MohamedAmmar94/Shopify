import { env } from "./config/env.js";
import { createApp } from "./app.js";
import { logger } from "./config/logger.js";
const app = createApp();
const server = app.listen(env.PORT, () => {
  console.log(`Server running on port ${env.PORT}`);
});

const shutdown = (signal) => {
  console.log(`${signal} received, shutting down`);
  server.close(() => process.exit(0)); //stop receive new requests =>process.exit(0) معناه رجع إن البرنامج انتهى بنجاح
  setTimeout(() => process.exit(1), 10_000).unref(); //wait 10 sec and reurn إن البرنامج انتهى بالقوه
  //unref الـ Timer ده مش سبب كافي لوحده إنك تفضل شغال لو ال event loop بقى فاضى اقفل ومتستناش الTimer
  //الرقم 0 معناه إن البرنامج انتهى بنجاح لكن 1 معناه انه انتهى بالقوه
};
process.on("SIGTERM", () => shutdown("SIGTERM")); // close with respect listener
process.on("SIGINT", () => shutdown("SIGINT")); // force close listener
// process.on("unhandledRejection", (err) => {
//   logger.fatal({ err }, "unhandledRejection");
//   shutdown("unhandledRejection");
// });
