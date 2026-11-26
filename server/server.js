const express = require("express");
const cors = require("cors");

const app = express();
const pool = require("./db");

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.send("WorkSphere Backend is running");
});

app.get("/api/users", (req, res) =>{

    const users = [
        {
            id:1,
            username: "Sanghvi",
            role: "Admin"
        },

        {
            id:2,
            username: "Rahul",
            role: "Employee"
        }
    ];

    res.json(users);
});

app.get("/api/projects",(req, res) => {
    const projects = 
    [
        {
            id: 1,
            name: "Website development",
            status: "In Progress"
        },

        {
            id:2,
            name: "Mobile App Development",
            status: "Completed "
        }
    ];
    res.json(projects);
});

app.get("/api/db-test", async (req, res) => {
    try {
        const result = await pool.query("SELECT NOW()");
        res.json({
            message: "PostgreSQL connected successfully!",
            time: result.rows[0].now
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Database connection failed" });
    }
});



app.post("/api/employees", async (req, res) => {
    try {
        const { name, role, email } = req.body;

        const result = await pool.query(
            `INSERT INTO employees (name, role, email)
             VALUES ($1, $2, $3)
             RETURNING *`,
            [name, role, email]
        );

        res.status(201).json({
            message: "Employee saved successfully!",
            employee: result.rows[0]
        });

    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            error: "Failed to save employee"
        });
    }
});

app.get("/api/employees", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT id, name, role, email FROM employees ORDER BY id ASC"        );

        res.json(result.rows);

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            error: "Failed to fetch employees"
        });
    }
});


app.delete("/api/employees/:id", async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            "DELETE FROM employees WHERE id = $1 RETURNING *",
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Employee not found"
            });
        }

        res.json({
            message: "Employee deleted successfully",
            employee: result.rows[0]
        });

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            error: "Failed to delete employee"
        });
    }
});

app.put("/api/employees/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const { name, role, email } = req.body;

        const result = await pool.query(
            `UPDATE employees
             SET name = $1, role = $2, email = $3
             WHERE id = $4
             RETURNING *`,
            [name, role, email, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: "Employee not found"
            });
        }

        res.json({
            message: "Employee updated successfully!",
            employee: result.rows[0]
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: "Failed to update employee"
        });
    }
});

const PORT = 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});