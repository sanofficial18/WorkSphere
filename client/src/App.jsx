
import { useState } from "react";
import Dashboard from "./components/Dashboard";
import Login from "./components/Login";
import Navbar from "./components/navbar";
import Sidebar from "./components/Sidebar";
import EmployeeManagement from "./components/EmployeeManagement";
import ProjectManagement from "./components/ProjectManagement";
import TaskManagement from "./components/TaskManagement";
import "./App.css";

function App() {
    const [user, setUser] = useState(null);
    const [activePage, setActivePage] = useState("Dashboard");

    return (
        <div>
            {user === null ? (
                <Login onLogin={setUser} />
            ) : (
                <div className="app-layout">

                   <Sidebar
                        activePage={activePage}
                        setActivePage={setActivePage}
                        userRole={user.role}
                    />

                    <main className="main-content">

                        <Navbar
                            username={user.username}
                            role={user.role}
                            onLogout={() => {
                            localStorage.removeItem("token");
                            setUser(null);
                            setActivePage("Dashboard");
                        }}
                                                />
                            {activePage === "Dashboard" && (
                                <Dashboard />
                            )}

                        {activePage === "Employees" && (
                            user.role === "Admin" ? (
                                <EmployeeManagement />
                            ) : (
                                <div className="page-content">
                                    <h2>Access Denied</h2>
                                    <p>You don't have permission to access Employee Management.</p>
                                </div>
                            )
                        )}

                      {activePage === "Projects" && (
                            <ProjectManagement />
                    )}

                   {activePage === "Tasks" && (
                        <TaskManagement currentUser={user} userRole={user.role} />                    )}
                    
                    {activePage === "Reports" && (
                            <div className="page-content">
                                <h2>Reports</h2>
                                <p>Reports page coming soon.</p>
                            </div>
                        )}

                        {activePage === "Settings" && (
                            <div className="page-content">
                                <h2>Settings</h2>
                                <p>Settings page coming soon.</p>
                            </div>
                        )}

                    </main>
                </div>
            )}
        </div>
    );
}

export default App;
