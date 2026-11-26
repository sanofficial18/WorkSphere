const {Pool} = require("pg");
require("dotenv").config();

console.log(
    "Database password loaded:",
    Boolean(process.env.DB_PASSWORD)
);

const pool = new Pool({
    user: "postgres",
    host: "localhost",
    database: "worksphere_db",
    password: process.env.DB_PASSWORD,
    port: 5432
});

module.exports = pool;