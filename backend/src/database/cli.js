import fs from "node:fs/promises";
import path from "node:path";
import { sequelize } from "../config/database.js";
import { migrator, migrationsDir } from "./migrator.js";
//store migration file templete for all future created migrated files
const template = `import { DataTypes } from "sequelize";

export async function up(queryInterface) {
  // await queryInterface.createTable("table_name", { ... });
}

export async function down(queryInterface) {
  // await queryInterface.dropTable("table_name");
}
`;
//تحديد اول جزء من اسماء الفايلات علشان الترتيب بيكون معتمد على التوقيت
const timestamp = () =>
  new Date().toISOString().replace(/\D/g, "").slice(0, 14);
// الاوامر المتاحه
const commands = {
  async migrate() {
    const done = await migrator.up();
    console.log(
      done.length ? `Ran ${done.length} migration(s)` : "Nothing to migrate",
    );
  },

  async rollback() {
    const undone = await migrator.down();
    console.log(
      undone.length ? `Rolled back ${undone[0].name}` : "Nothing to roll back",
    );
  },

  async status() {
    const executed = new Set((await migrator.executed()).map((m) => m.name));
    for (const m of await migrator.pending()) console.log(`[ ] ${m.name}`);
    for (const name of executed) console.log(`[x] ${name}`);
  },

  async make(name) {
    if (!name) throw new Error("Usage: npm run db:make -- create-orders-table");
    const file = `${timestamp()}-${name}.js`;
    await fs.writeFile(path.join(migrationsDir, file), template, {
      flag: "wx",
    });
    console.log(`Created ${file}`);
  },
};

const [command, arg] = process.argv.slice(2);

try {
  if (!commands[command])
    throw new Error(
      `Unknown command. Use: ${Object.keys(commands).join(" | ")}`,
    );
  await commands[command](arg);
} catch (err) {
  console.error(err.message);
  process.exitCode = 1;
} finally {
  await sequelize.close();
}
