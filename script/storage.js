var STORAGE_KEY = "popcornWatchlist";

function getWatchlist() {
    try {
        var movies = localStorage.getItem(STORAGE_KEY);
        if (!movies) return [];

        var parsedMovies = JSON.parse(movies);
        return Array.isArray(parsedMovies) ? parsedMovies : [];
    } catch (error) {
        console.error("Could not read the saved watchlist.", error);
        return [];
    }
}

function saveWatchlist(movies) {
    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(movies)
    );
}
