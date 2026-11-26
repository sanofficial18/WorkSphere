import { useState } from "react";

function Login({onLogin}){
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");

    const users = [
    {
        username: "Sanghvi",
        password: "admin123",
        role: "Admin"
    },
    {
        username: "Rahul",
        password: "employee123",
        role: "Employee"
    }
];

    function handleLogin(e) {
        e.preventDefault();

        const loggedInUser = users.find(
            (item) => item.username === username &&
                item.password === password
        );

        if (loggedInUser) {
            //alert("Login successful! Welcome " + loggedInUser.username);
            onLogin(loggedInUser);


        } else {
            alert("Invalid username or password");
        }
    }

    return(
        <div className="login-container">
            <h1>WorkSphere</h1>
            <h2>Welcome Back!</h2>
            <p>Login to your account</p>

            <form onSubmit={handleLogin}>
                <input 
                type="text"
                placeholder="Enter UserName"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                />

                <input
                type="password"
                placeholder="Enter Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                />

                <button type="submit">
                    Login
                </button>
            </form>
        </div>
    );
}
export default Login;