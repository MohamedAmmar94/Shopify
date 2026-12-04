import { env } from "./config/env.js";
import { createApp } from "./app.js";
import { logger } from "./config/logger.js";
import { sequelize } from "./config/database.js";
import { connectDB } from "./config/database.js";
// console.log(env.PORT);
const app = createApp();
const server = app.listen(env.PORT, () => {
  console.log(`Server running on port ${env.PORT}`);
});
try {
  // logger.info("TEST LOGGER STARTED");
  await connectDB();
} catch (err) {
  logger.fatal({ err }, "Cannot connect to database");
  process.exit(1);
}
// ...
server.close(async () => {
  await sequelize.close(); // الترتيب مهم: نقفل الـ HTTP الأول وبعدين الـ DB
  process.exit(0);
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
process.on("unhandledRejection", (err) => {
  logger.fatal({ err }, "unhandledRejection");
  shutdown("unhandledRejection");
});
// import express from "express";
// import cors from "cors";
// //دي طريقة مختصرة لتشغيل مكتبة dotenv وتحميل المتغيرات الموجودة في ملف .env إلى:
// import "dotenv/config";
// import path from "path";
// import { fileURLToPath } from "node:url";
// import appError from "./exceptions/appError.js";
// import { errorHandler } from "./exceptions/globalExceptionHandler.js";
// import router from "./routes/index.js";
// import connectDB from "./config/database.js";
// //get current path
// const __filename = fileURLToPath(import.meta.url);
// //get current directory
// const __dirname = path.dirname(__filename);
// const app = express();
// // Adds headers: Access-Control-Allow-Origin: *
// app.use(cors());
// // help us to read json in request body
// app.use(express.json());
// const startServer = async () => {
//   try {
//     await connectDB();
//     app.listen(5000, () => {
//       console.log("Server running");
//     });
//   } catch (error) {
//     console.error(error);
//     process.exit(1);
//   }
// };
// app.use("/api", router);

// //handle unkown apis links
// app.use((req, res, next) => {
//   return next(new appError("not found", 404));
// });
// app.use(errorHandler);

// startServer();
