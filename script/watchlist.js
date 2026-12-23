var IMAGE_URL = "https://image.tmdb.org/t/p/w342";

function startWatchlist() {
    try {
        displayWatchlist();
        updateStats();
    } catch (error) {
        console.error("Could not load the watchlist.", error);
        var emptyMessage = document.getElementById("watchEmpty");
        emptyMessage.textContent = "The watchlist could not be loaded. Open this page through a local web server and check the browser console for details.";
        emptyMessage.className = "watchlist-error";
        document.getElementById("stats").textContent = "";
    }
}

// Display all movies
function displayWatchlist() {
    var movies = getWatchlist();
    var grid = document.getElementById("watchlistGrid");
    var emptyMessage = document.getElementById("watchEmpty");

    grid.innerHTML = "";

    if (movies.length === 0) {
        emptyMessage.style.display = "block";
        return;
    }

    emptyMessage.style.display = "none";

    movies.forEach(function (movie) {
        var card = document.createElement("div");
        card.className = "card";

        // Movie poster
        if (movie.poster_path) {
            var poster = document.createElement("img");
            poster.src = IMAGE_URL + movie.poster_path;
            poster.alt = movie.title;
            card.appendChild(poster);
        }

        // Movie title
        var title = document.createElement("h3");
        title.textContent = movie.title;
        card.appendChild(title);

        // Movie year
        var year = document.createElement("p");
        year.textContent = (movie.release_date || "").slice(0, 4);
        card.appendChild(year);

        // Status dropdown
        var status = document.createElement("select");

        ["To Watch", "Watching", "Watched"].forEach(function (value) {
            var option = document.createElement("option");
            option.value = value;
            option.textContent = value;

            if ((movie.status || "To Watch") === value) {
                option.selected = true;
            }

            status.appendChild(option);
        });

        status.addEventListener("change", function () {
            updateMovieStatus(movie.id, status.value);
        });

        card.appendChild(status);

        // Delete button
        var deleteButton = document.createElement("button");
        deleteButton.textContent = "Remove";

        deleteButton.addEventListener("click", function () {
            deleteMovie(movie.id);
        });

        card.appendChild(deleteButton);

        grid.appendChild(card);
    });
}

// Update movie status
function updateMovieStatus(movieId, newStatus) {
    var movies = getWatchlist();

    movies = movies.map(function (movie) {
        if (movie.id === movieId) {
            movie.status = newStatus;
        }

        return movie;
    });

    saveWatchlist(movies);
    updateStats();
}

// Delete one movie
function deleteMovie(movieId) {
    var movies = getWatchlist();

    movies = movies.filter(function (movie) {
        return movie.id !== movieId;
    });

    saveWatchlist(movies);
    displayWatchlist();
    updateStats();
}

// Clear all movies
function clearWatchlist() {
    var confirmDelete = confirm("Are you sure you want to clear your watchlist?");

    if (!confirmDelete) return;

    saveWatchlist([]);
    displayWatchlist();
    updateStats();
}

// Display statistics
function updateStats() {
    var movies = getWatchlist();

    var total = movies.length;

    var watched = movies.filter(function (movie) {
        return movie.status === "Watched";
    }).length;

    var ratedMovies = movies.filter(function (movie) {
        return movie.userRating > 0;
    });

    var average = 0;

    if (ratedMovies.length > 0) {
        var sum = ratedMovies.reduce(function (total, movie) {
            return total + Number(movie.userRating);
        }, 0);

        average = (sum / ratedMovies.length).toFixed(1);
    }

    document.getElementById("stats").innerHTML =
        "<p>Total Movies: " + total + "</p>" +
        "<p>Watched: " + watched + "</p>" +
        "<p>Average Rating: " + average + "</p>";
}
