require("dotenv").config();
const mysql = require("mysql");
const util  = require("util");

const conn = mysql.createConnection({
    host:     process.env.DB_HOST     || "localhost",
    user:     process.env.DB_USER     || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME     || "kanak_digifex_project_mart"
});

conn.connect(err => {
    if (err) {
        console.error("❌ Database connection failed:", err.message);
        process.exit(1);
    }
    console.log("✅ Connected to MySQL database");
});

const exe = util.promisify(conn.query).bind(conn);
module.exports = exe;
