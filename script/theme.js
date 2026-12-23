// Apply saved theme when page loads
function applyTheme() {
    var savedTheme = localStorage.getItem("popcornTheme") || "light";

    document.body.classList.toggle("dark-mode", savedTheme === "dark");

    updateThemeButton(savedTheme);
}

// Toggle between dark and light mode
function toggleTheme() {
    var currentTheme = localStorage.getItem("popcornTheme") || "light";

    var newTheme = currentTheme === "light" ? "dark" : "light";

    localStorage.setItem("popcornTheme", newTheme);

    document.body.classList.toggle("dark-mode", newTheme === "dark");

    updateThemeButton(newTheme);
}

// Update button text
function updateThemeButton(theme) {
    var button = document.getElementById("themeToggle");

    if (button) {
        button.textContent = theme === "dark"
            ? "☀️ Light Mode"
            : "🌙 Dark Mode";
    }
}