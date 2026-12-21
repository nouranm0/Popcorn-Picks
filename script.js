// ===== Popcorn Picks - script.js (uses the TMDB movie API) =====

var BASE_URL = "https://api.themoviedb.org/3";
var IMG_URL = "https://image.tmdb.org/t/p/w300";

// ---- Global variables ----
var genreMap = {};      // genre id -> genre name, e.g. 28 -> "Action"
var movies = [];        // movies currently shown/loaded
var watchlist = [];     // movie objects saved by the user
var customMovies = [];  // movies added with the form
var currentPage = 1;
var currentQuery = "";  // "" = popular movies, otherwise a search text

// Global error handler (onerror)
window.onerror = function (message) {
    console.log("Unexpected error: " + message);
    return false;
};

// ===== START (called by <body onload>) =====
function startApp() {
    try {
        customMovies = JSON.parse(localStorage.getItem("myMovies")) || [];
        watchlist = JSON.parse(localStorage.getItem("watchlist")) || [];
    } catch (err) {
        customMovies = [];
        watchlist = [];
    }

    showGreeting();
    countVisits();
    showWatchlist();

    document.getElementById("year").textContent = new Date().getFullYear();
    updateClock();
    setInterval(updateClock, 1000);

    document.getElementById("tip").addEventListener("click", hideTip);
    document.getElementById("movieGrid").addEventListener("click", gridClick);   // event delegation
    document.getElementById("searchBox").addEventListener("keydown", function (e) {
        if (e.key === "Enter") {
            searchMovies();
        }
    });

    if (typeof TMDB_API_KEY === "undefined" || TMDB_API_KEY === "PASTE_YOUR_KEY_HERE") {
        document.getElementById("statusMsg").textContent =
            "Open config.js and paste your TMDB API key first.";
        return;
    }

    // First load the genre names, then the popular movies
    getJSON("/genre/movie/list", "", function (data) {
        data.genres.forEach(function (g) {
            genreMap[g.id] = g.name;
        });
        fillGenres();
        loadMovies(1, false);
    }, showError);
}

// ===== AJAX: XMLHttpRequest helper =====
function getJSON(path, extraParams, onSuccess, onFail) {
    var url = BASE_URL + path + "?api_key=" + TMDB_API_KEY + "&language=en-US" + extraParams;
    var xhr = new XMLHttpRequest();
    xhr.open("GET", url, true);                      // true = asynchronous

    xhr.onreadystatechange = function () {
        if (xhr.readyState === 4) {                  // request finished
            if (xhr.status === 200) {
                try {
                    onSuccess(JSON.parse(xhr.responseText));   // JSON text -> object
                } catch (err) {
                    onFail("Could not read the server answer.");
                }
            } else if (xhr.status === 401) {
                onFail("Invalid API key. Check config.js.");
            } else {
                onFail("Server error (" + xhr.status + ").");
            }
        }
    };
    xhr.onerror = function () {
        onFail("Network error. Check your internet connection.");
    };
    xhr.send();
}

function showError(message) {
    document.getElementById("statusMsg").textContent = "⚠ " + message;
}

// Turn one API movie into the simple object our page uses
function convertMovie(m) {
    return {
        id: m.id,
        title: m.title,
        year: m.release_date ? m.release_date.substring(0, 4) : "N/A",
        genres: (m.genre_ids || []).map(function (id) { return genreMap[id]; }).filter(Boolean),
        rating: m.vote_average ? m.vote_average.toFixed(1) : "N/A",
        poster: m.poster_path ? IMG_URL + m.poster_path : "",
        desc: m.overview || "No description."
    };
}

// Load popular movies or search results (page 1, 2, 3 ...)
function loadMovies(page, append) {
    var path = currentQuery === "" ? "/movie/popular" : "/search/movie";
    var params = "&page=" + page;
    if (currentQuery !== "") {
        params += "&query=" + encodeURIComponent(currentQuery);
    }

    document.getElementById("statusMsg").textContent = "Loading...";

    getJSON(path, params, function (data) {
        var list = data.results.map(convertMovie);
        if (append) {
            movies = movies.concat(list);
        } else {
            movies = (currentQuery === "" ? customMovies : []).concat(list);
        }
        currentPage = page;
        filterMovies();
    }, showError);
}

function searchMovies() {
    currentQuery = document.getElementById("searchBox").value.trim();
    document.getElementById("genreSelect").value = "All";
    loadMovies(1, false);
}

function loadMoreMovies() {
    loadMovies(currentPage + 1, true);
}

// ===== BOM + Web Storage =====
function showGreeting() {
    var name = localStorage.getItem("popcornName");      // persists forever
    if (!name) {
        name = prompt("Welcome to Popcorn Picks! What is your name?");
        if (!name || name.trim() === "") {
            name = "Movie Fan";
        }
        localStorage.setItem("popcornName", name.trim());
    }
    document.getElementById("greeting").textContent =
        "Hello, " + name + "! What are we watching tonight?";
}

function countVisits() {
    var visits = Number(sessionStorage.getItem("visits")) || 0;   // only for this tab
    visits = visits + 1;
    sessionStorage.setItem("visits", visits);
    document.getElementById("visits").textContent = visits;
}

function clearMyData() {
    if (confirm("This will delete your name, watchlist and added movies. Continue?")) {
        localStorage.clear();
        sessionStorage.clear();
        location.reload();
    }
}

function updateClock() {
    document.getElementById("clock").textContent = new Date().toLocaleTimeString();
}

function hideTip() {
    var tip = document.getElementById("tip");
    tip.textContent = "Tip dismissed. This click listener has been removed.";
    tip.removeEventListener("click", hideTip);
}

// ===== DOM =====
function fillGenres() {
    var select = document.getElementById("genreSelect");
    for (var id in genreMap) {
        var option = document.createElement("option");
        option.value = genreMap[id];
        option.textContent = genreMap[id];
        select.appendChild(option);
    }
}

function showMovies(list) {
    var grid = document.getElementById("movieGrid");
    grid.innerHTML = "";

    var status = document.getElementById("statusMsg");
    if (list.length === 0) {
        status.textContent = "No movies found. Try another search.";
        return;
    }
    status.textContent = "Showing " + list.length + " movie(s).";

    list.forEach(function (movie) {
        var card = document.createElement("div");
        card.className = "card";

        var poster;
        if (movie.poster !== "") {
            poster = document.createElement("img");
            poster.src = movie.poster;
            poster.alt = movie.title;
        } else {
            poster = document.createElement("div");
            poster.className = "poster";
            poster.textContent = "🎬";
        }

        var title = document.createElement("h3");
        title.textContent = movie.title;

        var meta = document.createElement("p");
        meta.className = "meta";
        meta.textContent = movie.genres.join(", ") + " | " + movie.year + " | ⭐ " + movie.rating;

        var detailsBtn = document.createElement("button");
        detailsBtn.textContent = "Details";
        detailsBtn.classList.add("details-btn");

        // nextElementSibling of the Details button
        var desc = document.createElement("p");
        desc.className = "description hidden";
        desc.textContent = movie.desc;

        var addBtn = document.createElement("button");
        addBtn.textContent = "+ Watchlist";
        addBtn.classList.add("add-btn");
        addBtn.dataset.id = movie.id;

        card.appendChild(poster);
        card.appendChild(title);
        card.appendChild(meta);
        card.appendChild(detailsBtn);
        card.appendChild(desc);
        card.appendChild(addBtn);
        grid.appendChild(card);
    });
}

// ===== Events: bubbling / delegation =====
function gridClick(event) {
    var target = event.target;

    if (target.classList.contains("details-btn")) {
        var desc = target.nextElementSibling;
        desc.classList.toggle("hidden");
        target.textContent = desc.classList.contains("hidden") ? "Details" : "Hide";
    }

    if (target.classList.contains("add-btn")) {
        var movie = findMovie(Number(target.dataset.id));
        if (movie !== null) {
            addToWatchlist(movie);
        }
    }
}

// ===== Genre filter on the movies already loaded =====
function filterMovies() {
    var genre = document.getElementById("genreSelect").value;
    var result = movies.filter(function (m) {
        return genre === "All" || m.genres.indexOf(genre) !== -1;
    });
    showMovies(result);
}

function findMovie(id) {
    for (var i = 0; i < movies.length; i++) {
        if (movies[i].id === id) {
            return movies[i];
        }
    }
    return null;
}

// ===== Surprise me (Math object) =====
function surpriseMe() {
    if (movies.length === 0) {
        alert("No movies loaded yet!");
        return;
    }
    var box = document.getElementById("surpriseBox");
    var m = movies[Math.floor(Math.random() * movies.length)];
    box.textContent = "🎲 Tonight watch: " + m.title + " (" + m.year + ") " + m.genres.join(", ");
    box.classList.remove("hidden");
}

// ===== Watchlist (localStorage + JSON.stringify) =====
function addToWatchlist(movie) {
    for (var i = 0; i < watchlist.length; i++) {
        if (watchlist[i].id === movie.id) {
            alert("This movie is already in your watchlist!");
            return;
        }
    }
    watchlist.push(movie);
    saveWatchlist();
    showWatchlist();
}

function removeFromWatchlist(id) {
    watchlist = watchlist.filter(function (m) { return m.id !== id; });
    saveWatchlist();
    showWatchlist();
}

function saveWatchlist() {
    localStorage.setItem("watchlist", JSON.stringify(watchlist));
}

function showWatchlist() {
    var ul = document.getElementById("watchlist");
    ul.innerHTML = "";

    watchlist.forEach(function (movie) {
        var li = document.createElement("li");
        li.textContent = movie.title + " (" + movie.year + ")";

        var btn = document.createElement("button");
        btn.textContent = "Remove";
        btn.addEventListener("click", function () {
            if (confirm("Remove " + movie.title + "?")) {
                removeFromWatchlist(movie.id);
            }
        });

        li.appendChild(btn);
        ul.appendChild(li);
    });

    var empty = document.getElementById("watchEmpty");
    if (watchlist.length === 0) {
        empty.classList.remove("hidden");
    } else {
        empty.classList.add("hidden");
    }
}

// ===== Form: document.forms + throw / try / catch / finally =====
function addMovie(event) {
    event.preventDefault();

    var form = document.forms["suggestForm"];
    var msg = document.getElementById("formMsg");

    try {
        var title = form.movieTitle.value.trim();
        var year = Number(form.movieYear.value);
        var rating = Number(form.movieRating.value);
        var thisYear = new Date().getFullYear();

        if (title === "") {
            throw "Please type a movie title.";
        }
        if (isNaN(year) || year < 1900 || year > thisYear) {
            throw "Year must be a number between 1900 and " + thisYear + ".";
        }
        if (form.movieRating.value === "" || isNaN(rating) || rating < 0 || rating > 10) {
            throw "Rating must be a number between 0 and 10.";
        }

        var newMovie = {
            id: Date.now(),
            title: title,
            year: String(year),
            genres: [form.movieGenre.value],
            rating: rating.toFixed(1),
            poster: "",
            desc: "Suggested by you."
        };

        customMovies.push(newMovie);
        movies.unshift(newMovie);
        localStorage.setItem("myMovies", JSON.stringify(customMovies));

        filterMovies();
        form.reset();
        msg.className = "success";
        msg.textContent = "Added " + title + "!";
    } catch (err) {
        msg.className = "error";
        msg.textContent = err;
    } finally {
        console.log("Form checked at " + new Date().toLocaleTimeString());
    }
}
