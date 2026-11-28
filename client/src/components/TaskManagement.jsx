import { useEffect, useState } from "react";
import api from "../api/axios";

function TaskManagement({ userRole }) {

    const [tasks, setTasks] = useState([]);
    const [editingId, setEditingId] = useState(null);
    const [employees, setEmployees] = useState([]);
    const [projects, setProjects] = useState([]);

    const [formData, setFormData] = useState({
        title: "",
        description: "",
        project_id: "",
        assigned_to: "",
        priority: "Medium",
        status: "To Do",
        due_date: ""
    });

    const fetchTasks = async () => {
    try {
        const response = await api.get(
            "/api/tasks"
        );

        setTasks(response.data);

    } catch (error) {
        console.error("Error fetching tasks:", error);
    }
};

const fetchEmployees = async () => {
    try {
        const response = await api.get(
            "/api/employees"
        );

        setEmployees(response.data);

    } catch (error) {
        console.error("Error fetching employees:", error);
    }
};

const fetchProjects = async () => {
    try {
        const response = await api.get(
            "/api/projects"
        );

        setProjects(response.data);

    } catch (error) {
        console.error("Error fetching projects:", error);
    }
};

useEffect(() => {
    fetchTasks();
    fetchEmployees();
    fetchProjects();
}, []);


const handleSubmit = async (e) => {
    e.preventDefault();

    try {
        const taskData = {
            ...formData,
            project_id: Number(formData.project_id),
            assigned_to: Number(formData.assigned_to)
        };

        if (editingId === null) {
            await api.post(
                "/api/tasks",
                taskData
            );

            alert("Task created successfully!");
        } else {
            await api.put(
                `/api/tasks/${editingId}`,
                taskData
            );

            alert("Task updated successfully!");
        }

        setFormData({
            title: "",
            description: "",
            project_id: "",
            assigned_to: "",
            priority: "Medium",
            status: "To Do",
            due_date: ""
        });

        setEditingId(null);

        await fetchTasks();

    } catch (error) {
        console.error("Error saving task:", error);
        alert("Failed to save task");
    }
};

const handleEdit = (task) => {
    setEditingId(task.id);

    setFormData({
        title: task.title,
        description: task.description || "",
        project_id: task.project_id || "",
        assigned_to: task.assigned_to || "",
        priority: task.priority,
        status: task.status,
        due_date: task.due_date
            ? task.due_date.split("T")[0]
            : ""
    });
};

const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
        "Are you sure you want to delete this task?"
    );

    if (!confirmDelete) return;

    try {
        await api.delete(
            `/api/tasks/${id}`
        );

        alert("Task deleted successfully!");

        await fetchTasks();

    } catch (error) {
        console.error("Error deleting task:", error);
        alert("Failed to delete task");
    }
};


const handleStatusChange = async (taskId, newStatus) => {
    try {
        await api.patch(
            `/api/tasks/${taskId}/status`,
            { status: newStatus }
        );

        await fetchTasks();

        alert("Task status updated successfully!");

    } catch (error) {
        console.error("Error updating task status:", error);

        alert(
            error.response?.data?.error ||
            "Failed to update task status"
        );

        await fetchTasks();
    }
};
    
return (
    <div className="task-management">

        <h2>Task Management</h2>

        {/* Admin-only task creation form */}
        {userRole === "Admin" && (
            <>
                <h3>Create New Task</h3>

                <form className="task-form" onSubmit={handleSubmit}>

                    <input
                        type="text"
                        placeholder="Task Title"
                        required
                        value={formData.title}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                title: e.target.value
                            })
                        }
                    />

                    <textarea
                        placeholder="Task Description"
                        value={formData.description}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                description: e.target.value
                            })
                        }
                    />

                    <label>Select Project</label>
                    <select
                        required
                        value={formData.project_id}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                project_id: e.target.value
                            })
                        }
                    >
                        <option value="">Choose Project</option>

                        {projects.map((project) => (
                            <option key={project.id} value={project.id}>
                                {project.name}
                            </option>
                        ))}
                    </select>

                    <label>Assign Employee</label>
                    <select
                        required
                        value={formData.assigned_to}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                assigned_to: e.target.value
                            })
                        }
                    >
                        <option value="">Choose Employee</option>

                        {employees.map((employee) => (
                            <option key={employee.id} value={employee.id}>
                                {employee.name} - {employee.role}
                            </option>
                        ))}
                    </select>

                    <label>Priority</label>
                    <select
                        value={formData.priority}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                priority: e.target.value
                            })
                        }
                    >
                        <option value="Low">Low</option>
                        <option value="Medium">Medium</option>
                        <option value="High">High</option>
                    </select>

                    <label>Task Status</label>
                    <select
                        value={formData.status}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                status: e.target.value
                            })
                        }
                    >
                        <option value="To Do">To Do</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                    </select>

                    <label>Due Date</label>
                    <input
                        type="date"
                        value={formData.due_date}
                        onChange={(e) =>
                            setFormData({
                                ...formData,
                                due_date: e.target.value
                            })
                        }
                    />

                    <button type="submit">
                        {editingId === null ? "Create Task" : "Update Task"}
                    </button>

                </form>
            </>
        )}

        {/* All users can view tasks */}
        <div className="tasks-list">

            <h3>All Tasks</h3>

            <table className="task-table">

                <thead>
                    <tr>
                        <th>Task ID</th>
                        <th>Task Title</th>
                        <th>Project</th>
                        <th>Assigned Employee</th>
                        <th>Priority</th>
                        <th>Status</th>
                        <th>Due Date</th>

                        {userRole === "Admin" && <th>Actions</th>}
                    </tr>
                </thead>

                <tbody>
                    {tasks.map((task) => (
                        <tr key={task.id}>
                            <td>{task.id}</td>
                            <td>{task.title}</td>
                            <td>{task.project_name || "Not Assigned"}</td>
                            <td>{task.employee_name || "Not Assigned"}</td>
                            <td>{task.priority}</td>
                           <td>
                                {userRole === "Employee" ? (
                                    <select
                                        value={task.status}
                                        onChange={(e) =>
                                            handleStatusChange(task.id, e.target.value)
                                        }
                                        disabled={task.assigned_to !== currentUser.employee_id}
                                    >
                                        <option value="To Do">To Do</option>
                                        <option value="In Progress">In Progress</option>
                                        <option value="Completed">Completed</option>
                                    </select>
                                ) : (
                                    task.status
                                )}
                            </td>
                            <td>
                                {task.due_date
                                    ? task.due_date.split("T")[0]
                                    : "-"}
                            </td>

                            {userRole === "Admin" && (
                                <td>
                                    <button onClick={() => handleEdit(task)}>
                                        Edit
                                    </button>

                                    <button onClick={() => handleDelete(task.id)}>
                                        Delete
                                    </button>
                                </td>
                            )}
                        </tr>
                    ))}
                </tbody>

            </table>
        </div>

    </div>
);

}

export default TaskManagement;