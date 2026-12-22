// Home page: popular movies, search and load more

var API_URL = "https://api.themoviedb.org/3";
var IMAGE_URL = "https://image.tmdb.org/t/p/w342";

var currentPath = "/movie/popular?"; // the list on screen
var currentPage = 1;                 // the last page shown

// Runs when the page loads (see <body onload="startApp()">)
function startApp() {
    loadMovies(currentPath, 1);

    // Pressing Enter in the search box also searches
    document.getElementById("searchBox").addEventListener("keydown", function (event) {
        if (event.key === "Enter") {
            searchMovies();
        }
    });
}

function searchMovies() {
    var text = document.getElementById("searchBox").value.trim();

    if (text === "") {
        loadMovies("/movie/popular?", 1);
    } else {
        loadMovies("/search/movie?query=" + encodeURIComponent(text) + "&", 1);
    }
}

function loadMoreMovies() {
    loadMovies(currentPath, currentPage + 1);
}

function loadMovies(path, page) {
    var status = document.getElementById("statusMsg");
    var button = document.getElementById("loadMoreBtn");

    if (typeof TMDB_API_KEY === "undefined") {
        status.textContent = "config.js is missing or not loaded.";
        return;
    }

    status.textContent = "Loading movies...";
    button.disabled = true; // stops double clicks

    var request = new XMLHttpRequest();
    request.open("GET", API_URL + path + "page=" + page + "&api_key=" + TMDB_API_KEY);

    request.onload = function () {
        button.disabled = false;

        if (request.status !== 200) {
            status.textContent = "Could not load movies (error " + request.status + ").";
            return;
        }

        var data = JSON.parse(request.responseText);
        currentPath = path;
        currentPage = page;

        // A new list replaces the old cards; load more adds to them
        if (page === 1) {
            document.getElementById("movieGrid").innerHTML = "";
        }

        showMovies(data.results);
        status.textContent = (page === 1 && data.results.length === 0) ? "No movies found." : "";

        // Hide the button when there are no more pages
        button.style.display = page < data.total_pages ? "" : "none";
    };

    request.onerror = function () {
        button.disabled = false;
        status.textContent = "Network error. Check your internet connection.";
    };

    request.send();
}

function showMovies(movies) {
    var grid = document.getElementById("movieGrid");

    movies.forEach(function (movie) {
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

        var info = document.createElement("p");
        info.className = "meta";
        var year = (movie.release_date || "").slice(0, 4);
        info.textContent = year + " ⭐ " + movie.vote_average.toFixed(1);
        card.appendChild(info);

        grid.appendChild(card);
    });
}