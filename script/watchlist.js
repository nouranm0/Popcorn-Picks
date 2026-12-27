
var IMAGE_URL = "https://image.tmdb.org/t/p/w342";

function startWatchlist() {
    if (!localStorage.getItem("currentUser")) {
        document.getElementById("loginRequired").classList.remove("hidden");
        document.getElementById("stats").classList.add("hidden");
        document.getElementById("watchlistControls").classList.add("hidden");
        document.getElementById("watchlistGrid").classList.add("hidden");
        document.getElementById("watchEmpty").classList.add("hidden");
        return;
    }

    try {
        displayWatchlist();
        updateStats();
    } catch (error) {
        console.error("Could not load the watchlist.", error);

        var emptyMessage = document.getElementById("watchEmpty");
        emptyMessage.textContent =
            "The watchlist could not be loaded. Check the browser console.";
        emptyMessage.className = "watchlist-error";

        document.getElementById("stats").textContent = "";
    }
}

function displayWatchlist() {

    var movies = getWatchlist();

    var grid = document.getElementById("watchlistGrid");
    var emptyMessage = document.getElementById("watchEmpty");

    var searchText =
        document.getElementById("watchSearch").value.toLowerCase();

    var selectedStatus =
        document.getElementById("statusFilter").value;

    var sortOption =
        document.getElementById("sortBy").value;

    // Filter movies
    var filteredMovies = movies.filter(function (movie) {

        var matchesSearch =
            (movie.title || "").toLowerCase().includes(searchText);

        var matchesStatus =
            selectedStatus === "All" ||
            (movie.status || "To Watch") === selectedStatus;

        return matchesSearch && matchesStatus;
    });

    // Sort movies
    filteredMovies.sort(function (a, b) {

        if (sortOption === "title") {
            return (a.title || "").localeCompare(b.title || "");
        }

        if (sortOption === "year") {
            return (b.release_date || "").localeCompare(a.release_date || "");
        }

        if (sortOption === "rating") {
            return (Number(b.userRating) || 0) -
                   (Number(a.userRating) || 0);
        }

        if (sortOption === "tmdb") {
            return (b.vote_average || 0) - (a.vote_average || 0);
        }

        return 0;
    });

    grid.innerHTML = "";

    // Empty watchlist
    if (movies.length === 0) {
        emptyMessage.textContent = "Your watchlist is empty!";
        emptyMessage.style.display = "block";
        return;
    }

    // No matching movies
    if (filteredMovies.length === 0) {
        emptyMessage.textContent = "No movies match your search or filter.";
        emptyMessage.style.display = "block";
        return;
    }

    emptyMessage.style.display = "none";

    // Display movie cards
    filteredMovies.forEach(function (movie) {

        var card = document.createElement("div");
        card.className = "card";

        // Poster
        if (movie.poster_path) {
            var poster = document.createElement("img");
            poster.src = IMAGE_URL + movie.poster_path;
            poster.alt = movie.title;
            card.appendChild(poster);
        }

        // Title
        var title = document.createElement("h3");
        title.textContent = movie.title;
        card.appendChild(title);

        // Year and TMDB Rating
        var info = document.createElement("p");
        info.className = "meta";

        var year = (movie.release_date || "").slice(0, 4);
        var rating = (movie.vote_average || 0).toFixed(1);

        info.textContent = year + " ⭐ " + rating;
        card.appendChild(info);

        // Personal Rating
        if (movie.status === "Watched" && movie.userRating > 0) {

            var userRating = document.createElement("p");
            userRating.className = "user-rating";

            userRating.textContent =
                "Your Rating: " +
                "★".repeat(movie.userRating) +
                "☆".repeat(5 - movie.userRating);

            card.appendChild(userRating);
        }

        // Open Movie Details
        card.style.cursor = "pointer";

        card.addEventListener("click", function () {
            window.location.href = "movie.html?id=" + movie.id;
        });

        // Status
        var status = document.createElement("select");

        ["To Watch", "Watched"].forEach(function (value) {

            var option = document.createElement("option");

            option.value = value;
            option.textContent = value;

            if ((movie.status || "To Watch") === value) {
                option.selected = true;
            }

            status.appendChild(option);
        });

        status.addEventListener("click", function (event) {
            event.stopPropagation();
        });

        status.addEventListener("change", function () {
            updateMovieStatus(movie.id, status.value);
        });

        card.appendChild(status);

        // Remove Button
        var deleteButton = document.createElement("button");
        deleteButton.textContent = "Remove";

        deleteButton.addEventListener("click", function (event) {
            event.stopPropagation();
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
    displayWatchlist();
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

    var confirmDelete = confirm(
        "Are you sure you want to clear your watchlist?"
    );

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
        return movie.status === "Watched" && movie.userRating > 0;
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
