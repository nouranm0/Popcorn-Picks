// Register, log in and log out, saved in this browser only

function getUsers() {
    return JSON.parse(localStorage.getItem("users")) || [];
}

// Scrambles the password so it isn't saved as readable text
async function hashPassword(password) {
    var bytes = new TextEncoder().encode(password);
    var hash = await crypto.subtle.digest("SHA-256", bytes);
    return Array.from(new Uint8Array(hash)).join("-");
}

async function register(event) {
    event.preventDefault();
    var form = document.forms.authForm;
    var username = form.username.value.trim();
    var password = await hashPassword(form.password.value);
    var users = getUsers();

    var taken = users.some(function (user) {
        return user.username.toLowerCase() === username.toLowerCase();
    });

    if (username === "" || taken) {
        document.getElementById("authMsg").textContent =
            taken ? "That username is taken." : "Please write a username.";
        return;
    }

    users.push({ username: username, password: password });
    localStorage.setItem("users", JSON.stringify(users));
    localStorage.setItem("currentUser", username);
    window.location.href = "index.html";
}

async function login(event) {
    event.preventDefault();
    var form = document.forms.authForm;
    var username = form.username.value.trim().toLowerCase();
    var password = await hashPassword(form.password.value);

    var found = getUsers().find(function (user) {
        return user.username.toLowerCase() === username && user.password === password;
    });

    if (!found) {
        document.getElementById("authMsg").textContent = "Wrong username or password.";
        return;
    }

    localStorage.setItem("currentUser", found.username);
    window.location.href = "index.html";
}

function logout() {
    localStorage.removeItem("currentUser");
    location.reload();
}
