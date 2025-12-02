const mysql = require("mysql2/promise");

// Shared MySQL pool for the BFF (aligns with microservice defaults)
const pool = mysql.createPool({
  host: process.env.DB_HOST || process.env.MYSQL_HOST || "db",
  user: process.env.DB_USER || process.env.MYSQL_USER || "rbjt_app",
  password: process.env.DB_PASS || process.env.MYSQL_PASSWORD || "zzb12580@2025",
  database: process.env.DB_NAME || process.env.MYSQL_DATABASE || "rbjt_prod",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

module.exports = pool;
