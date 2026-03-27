import mysql from "mysql2/promise";

let connection = null;

export async function getDB() {
  if (connection) {
    try {
      await connection.ping();
      return connection;
    } catch {
      connection = null;
    }
  }

  connection = await mysql.createConnection({
    host: process.env.MYSQL_HOST,
    port: Number(process.env.MYSQL_PORT),
    user: process.env.MYSQL_USER,
    password: process.env.MYSQL_PASSWORD,
    database: process.env.MYSQL_DATABASE,
    ssl: {
      rejectUnauthorized: false,
    },
    connectTimeout: 30000,
  });

  return connection;
}