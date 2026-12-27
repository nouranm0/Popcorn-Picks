// Suggest a Movie form with validation

function getSuggestions() {
    return JSON.parse(localStorage.getItem("suggestedMovies")) || [];
}

function addSuggestion(event) {
    event.preventDefault(); // don't reload the page

    var form = document.forms.suggestForm;
    var message = document.getElementById("formMsg");
    var title = form.movieTitle.value.trim();
    var year = Number(form.movieYear.value);
    var rating = form.movieRating.value.trim();
    var maxYear = new Date().getFullYear();

    try {
        if (title === "") {
            throw new Error("Please write the movie title.");
        }
        if (!Number.isInteger(year) || year < 1888 || year > maxYear) {
            throw new Error("Year must be between 1888 and " + maxYear + ".");
        }
        if (rating === "" || isNaN(rating) || Number(rating) < 0 || Number(rating) > 10) {
            throw new Error("Rating must be a number from 0 to 10.");
        }

        var movies = getSuggestions();
        movies.push({ title: title, year: year, genre: form.movieGenre.value, rating: Number(rating) });
        localStorage.setItem("suggestedMovies", JSON.stringify(movies));

        form.reset();
        showSuggestions();
        message.className = "success";
        message.textContent = "Movie added!";
        setTimeout(function () {
            if (message.textContent === "Movie added!") {
                message.textContent = "";
            }
        }, 3000);
    } catch (error) {
        message.className = "error";
        message.textContent = error.message;
    }
}

function showSuggestions() {
    var list = document.getElementById("suggestList");
    list.innerHTML = "";

    getSuggestions().forEach(function (movie, index) {
        var item = document.createElement("li");
        item.textContent = movie.title + " (" + movie.year + ") - " +
            movie.genre + " ⭐ " + movie.rating + " ";

        var button = document.createElement("button");
        button.textContent = "Delete";
        button.onclick = function () {
            var movies = getSuggestions();
            movies.splice(index, 1);
            localStorage.setItem("suggestedMovies", JSON.stringify(movies));
            showSuggestions();
        };

        item.appendChild(button);
        list.appendChild(item);
    });
}

showSuggestions();