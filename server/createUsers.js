const bcrypt = require("bcryptjs");
const pool = require("./db");

async function createUsers() {
    try {
        const adminPassword = await bcrypt.hash("Admin@123", 10);
        const employeePassword = await bcrypt.hash("Priya@123", 10);

        await pool.query(
            `INSERT INTO users
            (username, email, password, role)
            VALUES ($1, $2, $3, $4)
            ON CONFLICT (email) DO NOTHING`,
            ["Admin", "admin@worksphere.com", adminPassword, "Admin"]
        );

        await pool.query(
            `INSERT INTO users
            (employee_id, username, email, password, role)
            VALUES ($1, $2, $3, $4, $5)
            ON CONFLICT (email) DO NOTHING`,
            [4, "Priya Patel", "priya@example.com", employeePassword, "Employee"]
        );

        console.log("Users created successfully!");

    } catch (error) {
        console.error("Error creating users:", error.message);
    } finally {
        await pool.end();
    }
}

createUsers();