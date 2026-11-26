function Navbar(props){
    return(
        <nav className="navbar">
            <h2>WorkSphere</h2>

        <div className="navbar-right">
            <span>Welcome, {props.username}</span><br/>
            <span>{props.role}</span>
            <button onClick={props.onLogout}>Logout</button>
        </div>
        </nav>
    );
}

export default Navbar;