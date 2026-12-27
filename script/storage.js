// Each user gets their own saved data; guests share the original one
function getUserKey(base) {
    var user = localStorage.getItem("currentUser");
    return user ? base + "_" + user : base;
}

function getWatchlist() {
    try {
        var movies = localStorage.getItem(getUserKey("popcornWatchlist"));
        if (!movies) return [];

        var parsedMovies = JSON.parse(movies);
        return Array.isArray(parsedMovies) ? parsedMovies : [];
    } catch (error) {
        console.error("Could not read the saved watchlist.", error);
        return [];
    }
}

function saveWatchlist(movies) {
    localStorage.setItem(getUserKey("popcornWatchlist"), JSON.stringify(movies));
}