import { useEffect, useState } from "react";
import api from "../api/axios";

function ProjectManagement() {

    const [projects, setProjects] = useState([]);
    const [editingId, setEditingId] = useState(null);

    const [formData, setFormData] = useState({
        name: "",
        description: "",
        status: "Not Started",
        start_date: "",
        due_date: ""
    });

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
        fetchProjects();
    }, []);

    const handleSubmit = async (e) => {
    e.preventDefault();

    try {
        if (editingId === null) {
            // Create new project
            await api.post(
                "api/projects",
                formData
            );

            alert("Project created successfully!");
        } else {
            // Update existing project
            await api.put(
                `/api/projects/${editingId}`,
                formData
            );

            alert("Project updated successfully!");
        }

        setFormData({
            name: "",
            description: "",
            status: "Not Started",
            start_date: "",
            due_date: ""
        });

        setEditingId(null);

        await fetchProjects();

    } catch (error) {
        console.error("Error saving project:", error);
        alert("Failed to save project");
    }
};

    const handleEdit = (project) => {
        setEditingId(project.id);

        setFormData({
            name: project.name,
            description: project.description || "",
            status: project.status,
            start_date: project.start_date
                ? project.start_date.split("T")[0]
                : "",
            due_date: project.due_date
                ? project.due_date.split("T")[0]
                : ""
        });
    };

    const handleDelete = async (id) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this project?"
        );

        if (!confirmDelete) {
            return;
        }

        try {
            await api.delete(
                `/api/projects/${id}`
            );

            alert("Project deleted successfully!");

            await fetchProjects();

        } catch (error) {
            console.error("Error deleting project:", error);
            alert("Failed to delete project");
        }
    };
    return (
    <div className="project-management">

        <h2>Project Management</h2>

        <h3>Create New Project</h3>

        <form className="project-form" onSubmit={handleSubmit}>

            <input
                type="text"
                placeholder="Project Name"
                required
                value={formData.name}
                onChange={(e) =>
                    setFormData({
                        ...formData,
                        name: e.target.value
                    })
                }
            />

            <textarea
                placeholder="Project Description"
                value={formData.description}
                onChange={(e) =>
                    setFormData({
                        ...formData,
                        description: e.target.value
                    })
                }
            />

            <select
                value={formData.status}
                onChange={(e) =>
                    setFormData({
                        ...formData,
                        status: e.target.value
                    })
                }
            >
                <option value="Not Started">Not Started</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
            </select>

            <label>Start Date</label>
            <input
                type="date"
                value={formData.start_date}
                onChange={(e) =>
                    setFormData({
                        ...formData,
                        start_date: e.target.value
                    })
                }
            />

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
                {editingId === null ? "Create Project" : "Update Project"}
            </button>

        </form>
                <div className="projects-list">

            <h3>All Projects</h3>

            <table className="project-table">

                <thead>
                    <tr>
                        <th>Project ID</th>
                        <th>Project Name</th>
                        <th>Description</th>
                        <th>Status</th>
                        <th>Start Date</th>
                        <th>Due Date</th>
                        <th>Actions</th>
                    </tr>
                </thead>

                <tbody>
                    {projects.map((project) => (
                        <tr key={project.id}>
                            <td>{project.id}</td>
                            <td>{project.name}</td>
                            <td>{project.description}</td>
                            <td>{project.status}</td>
                            <td>{project.start_date?.split("T")[0]}</td>
                            <td>{project.due_date?.split("T")[0]}</td>


                             <button onClick={() => handleEdit(project)}>
                                Edit
                            </button>
                            <button onClick={() => handleDelete(project.id)}>
                                Delete
                            </button>
                        </tr>
                    ))}
                </tbody>

            </table>

        </div>

    </div>
);

}

export default ProjectManagement;