function login() {
    const user = document.getElementById('username').value;
    const pass = document.getElementById('password').value;
    const msg = document.getElementById('message');

    if (user === 'admin' && pass === 'admin123') {
        sessionStorage.setItem("adminLoggedIn", "true");
        window.location.href = "dashboard.html";
    } else {
        msg.innerHTML = '<p style="color:red">Invalid credentials.</p>';
    }
}
