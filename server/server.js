const PORT = 5000;

const express = require("express");
const cors = require("cors");

const app = express();
const pool = require("./db");

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
require("dotenv").config();

const {
    authenticateToken,
    authorizeRole
} = require("./middleware/authMiddleware");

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

app.get(
    "/api/projects",
    authenticateToken,
    async (req, res) => {        try {
            const result = await pool.query(
                "SELECT * FROM projects ORDER BY id DESC"
            );

            res.json(result.rows);

        } catch (error) {
            console.error("Error fetching projects:", error.message);
            res.status(500).json({
                error: "Failed to fetch projects"
            });
        }
    });

app.post(
    "/api/projects",
    authenticateToken,
    authorizeRole("Admin"),
    async (req, res) => {    try {
        const {
            name,
            description,
            status,
            start_date,
            due_date
        } = req.body;

        const result = await pool.query(
            `INSERT INTO projects
            (name, description, status, start_date, due_date)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *`,
            [
                name,
                description,
                status || "Not Started",
                start_date || null,
                due_date || null
            ]
        );

        res.status(201).json({
            message: "Project created successfully!",
            project: result.rows[0]
        });

    } catch (error) {
        console.error("Error creating project:", error.message);
        res.status(500).json({
            error: "Failed to create project"
        });
    }
});

app.put(
    "/api/projects/:id",
    authenticateToken,
    authorizeRole("Admin"),
    async (req, res) => {
        try {
            const { id } = req.params;
            const {
                name,
                description,
            status,
            start_date,
            due_date
        } = req.body;

        const result = await pool.query(
            `UPDATE projects
             SET name = $1,
                 description = $2,
                 status = $3,
                 start_date = $4,
                 due_date = $5
             WHERE id = $6
             RETURNING *`,
            [name, description, status, start_date || null, due_date || null, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: "Project not found"
            });
        }

        res.json({
            message: "Project updated successfully!",
            project: result.rows[0]
        });

    } catch (error) {
        console.error("Error updating project:", error.message);
        res.status(500).json({
            error: "Failed to update project"
        });
    }
});

app.delete(
    "/api/projects/:id",
    authenticateToken,
    authorizeRole("Admin"),
    async (req, res) => {    try {
        const { id } = req.params;

        const result = await pool.query(
            "DELETE FROM projects WHERE id = $1 RETURNING *",
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: "Project not found"
            });
        }

        res.json({
            message: "Project deleted successfully!"
        });

    } catch (error) {
        console.error("Error deleting project:", error.message);
        res.status(500).json({
            error: "Failed to delete project"
        });
    }
});

// GET all tasks
app.get(
    "/api/tasks",
    authenticateToken,
    async (req, res) => {
        try {
            const result = await pool.query(`
                SELECT
                    tasks.*,
                    projects.name AS project_name,
                employees.name AS employee_name
            FROM tasks
            LEFT JOIN projects
                ON tasks.project_id = projects.id
            LEFT JOIN employees
                ON tasks.assigned_to = employees.id
            ORDER BY tasks.id DESC
        `);

        res.json(result.rows);

    } catch (error) {
        console.error("Error fetching tasks:", error.message);
        res.status(500).json({
            error: "Failed to fetch tasks"
        });
    }
});


// POST - Create a new task
app.post(
    "/api/tasks",
    authenticateToken,
    async (req, res) => {
        try {
            const {
                title,
                description,
                project_id,
            assigned_to,
            priority,
            status,
            due_date
        } = req.body;

        const result = await pool.query(
            `INSERT INTO tasks
            (title, description, project_id, assigned_to,
             priority, status, due_date)
            VALUES ($1, $2, $3, $4, $5, $6, $7)
            RETURNING *`,
            [
                title,
                description || null,
                project_id || null,
                assigned_to || null,
                priority || "Medium",
                status || "To Do",
                due_date || null
            ]
        );

        res.status(201).json({
            message: "Task created successfully!",
            task: result.rows[0]
        });

    } catch (error) {
        console.error("Error creating task:", error.message);

        res.status(500).json({
            error: "Failed to create task"
        });
    }
});

// PUT - Update an existing task
app.put(
    "/api/tasks/:id",
    authenticateToken,
    async (req, res) => {
        try {
            const { id } = req.params;

        const {
            title,
            description,
            project_id,
            assigned_to,
            priority,
            status,
            due_date
        } = req.body;

        const result = await pool.query(
            `UPDATE tasks
             SET title = $1,
                 description = $2,
                 project_id = $3,
                 assigned_to = $4,
                 priority = $5,
                 status = $6,
                 due_date = $7
             WHERE id = $8
             RETURNING *`,
            [
                title,
                description || null,
                project_id || null,
                assigned_to || null,
                priority,
                status,
                due_date || null,
                id
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: "Task not found"
            });
        }

        res.json({
            message: "Task updated successfully!",
            task: result.rows[0]
        });

    } catch (error) {
        console.error("Error updating task:", error.message);

        res.status(500).json({
            error: "Failed to update task"
        });
    }
});

app.post(
    "/api/employees", authenticateToken, authorizeRole("Admin"), async (req, res) => {       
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


app.delete(
    "/api/employees/:id",
    authenticateToken,
    authorizeRole("Admin"),
    async (req, res) => {    try {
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

app.put(
    "/api/employees/:id",
    authenticateToken,
    authorizeRole("Admin"),
    async (req, res) => {    try {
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

// DELETE - Remove a task
app.delete("/api/tasks/:id", async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            "DELETE FROM tasks WHERE id = $1 RETURNING *",
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: "Task not found"
            });
        }

        res.json({
            message: "Task deleted successfully!"
        });

    } catch (error) {
        console.error("Error deleting task:", error.message);

        res.status(500).json({
            error: "Failed to delete task"
        });
    }
});

// POST - User Login
app.post("/api/auth/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                error: "Email and password are required"
            });
        }

        const result = await pool.query(
            "SELECT * FROM users WHERE email = $1",
            [email.trim().toLowerCase()]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({
                error: "Invalid email or password"
            });
        }

        const user = result.rows[0];

        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                error: "Invalid email or password"
            });
        }

        const token = jwt.sign(
            {
                userId: user.id,
                role: user.role,
                employeeId: user.employee_id
            },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );

        res.json({
            message: "Login successful!",
            token,
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                role: user.role,
                employee_id: user.employee_id
            }
        });

    } catch (error) {
        console.error("Login error:", error.message);

        res.status(500).json({
            error: "Login failed"
        });
    }
});

// Employee updates their own assigned task status
app.patch(
    "/api/tasks/:id/status",
    authenticateToken,
    async (req, res) => {
        try {
            const { id } = req.params;
            const { status } = req.body;

            const allowedStatuses = [
                "To Do",
                "In Progress",
                "Completed"
            ];

            if (!allowedStatuses.includes(status)) {
                return res.status(400).json({
                    error: "Invalid task status"
                });
            }

            if (req.user.role === "Employee") {
                const result = await pool.query(
                    `UPDATE tasks
                     SET status = $1
                     WHERE id = $2
                     AND assigned_to = $3
                     RETURNING *`,
                    [status, id, req.user.employeeId]
                );

                if (result.rows.length === 0) {
                    return res.status(403).json({
                        error: "You can only update your assigned tasks"
                    });
                }

                return res.json({
                    message: "Task status updated successfully!",
                    task: result.rows[0]
                });
            }

            const result = await pool.query(
                `UPDATE tasks
                 SET status = $1
                 WHERE id = $2
                 RETURNING *`,
                [status, id]
            );

            if (result.rows.length === 0) {
                return res.status(404).json({
                    error: "Task not found"
                });
            }

            res.json({
                message: "Task status updated successfully!",
                task: result.rows[0]
            });

        } catch (error) {
            console.error("Task status error:", error.message);
            res.status(500).json({
                error: "Failed to update task status"
            });
        }
    }
);

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});