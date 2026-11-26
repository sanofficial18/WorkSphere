
function Sidebar({ activePage, setActivePage }) {

    const menuItems = [
        { name: "Dashboard", icon: "📊" },
        { name: "Employees", icon: "👥" },
        { name: "Projects", icon: "📁" },
        { name: "Tasks", icon: "✅" },
        { name: "Reports", icon: "📈" },
        { name: "Settings", icon: "⚙️" }
    ];

    return (
        <aside className="sidebar">

            <h2 className="sidebar-logo">
                WorkSphere
            </h2>

            <nav>
                {menuItems.map((item) => (
                    <button
                        key={item.name}
                        className={
                            activePage === item.name
                                ? "sidebar-link active"
                                : "sidebar-link"
                        }
                        onClick={() => setActivePage(item.name)}
                    >
                        <span>{item.icon}</span>
                        {item.name}
                    </button>
                ))}
            </nav>

        </aside>
    );
}

export default Sidebar;
