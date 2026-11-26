
import { useState } from "react";
import Login from "./components/Login";
import Navbar from "./components/navbar";
import Sidebar from "./components/Sidebar";
import EmployeeManagement from "./components/EmployeeManagement";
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
                    />

                    <main className="main-content">

                        <Navbar
                            username={user.username}
                            role={user.role}
                            onLogout={() => {
                                setUser(null);
                                setActivePage("Dashboard");
                            }}
                        />

                        {activePage === "Dashboard" && (
                            <div className="page-content">
                                <h2>Welcome to WorkSphere Dashboard!</h2>
                                <p>Hello, {user.username}!</p>
                            </div>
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
                            <div className="page-content">
                                <h2>Projects</h2>
                                <p>Projects page coming soon.</p>
                            </div>
                        )}

                        {activePage === "Tasks" && (
                            <div className="page-content">
                                <h2>Tasks</h2>
                                <p>Tasks page coming soon.</p>
                            </div>
                        )}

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
