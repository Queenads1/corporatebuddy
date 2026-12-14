const fs = require("fs");
const path = require("path");
const os = require("os");
const mysql = require("mysql2/promise");
require("dotenv").config();

async function importSqlToAiven() {
  // Check backend/cert/, backend/, and Windows Downloads folder
  const certPath = path.join(__dirname, "cert", "corporatebuddy_db.sql");
  const localPath = path.join(__dirname, "corporatebuddy_db.sql");
  const downloadsPath = path.join(os.homedir(), "Downloads", "corporatebuddy_db.sql");

  const sqlFilePath = [certPath, localPath, downloadsPath].find((p) => fs.existsSync(p));

  if (!sqlFilePath) {
    console.error("❌ Could not find corporatebuddy_db.sql in backend/cert/, backend/, or Downloads!");
    process.exit(1);
  }

  console.log(`📂 Reading ${sqlFilePath}...`);
  const sqlContent = fs.readFileSync(sqlFilePath, "utf8");

  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 15800,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME || "defaultdb",
    ssl: { rejectUnauthorized: false },
    multipleStatements: true
  });

  console.log("🔌 Connected to Aiven MySQL! Importing tables and data...");
  await connection.query("SET SESSION sql_require_primary_key = 0;");
  await connection.query(sqlContent);

  const [tables] = await connection.query("SHOW TABLES");
  console.log("✅ Successfully imported tables into Aiven:", tables.map((t) => Object.values(t)[0]));

  await connection.end();
}

importSqlToAiven().catch((err) => {
  console.error("❌ Import failed:", err.message);
  process.exit(1);
});