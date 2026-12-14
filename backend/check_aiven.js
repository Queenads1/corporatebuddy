require("dotenv").config();
const pool = require("./config/db");

async function checkAivenDatabase() {
  try {
    const [tables] = await pool.query("SHOW TABLES");
    console.log("✅ TABLES ON AIVEN:", tables.map((t) => Object.values(t)[0]));

    const [users] = await pool.query("SELECT id, full_name, email, role FROM users");
    console.log("✅ USERS ON AIVEN:", users);

    process.exit(0);
  } catch (err) {
    console.error("❌ Connection error:", err.message);
    process.exit(1);
  }
}

checkAivenDatabase();