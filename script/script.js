// Home page: popular, search, load more, genre filter and surprise me

var API_URL = "https://api.themoviedb.org/3";
var IMAGE_URL = "https://image.tmdb.org/t/p/w342";

var currentPath = "/movie/popular?"; // the list on screen
var currentPage = 1;                 // the last page shown
var allMovies = [];                  // every movie loaded in this list

// Runs when the page loads (see <body onload="startApp()">)
function startApp() {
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
            onSuccess(JSON.parse(request.responseText));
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

    if (genre === "All") {
        return "/movie/popular?";
    }
    return "/discover/movie?with_genres=" + genre + "&sort_by=popularity.desc&";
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

    return allMovies.filter(function (movie) {
        return genre === "All" || movie.genre_ids.indexOf(Number(genre)) !== -1;
    });
}

// Runs when the genre dropdown changes
function filterMovies() {
    if (currentPath.indexOf("/search/") === 0) {
        displayMovies(); // TMDB search has no genre option, so filter the results
    } else {
        loadMovies(getBrowsePath(), 1);
    }
}

function displayMovies() {
    var movies = getShownMovies();
    showMovies(movies);
    document.getElementById("statusMsg").textContent = movies.length ? "" : "No movies found.";
}

// Shows one random movie with its poster and description
function surpriseMe() {
    var movies = getShownMovies();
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

function createCard(movie) {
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

    card.style.cursor = "pointer";

card.addEventListener("click", function (event) {
    event.stopPropagation();
    window.location.href = "movie.html?id=" + movie.id;
});


    var info = document.createElement("p");
    info.className = "meta";
    var year = (movie.release_date || "").slice(0, 4);
    var rating = (movie.vote_average || 0).toFixed(1);
    info.textContent = year + " ⭐ " + rating;
    card.appendChild(info);

    // Show user's personal rating
var watchlist = getWatchlist();

var savedMovie = watchlist.find(function (item) {
    return item.id === movie.id;
});

if (savedMovie && savedMovie.userRating > 0) {

    var userRating = document.createElement("p");

    userRating.className = "user-rating";

    userRating.textContent =
        "Your Rating: " +
        "★".repeat(savedMovie.userRating) +
        "☆".repeat(5 - savedMovie.userRating);

    card.appendChild(userRating);
}

    var button = document.createElement("button");
    button.textContent = "Add to Watchlist";
    card.appendChild(button);
    button.addEventListener("click", function () {
        event.stopPropagation(); 
        addToWatchlist(movie);
        button.textContent = "Added!";
        button.disabled = true;
    });
    return card;
}

function addToWatchlist(movie) {
    var watchlist = getWatchlist();

    var alreadyExists = watchlist.some(function (item) {
        return item.id === movie.id;
    });

    if (alreadyExists) {
        alert("This movie is already in your watchlist!");
        return;
    }

    movie.status = "To Watch";
    movie.userRating = 0;
    movie.comment = "";

    watchlist.push(movie);
    saveWatchlist(watchlist);
}

function showMovies(movies) {
    var grid = document.getElementById("movieGrid");
    grid.innerHTML = "";

    movies.forEach(function (movie) {
        grid.appendChild(createCard(movie));
    });
}

function Watchlist(){
    window.location.href = "../pages/watchlist.html";
}

function addToWatchlist(movie) {
    var watchlist = getWatchlist();

    var alreadyExists = watchlist.some(function (item) {
        return item.id === movie.id;
    });

    if (alreadyExists) {
        alert("This movie is already in your watchlist!");
        return;
    }

    movie.status = "To Watch";
    movie.userRating = 0;
    movie.comment = "";

    watchlist.push(movie);
    saveWatchlist(watchlist);
}
function clearMyData() {
    if (confirm("Are you sure you want to clear all your data? This cannot be undone.")) {
        localStorage.clear();
        location.reload();
    }
}
