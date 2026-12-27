// Home page: popular, search, load more, genre filter and surprise me

var API_URL = "https://api.themoviedb.org/3";
var IMAGE_URL = "https://image.tmdb.org/t/p/w342";

var currentPath = "/movie/popular?"; // the list on screen
var currentPage = 1;                 // the last page shown
var allMovies = [];                  // every movie loaded in this list

// Runs when the page loads (see <body onload="startApp()">)
function startApp() {
    startExtras();
    loadGenres();
    loadMovies(currentPath, 1);

    // Pressing Enter in the search box also searches
    document.getElementById("searchBox").addEventListener("keydown", function (event) {
        if (event.key === "Enter") {
            searchMovies();
        }
    });
}

// Gets JSON from TMDB, then gives it to onSuccess
function getJSON(path, onSuccess) {
    var status = document.getElementById("statusMsg");

    if (typeof TMDB_API_KEY === "undefined") {
        status.textContent = "config.js is missing or not loaded.";
        return;
    }

    var request = new XMLHttpRequest();
    request.open("GET", API_URL + path + "api_key=" + TMDB_API_KEY);

    request.onload = function () {
        if (request.status === 200) {
            var data;
            try {
                data = JSON.parse(request.responseText);
            } catch (error) {
                console.error("TMDB returned invalid JSON.", error);
                status.textContent = "The movie service returned an invalid response.";
                return;
            }
            onSuccess(data);
        } else {
            status.textContent = "Could not load movies (error " + request.status + ").";
        }
    };

    request.onerror = function () {
        status.textContent = "Network error. Check your internet connection.";
    };

    request.send();
}

// Fills the genre dropdown
function loadGenres() {
    getJSON("/genre/movie/list?", function (data) {
        var select = document.getElementById("genreSelect");

        data.genres.forEach(function (genre) {
            var option = document.createElement("option");
            option.value = genre.id;
            option.textContent = genre.name;
            select.appendChild(option);
        });
    });
}

// The list to show when there is no search: popular, or the chosen genre
function getBrowsePath() {
    var genre = document.getElementById("genreSelect").value;
    var rating = document.getElementById("ratingSelect").value;
    var sort = document.getElementById("sortSelect").value;

    if (genre === "All" && rating === "0" && sort === "popular") {
        return "/movie/popular?";
    }

    var path = "/discover/movie?";
    if (genre !== "All") {
        path += "with_genres=" + genre + "&";
    }
    if (rating !== "0") {
        path += "vote_average.gte=" + rating + "&";
    }
    // vote_count skips movies rated by only a few people
    if (rating !== "0" || sort === "rating") {
        path += "vote_count.gte=100&";
    }

    if (sort === "rating") {
        path += "sort_by=vote_average.desc&";
    } else if (sort === "year") {
        var today = new Date().toISOString().slice(0, 10); // no unreleased movies
        path += "sort_by=primary_release_date.desc&primary_release_date.lte=" + today + "&";
    } else {
        path += "sort_by=popularity.desc&";
    }
    return path;
}

function searchMovies() {
    var text = document.getElementById("searchBox").value.trim();

    if (text === "") {
        loadMovies(getBrowsePath(), 1);
    } else {
        loadMovies("/search/movie?query=" + encodeURIComponent(text) + "&", 1);
    }
}

function loadMoreMovies() {
    loadMovies(currentPath, currentPage + 1);
}

function loadMovies(path, page) {
    document.getElementById("statusMsg").textContent = "Loading movies...";

    getJSON(path + "page=" + page + "&", function (data) {
        currentPath = path;
        currentPage = page;
        allMovies = page === 1 ? data.results : allMovies.concat(data.results);
        displayMovies();

        var button = document.getElementById("loadMoreBtn");
        button.style.display = page < data.total_pages ? "" : "none";
    });
}

// The loaded movies that match the chosen genre
function getShownMovies() {
    var genre = document.getElementById("genreSelect").value;
    var rating = Number(document.getElementById("ratingSelect").value);

    return allMovies.filter(function (movie) {
        var genreIds = movie.genre_ids || [];
        var genreOk = genre === "All" || genreIds.indexOf(Number(genre)) !== -1;
        return genreOk && movie.vote_average >= rating;
    });
}

// Runs when the genre dropdown changes
function filterMovies() {
    if (isFixedList()) {
        displayMovies(); // TMDB search has no genre option, so filter the results
    } else {
        loadMovies(getBrowsePath(), 1);
    }
}

function displayMovies() {
    var movies = getShownMovies();
    var sort = document.getElementById("sortSelect").value;
    if (isFixedList() && sort !== "popular") {
        movies.sort(function (a, b) {
            if (sort === "rating") {
                return b.vote_average - a.vote_average;
            }
            return (b.release_date || "").localeCompare(a.release_date || "");
        });
    }
    showMovies(movies);
    document.getElementById("statusMsg").textContent = movies.length ? "" : "No movies found.";
}

// Picks from the first 20 pages of TMDB (about 400 movies)
function surpriseMe() {
    // During a search, pick from the search results
    if (isFixedList()) {
        showSurprise(getShownMovies());
        return;
    }

    var box = document.getElementById("surpriseBox");
    box.textContent = "🎲 Picking a movie...";
    box.classList.remove("hidden");

    var page = Math.floor(Math.random() * 20) + 1;
    getJSON(getBrowsePath() + "page=" + page + "&", function (data) {
        if (data.results.length > 0) {
            showSurprise(data.results);
        } else {
            getJSON(getBrowsePath() + "page=1&", function (first) {
                showSurprise(first.results);
            });
        }
    });
}

function showSurprise(movies) {
    var box = document.getElementById("surpriseBox");
    box.innerHTML = "";

    if (movies.length === 0) {
        box.textContent = "No movies to pick from.";
    } else {
        var pick = movies[Math.floor(Math.random() * movies.length)];
        var card = createCard(pick);
        card.style.maxWidth = "250px";
        card.style.margin = "0 auto";

        var description = document.createElement("p");
        description.className = "description";
        description.textContent = pick.overview;
        card.appendChild(description);

        box.appendChild(card);
    }

    box.classList.remove("hidden");
}

function createCard(movie, savedMovies) {
    var card = document.createElement("div");
    card.className = "card";

    if (movie.poster_path) {
        var poster = document.createElement("img");
        poster.src = IMAGE_URL + movie.poster_path;
        poster.alt = movie.title;
        card.appendChild(poster);
    }

    var title = document.createElement("h3");
    title.textContent = movie.title;
    card.appendChild(title);

    // Clicking the card opens the details page
    card.style.cursor = "pointer";
    card.addEventListener("click", function () {
        window.location.href = "movie.html?id=" + movie.id;
    });

    var info = document.createElement("p");
    info.className = "meta";
    var year = (movie.release_date || "").slice(0, 4);
    var rating = (movie.vote_average || 0).toFixed(1);
    info.textContent = year + " ⭐ " + rating;
    card.appendChild(info);

    // Show the user's own rating
    var isLoggedIn = Boolean(localStorage.getItem("currentUser"));
    var savedMovie = isLoggedIn && (savedMovies || getWatchlist()).find(function (item) {
        return item.id === movie.id;
    });

    if (savedMovie && savedMovie.status === "Watched" && savedMovie.userRating > 0) {
        var userRating = document.createElement("p");
        userRating.className = "user-rating";
        userRating.textContent = "Your Rating: " +
            "★".repeat(savedMovie.userRating) +
            "☆".repeat(5 - savedMovie.userRating);
        card.appendChild(userRating);
    }

    var button = document.createElement("button");
    button.textContent = savedMovie
        ? "In Watchlist"
        : isLoggedIn ? "Add to Watchlist" : "Log in to save";
    button.disabled = Boolean(savedMovie);
    button.addEventListener("click", function (event) {
        event.stopPropagation(); // don't open the details page
        if (!isLoggedIn) {
            window.location.href = "login.html";
            return;
        }
        if (addToWatchlist(movie)) {
            button.textContent = "Added!";
            button.disabled = true;
        }
    });
    card.appendChild(button);

    return card;
}

function showMovies(movies) {
    var grid = document.getElementById("movieGrid");
    var savedMovies = localStorage.getItem("currentUser") ? getWatchlist() : [];
    grid.innerHTML = "";

    movies.forEach(function (movie) {
        grid.appendChild(createCard(movie, savedMovies));
    });
}

function Watchlist() {
    window.location.href = localStorage.getItem("currentUser")
        ? "watchlist.html"
        : "login.html";
}

function addToWatchlist(movie) {
    if (!localStorage.getItem("currentUser")) return false;

    var watchlist = getWatchlist();

    var alreadyExists = watchlist.some(function (item) {
        return item.id === movie.id;
    });

    if (alreadyExists) {
        return false;
    }

    var savedMovie = Object.assign({}, movie, {
        status: "To Watch",
        userRating: 0,
        comment: ""
    });

    watchlist.push(savedMovie);
    saveWatchlist(watchlist);
    return true;
}

function clearMyData() {
    if (confirm("Clear your watchlist? This cannot be undone.")) {
        localStorage.removeItem(getUserKey("popcornWatchlist"));
        localStorage.removeItem(getUserKey("visits"));
        location.reload();
    }
}

// Greeting and visit counter
function startExtras() {
    showGreeting();
}

// Only logged-in users get a greeting, with their own visit count
function showGreeting() {
    var name = localStorage.getItem("currentUser");
    var text = "";

    if (name) {
        var key = "visits_" + name;
        var visits = Number(localStorage.getItem(key)) + 1;
        localStorage.setItem(key, visits);
        text = "Hello, " + name + "! Visits: " + visits;
    }

    document.getElementById("greeting").textContent = text;
    document.getElementById("authLinks").style.display = name ? "none" : "";
    document.getElementById("logoutBtn").style.display = name ? "" : "none";
}
// Switches tab and resets the search and filters
function showTab(path) {
    document.getElementById("searchBox").value = "";
    document.getElementById("genreSelect").value = "All";
    document.getElementById("ratingSelect").value = "0";
    document.getElementById("sortSelect").value = "popular";
    loadMovies(path, 1);
}

// Lists that TMDB can't filter, so we filter them ourselves
function isFixedList() {
    return currentPath.indexOf("/search/") === 0 ||
        currentPath.indexOf("/movie/top_rated") === 0 ||
        currentPath.indexOf("primary_release_date.gte") !== -1;
}
// Movies first released in cinemas in the last 45 days
function showNowPlaying() {
    var today = new Date();
    var start = new Date();
    start.setDate(today.getDate() - 45);

    showTab("/discover/movie?primary_release_date.gte=" + start.toISOString().slice(0, 10) +
        "&primary_release_date.lte=" + today.toISOString().slice(0, 10) +
        "&with_release_type=2|3&sort_by=popularity.desc&");
}
