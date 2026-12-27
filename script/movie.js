var API_URL = "https://api.themoviedb.org/3";
var IMAGE_URL = "https://image.tmdb.org/t/p/w500";

var currentMovie = null;

// Get movie ID from URL
function startMoviePage() {
    var params = new URLSearchParams(window.location.search);
    var movieId = params.get("id");

    if (!movieId) {
        document.getElementById("movieStatus").textContent =
            "Movie ID is missing!";
        return;
    }

    loadMovieDetails(movieId);
}

// Fetch movie details from TMDB
function loadMovieDetails(movieId) {
    var request = new XMLHttpRequest();

    request.open(
        "GET",
        API_URL + "/movie/" + movieId + "?api_key=" + TMDB_API_KEY
    );

    request.onload = function () {
        if (request.status === 200) {
            currentMovie = JSON.parse(request.responseText);

            displayMovieDetails();
            displayMyActivity();
        } else {
            document.getElementById("movieStatus").textContent =
                "Could not load movie details.";
        }
    };

    request.onerror = function () {
        document.getElementById("movieStatus").textContent =
            "Network error!";
    };

    request.send();
}

// Display movie information
function displayMovieDetails() {
    var container = document.getElementById("movieDetails");

    container.innerHTML = "";

    var poster = document.createElement("img");

    if (currentMovie.poster_path) {
        poster.src = IMAGE_URL + currentMovie.poster_path;
        poster.alt = currentMovie.title;
    }

    var title = document.createElement("h1");
    title.textContent = currentMovie.title;

    var year = document.createElement("p");
    year.textContent =
        "Release Date: " + (currentMovie.release_date || "Unknown");

    var rating = document.createElement("p");
    rating.textContent =
        "TMDB Rating: " + currentMovie.vote_average.toFixed(1) + " ⭐";

    var genres = document.createElement("p");
    genres.textContent =
        "Genres: " + currentMovie.genres.map(function (genre) {
            return genre.name;
        }).join(", ");

    var overview = document.createElement("p");
    overview.textContent = currentMovie.overview || "No description available.";

    var runtime = document.createElement("p");
    runtime.textContent =
        "Runtime: " + (currentMovie.runtime || "Unknown") + " minutes";

    container.appendChild(poster);
    container.appendChild(title);
    container.appendChild(year);
    container.appendChild(rating);
    container.appendChild(genres);
    container.appendChild(runtime);
    container.appendChild(overview);

    document.getElementById("movieStatus").textContent = "";
}
// Find this movie in localStorage
function getCurrentMovieRecord() {
    if (!localStorage.getItem("currentUser")) return null;

    var movies = getWatchlist();

    return movies.find(function (movie) {
        return movie.id === currentMovie.id;
    });
}

// Display personal activity
function displayMyActivity() {
    var record = getCurrentMovieRecord();

    var notInWatchlist = document.getElementById("notInWatchlist");
    var activity = document.getElementById("watchlistActivity");

    if (!record) {
        notInWatchlist.style.display = "block";
        activity.style.display = "none";

        var addButton = document.getElementById("addMovieBtn");
        if (localStorage.getItem("currentUser")) {
            addButton.textContent = "Add to Watchlist";
            addButton.onclick = addCurrentMovie;
        } else {
            addButton.textContent = "Log in to save";
            addButton.onclick = function () {
                window.location.href = "login.html";
            };
        }
        return;
    }

    notInWatchlist.style.display = "none";
    activity.style.display = "block";

    if (record.status === "Watching") {
        record.status = "To Watch";
        record.userRating = 0;
        var savedMovies = getWatchlist();
        savedMovies.forEach(function (movie) {
            if (movie.id === record.id) {
                movie.status = "To Watch";
                movie.userRating = 0;
            }
        });
        saveWatchlist(savedMovies);
    }

    document.getElementById("movieStatusSelect").value = record.status || "To Watch";

    document.getElementById("movieComment").value =
        record.comment || "";

    document.getElementById("ratingSection").style.display =
        record.status === "Watched" ? "block" : "none";
    document.getElementById("commentSection").style.display =
        record.status === "Watched" ? "block" : "none";
    displayStars(record.status === "Watched" ? (record.userRating || 0) : 0);

    document.getElementById("movieStatusSelect").onchange = updateStatus;

    document.getElementById("saveCommentBtn").onclick = saveComment;

    document.getElementById("removeMovieBtn").onclick = removeCurrentMovie;
}

// Add current movie
function addCurrentMovie() {
    if (!localStorage.getItem("currentUser")) {
        window.location.href = "login.html";
        return;
    }

    var movies = getWatchlist();

    var newMovie = {
        id: currentMovie.id,
        title: currentMovie.title,
        poster_path: currentMovie.poster_path,
        release_date: currentMovie.release_date,
        vote_average: currentMovie.vote_average,
        genre_ids: currentMovie.genres.map(function (genre) {
            return genre.id;
        }),
        overview: currentMovie.overview,
        status: "To Watch",
        userRating: 0,
        comment: ""
    };

    movies.push(newMovie);
    saveWatchlist(movies);

    displayMyActivity();
}

// Update status
function updateStatus() {
    var movies = getWatchlist();
    var newStatus = document.getElementById("movieStatusSelect").value;

    movies = movies.map(function (movie) {
        if (movie.id === currentMovie.id) {
            movie.status = newStatus;
            if (newStatus !== "Watched") movie.userRating = 0;
        }
        return movie;
    });

    saveWatchlist(movies);
    document.getElementById("ratingSection").style.display =
        newStatus === "Watched" ? "block" : "none";
    document.getElementById("commentSection").style.display =
        newStatus === "Watched" ? "block" : "none";
    if (newStatus !== "Watched") displayStars(0);
    showActivityMessage("Status updated!");
}

// Display rating stars
function displayStars(rating) {
    var container = document.getElementById("starRating");

    container.innerHTML = "";

    for (var i = 1; i <= 5; i++) {
        var star = document.createElement("button");
        star.type = "button";
        star.className = "rating-star";
        star.setAttribute("aria-label", "Rate " + i + " out of 5 stars");
        star.title = "Rate " + i + " out of 5";
        star.textContent = i <= rating ? "★" : "☆";

        star.addEventListener("click", function (event) {
            var selectedRating = Number(event.currentTarget.value);
            updateRating(selectedRating);
        });

        star.value = i;
        container.appendChild(star);
    }

    document.getElementById("ratingText").textContent =
        rating > 0 ? "Your Rating: " + rating + "/5" : "No rating yet";
}

// Save selected rating
function updateRating(rating) {
    var movies = getWatchlist();
    var record = movies.find(function (movie) {
        return movie.id === currentMovie.id;
    });
    if (!record || record.status !== "Watched") return;

    movies = movies.map(function (movie) {
        if (movie.id === currentMovie.id) {
            movie.userRating = rating;
        }

        return movie;
    });

    saveWatchlist(movies);
    displayStars(rating);
    showActivityMessage("Rating saved!");
}

// Save comment
function saveComment() {
    var comment = document.getElementById("movieComment").value;
    var movies = getWatchlist();

    movies = movies.map(function (movie) {
        if (movie.id === currentMovie.id) {
            movie.comment = comment;
        }

        return movie;
    });

    saveWatchlist(movies);
    showActivityMessage("Comment saved!");
}

// Remove movie
function removeCurrentMovie() {
    var confirmed = confirm("Remove this movie from your watchlist?");

    if (!confirmed) return;

    var movies = getWatchlist();

    movies = movies.filter(function (movie) {
        return movie.id !== currentMovie.id;
    });

    saveWatchlist(movies);
    displayMyActivity();
    showActivityMessage("Movie removed from watchlist.");
}

// Show messages
function showActivityMessage(message) {
    document.getElementById("activityMessage").textContent = message;
}
