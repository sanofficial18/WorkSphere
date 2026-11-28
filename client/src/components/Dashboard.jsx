
import { useEffect, useState } from "react";
import api from "../api/axios";

function Dashboard() {
    const [employeeCount, setEmployeeCount] = useState(0);
    const [projectCount, setProjectCount] = useState(0);
    const [activeProjects, setActiveProjects] = useState(0);
    const [recentEmployees, setRecentEmployees] = useState([]);
    const [taskCount, setTaskCount] = useState(0);
    const [todoTasks, setTodoTasks] = useState(0);
    const [inProgressTasks, setInProgressTasks] = useState(0);
    const [completedTasks, setCompletedTasks] = useState(0);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const employeeResponse = await api.get(
                    "/api/employees"
                );

                const projectResponse = await api.get(
                    "/api/projects"
                );

                setEmployeeCount(employeeResponse.data.length);
                const latestEmployees = [...employeeResponse.data]
                    .sort((a, b) => b.id - a.id)
                    .slice(0, 5);

                setRecentEmployees(latestEmployees);

                setProjectCount(projectResponse.data.length);

                const activeCount = projectResponse.data.filter(
                    (project) => project.status === "In Progress"
                ).length;

                setActiveProjects(activeCount);

                const taskResponse = await api.get("/api/tasks");
                setTaskCount(taskResponse.data.length);

                const todoCount = taskResponse.data.filter(
                    (task) => task.status === "To Do"
                ).length;
                setTodoTasks(todoCount);

                const inProgressCount = taskResponse.data.filter(
                    (task) => task.status === "In Progress"
                ).length;
                setInProgressTasks(inProgressCount);

                const completedCount = taskResponse.data.filter(
                    (task) => task.status === "Completed"
                ).length;
                setCompletedTasks(completedCount);

            } catch (error) {
                console.error("Dashboard data error:", error);
            }
        };

        fetchDashboardData();
    }, []);

    return (
        <div className="dashboard-content">

            <h2>Dashboard Overview</h2>
            <p>Welcome to your WorkSphere workspace!</p>

            <div className="dashboard-stats">

             <div className="dashboard-card">
                    <h3>Total Employees</h3>
                    <h1>{employeeCount}</h1>
                </div>

                <div className="dashboard-card">
                    <h3>Total Projects</h3>
                    <h1>{projectCount}</h1>
                </div>
        
                <div className="dashboard-card">
                    <h3>Active Projects</h3>
                    <h1>{activeProjects}</h1>
                </div>

                <div className="dashboard-card">
                    <h3>Total Tasks</h3>
                    <h1>{taskCount}</h1>
                </div>

                <div className="dashboard-card">
                    <h3>To Do Tasks</h3>
                    <h1>{todoTasks}</h1>
                </div>

                <div className="dashboard-card">
                    <h3>In Progress Tasks</h3>
                    <h1>{inProgressTasks}</h1>
                </div>

                <div className="dashboard-card">
                    <h3>Completed Tasks</h3>
                    <h1>{completedTasks}</h1>
                </div>

            </div>

            <div className="recent-employees">
            <h2>Recent Employees</h2>

            <table className="employee-table">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Role</th>
                        <th>Email</th>
                    </tr>
                </thead>

                <tbody>
                    {recentEmployees.map((employee) => (
                        <tr key={employee.id}>
                            <td>{employee.id}</td>
                            <td>{employee.name}</td>
                            <td>{employee.role}</td>
                            <td>{employee.email}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>


            </div>

    );
}

export default Dashboard;
