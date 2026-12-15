const db = require("./db");

let usersSchemaPromise = null;
let documentsSchemaPromise = null;

async function ensureUsersSchema() {
  if (usersSchemaPromise) return usersSchemaPromise;

  usersSchemaPromise = (async () => {
    await db.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        full_name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        phone VARCHAR(40) DEFAULT NULL,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(50) DEFAULT 'client',
        staff_role VARCHAR(100) DEFAULT NULL,
        specialty VARCHAR(200) DEFAULT NULL,
        is_active TINYINT(1) NOT NULL DEFAULT 1,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    const [cols] = await db.query("SHOW COLUMNS FROM users");
    const colNames = cols.map((c) => c.Field);

    if (!colNames.includes("phone")) {
      await db.query("ALTER TABLE users ADD COLUMN phone VARCHAR(40) DEFAULT NULL");
    }
    if (!colNames.includes("staff_role")) {
      await db.query("ALTER TABLE users ADD COLUMN staff_role VARCHAR(100) DEFAULT NULL");
    }
    if (!colNames.includes("specialty")) {
      await db.query("ALTER TABLE users ADD COLUMN specialty VARCHAR(200) DEFAULT NULL");
    }
    if (!colNames.includes("is_active")) {
      await db.query("ALTER TABLE users ADD COLUMN is_active TINYINT(1) NOT NULL DEFAULT 1");
    }

    if (colNames.includes("password")) return "password";
    if (colNames.includes("password_hash")) return "password_hash";

    await db.query("ALTER TABLE users ADD COLUMN password VARCHAR(255) NOT NULL");
    return "password";
  })().catch((err) => {
    usersSchemaPromise = null;
    throw err;
  });

  return usersSchemaPromise;
}

async function ensureDocumentsSchema() {
  if (documentsSchemaPromise) return documentsSchemaPromise;

  documentsSchemaPromise = (async () => {
    await db.query(`
      CREATE TABLE IF NOT EXISTS documents (
        id INT AUTO_INCREMENT PRIMARY KEY,
        client_id INT NOT NULL,
        doc_name VARCHAR(200) NOT NULL,
        category VARCHAR(100) NOT NULL,
        business_name VARCHAR(200) DEFAULT NULL,
        issue_date VARCHAR(40) NOT NULL,
        expiry_date VARCHAR(40) DEFAULT 'No Expiry',
        verified TINYINT(1) DEFAULT 0,
        uploaded_by VARCHAR(150) DEFAULT 'Client',
        mime_type VARCHAR(120) DEFAULT NULL,
        file_size INT DEFAULT 0,
        file_data LONGTEXT DEFAULT NULL,
        review_note VARCHAR(500) DEFAULT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    const [cols] = await db.query("SHOW COLUMNS FROM documents");
    const colNames = cols.map((c) => c.Field);

    if (!colNames.includes("business_name")) {
      await db.query("ALTER TABLE documents ADD COLUMN business_name VARCHAR(200) DEFAULT NULL");
    }
    if (!colNames.includes("uploaded_by")) {
      await db.query("ALTER TABLE documents ADD COLUMN uploaded_by VARCHAR(150) DEFAULT 'Client'");
    }
    if (!colNames.includes("mime_type")) {
      await db.query("ALTER TABLE documents ADD COLUMN mime_type VARCHAR(120) DEFAULT NULL");
    }
    if (!colNames.includes("file_size")) {
      await db.query("ALTER TABLE documents ADD COLUMN file_size INT DEFAULT 0");
    }
    if (!colNames.includes("file_data")) {
      await db.query("ALTER TABLE documents ADD COLUMN file_data LONGTEXT DEFAULT NULL");
    }
    if (!colNames.includes("review_note")) {
      await db.query("ALTER TABLE documents ADD COLUMN review_note VARCHAR(500) DEFAULT NULL");
    }
  })().catch((err) => {
    documentsSchemaPromise = null;
    throw err;
  });

  return documentsSchemaPromise;
}

module.exports = { ensureUsersSchema, ensureDocumentsSchema };
