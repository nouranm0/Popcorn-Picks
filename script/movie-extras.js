// Trailer link and "You might also like" for the movie page
// Uses API_URL and IMAGE_URL from movie.js, and TMDB_API_KEY from config.js

function getExtra(path, onSuccess) {
    var request = new XMLHttpRequest();
    request.open("GET", API_URL + path + "?api_key=" + TMDB_API_KEY);
    request.onload = function () {
        if (request.status === 200) {
            onSuccess(JSON.parse(request.responseText));
        }
    };
    request.send();
}

function showTrailer(box, movieId) {
    getExtra("/movie/" + movieId + "/videos", function (data) {
        var trailer = data.results.find(function (video) {
            return video.site === "YouTube" && video.type === "Trailer";
        });

        if (!trailer) {
            box.textContent = "No trailer available.";
            return;
        }

        var link = document.createElement("a");
        link.href = "https://www.youtube.com/watch?v=" + trailer.key;
        link.target = "_blank";
        link.textContent = "▶ Watch trailer";
        link.style.cssText = "display: inline-block; background: #c0392b; color: white; " +
        "padding: 10px 20px; border-radius: 25px; text-decoration: none; font-weight: bold;";
        box.appendChild(link);
    });
}

function showRecommendations(row, movieId) {
    getExtra("/movie/" + movieId + "/recommendations", function (data) {
        if (data.results.length === 0) {
            row.textContent = "No recommendations yet.";
            return;
        }

        data.results.slice(0, 6).forEach(function (movie) {
            var card = document.createElement("a");
            card.href = "movie.html?id=" + movie.id;
            card.className = "card";
            card.style.width = "140px";

            if (movie.poster_path) {
                var poster = document.createElement("img");
                poster.src = IMAGE_URL + movie.poster_path;
                poster.alt = movie.title;
                card.appendChild(poster);
            }

            var title = document.createElement("p");
            title.textContent = movie.title;
            card.appendChild(title);

            row.appendChild(card);
        });
    });
}

(function () {
    var movieId = new URLSearchParams(window.location.search).get("id");
    if (!movieId) return;

    var page = document.querySelector("main") || document.body;

    var trailerBox = document.createElement("p");
    var heading = document.createElement("h2");
    heading.textContent = "You might also like";
    var row = document.createElement("div");
    row.style.display = "flex";
    row.style.flexWrap = "wrap";
    row.style.gap = "12px";

    page.appendChild(trailerBox);
    page.appendChild(heading);
    page.appendChild(row);

    showTrailer(trailerBox, movieId);
    showRecommendations(row, movieId);
})();