
import { useEffect, useState } from "react";
import axios from "axios";

function EmployeeManagement() {
    const [employees, setEmployees] = useState([]);

    const [formData, setFormData] = useState({
        name: "",
        role: "",
        email: ""
    });

    const [editingId, setEditingId] = useState(null);

    const [searchTerm, setSearchTerm] = useState("");

    const [toast, setToast] = useState({
    message: "",
    type: ""
    });

    // Fetch employees from backend
    async function fetchEmployees() {
        try {
            const response = await axios.get(
                "http://localhost:5000/api/employees"
            );

            setEmployees(response.data);
        } catch (error) {
            console.error("Error fetching employees:", error);
        }
    }

    // Load employees when component opens
    useEffect(() => {
        fetchEmployees();
    }, []);

    const showToast = (message, type) => {
    setToast({
        message: message,
        type: type
    });

    setTimeout(() => {
        setToast({
            message: "",
            type: ""
        });
    }, 3000);
};

    // Handle form submission
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            if (editingId !== null) {
                await axios.put(
                    `http://localhost:5000/api/employees/${editingId}`,
                    formData
                );
                    showToast("Employee updated successfully!", "success");
            } else {
                await axios.post(
                    "http://localhost:5000/api/employees",
                    formData
                );

               showToast("Employee Added successfully!", "success");
            }

            setFormData({
                name: "",
                role: "",
                email: ""
            });

            setEditingId(null);

            await fetchEmployees();

        } catch (error) {
            console.error(
                "Error saving employee:",
                error.response?.data || error.message
            );

                showToast("Failed to save employee", "error");        }
    };

    // Load selected employee into form
    const handleEdit = (employee) => {
        setFormData({
            name: employee.name,
            role: employee.role,
            email: employee.email
        });

        setEditingId(employee.id);
    };

    const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
        "Are you sure you want to delete this employee?"
    );

    if (!confirmDelete) {
        return;
    }

    try {
        await axios.delete(
            `http://localhost:5000/api/employees/${id}`
        );

        showToast("Employee deleted successfully!", "success");
        fetchEmployees();

    } catch (error) {
        console.error("Error deleting employee:", error);
        showToast("Failed to delete employee", "error");
    }
};
    
    const filteredEmployees = employees.filter((employee) => {
        return (
            employee.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            employee.email.toLowerCase().includes(searchTerm.toLowerCase())
        );
    });

    const totalEmployees = employees.length;
    const searchResults = filteredEmployees.length;

    return (
        <div className= "employee-management">
            <h2>Employee Management</h2>
            {toast.message && (
                <div className={`toast-message ${toast.type}`}>
                    {toast.message}
                </div>
        )}
           <div className="employee-stats">

            <div className="stat-card">
                <h3>Total Employees</h3>
                <h2>{totalEmployees}</h2>
            </div>

            <div className="stat-card">
                <h3>Search Results</h3>
                <h2>{searchResults}</h2>
            </div>

        </div>
            <input
                className="employee-search"
                type="text"
                placeholder="Search employees by name or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
            />

            <form className="employee-form" onSubmit={handleSubmit}>
                <input
                    type="text"
                    placeholder="Employee Name"
                    value={formData.name}
                    onChange={(e) =>
                        setFormData({
                            ...formData,
                            name: e.target.value
                        })
                    }
                    required
                />

                <input
                    type="text"
                    placeholder="Employee Role"
                    value={formData.role}
                    onChange={(e) =>
                        setFormData({
                            ...formData,
                            role: e.target.value
                        })
                    }
                    required
                />

                <input
                    type="email"
                    placeholder="Employee Email"
                    value={formData.email}
                    onChange={(e) =>
                        setFormData({
                            ...formData,
                            email: e.target.value
                        })
                    }
                    required
                />

                <button type="submit">
                    {editingId !== null
                        ? "Save Changes"
                        : "Add Employee"}
                </button>

                {editingId !== null && (
                    <button
                        type="button"
                        onClick={() => {
                            setEditingId(null);
                            setFormData({
                                name: "",
                                role: "",
                                email: ""
                            });
                        }}
                    >
                        Cancel Edit
                    </button>
                )}
            </form>

                <table className="employee-table">
    <thead>
        <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Role</th>
            <th>Email</th>
            <th>Actions</th>
        </tr>
    </thead>

    <tbody>
        {filteredEmployees.map((employee) => (
            <tr key={employee.id}>
                <td>{employee.id}</td>
                <td>{employee.name}</td>
                <td>{employee.role}</td>
                <td>{employee.email}</td>

                <td>
                    <button
                        type="button"
                        onClick={() => handleEdit(employee)}
                    >
                        Edit
                    </button>

                    <button
                        type="button"
                        onClick={() => handleDelete(employee.id)}
                    >
                        Delete
                    </button>
                </td>
            </tr>
        ))}
    </tbody>
</table>
            
        </div>
    );
}

export default EmployeeManagement;
