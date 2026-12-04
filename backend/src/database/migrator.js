import path from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";
import { Umzug, SequelizeStorage } from "umzug";
import { sequelize } from "../config/database.js";
//import.meta.url  : current file location not root project
export const migrationsDir = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "migrations",
);
//Umzug is a framework-agnostic migration tool for Node. It provides a clean API for running and rolling back tasks
export const migrator = new Umzug({
  migrations: {
    glob: ["*.js", { cwd: migrationsDir }], //معناها دور على كل الملفات اللي بتنتهي بـ .js داخل المجلد المحدد في migrationsDir.
    resolve: ({ name, path: filePath, context }) => {
      //Umzug بتستخدم resolve علشان تحول كل ملف Migration إلى Object بالشكل اللي المكتبة تعرف تتعامل معاه
      //Umzug هو اللي بيستدعيها ويمرر لها object بالمعلومات الخاصة بالـ migration
      const load = () => import(pathToFileURL(filePath).href);
      return {
        name,
        up: async () => (await load()).up(context),
        down: async () => (await load()).down(context),
      };
    },
  },
  context: sequelize.getQueryInterface(), //هنا أنت بتحدد الـ Context اللي هيتبعت لكل Migration
  //Query Interfaceواجهة Sequelize اللي بتسمحلك تتعامل مع Database Schema.  as queryInterface.createTable(),queryInterface.dropTable()

  storage: new SequelizeStorage({ sequelize, tableName: "migrations" }), //تسجيل الـ Migrations اللي اتنفذت
  logger: {
    info: (e) => console.log(`${e.event}: ${e.name}`),
    warn: console.warn,
    error: console.error,
    debug: () => {},
  },
});
