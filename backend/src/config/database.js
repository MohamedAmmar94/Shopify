import { Sequelize } from "sequelize";
import { env } from "./env.js";
import { logger } from "./logger.js";

export const sequelize = new Sequelize(
  env.DB_NAME,
  env.DB_USER,
  env.DB_PASSWORD,
  {
    host: env.DB_HOST,
    port: env.DB_PORT,
    dialect: "mysql",
    timezone: "+00:00",
    logging: env.isDev ? (sql) => logger.debug(sql) : false,
    pool: { max: 10, min: 0, acquire: 30_000, idle: 10_000 },
    define: { underscored: true, timestamps: true },
  },
);

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function connectDB({ retries = 5, delayMs = 2000 } = {}) {
  for (let attempt = 1; ; attempt++) {
    try {
      await sequelize.authenticate();
      logger.info("Database connected");
      return;
    } catch (err) {
      if (attempt >= retries) throw err;
      logger.warn({ attempt }, `Database not ready, retrying in ${delayMs}ms`);
      await sleep(delayMs);
    }
  }
}

// import mysql from "mysql2/promise";
// // import { Sequelize, DataTypes } from 'sequelize';

// export const pool = mysql.createPool({
//   host: process.env.DB_HOST,
//   port: Number(process.env.DB_PORT),
//   database: process.env.DB_DATABASE,
//   user: process.env.DB_USERNAME,
//   password: process.env.DB_PASSWORD,

//   waitForConnections: true,
//   connectionLimit: 10,
//   queueLimit: 0,
// });

// export const connectDatabase = async () => {
//   let connection;

//   try {
//     connection = await pool.getConnection();

//     await connection.query("SELECT 1");

//     console.log("MySQL connected successfully");
//   } catch (error) {
//     console.error("MySQL connection failed:", error.message);
//     throw error;
//   } finally {
//     connection?.release();
//   }
// };
