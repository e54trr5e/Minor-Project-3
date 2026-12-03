
import {
  searchWeather,
  getWeatherDescription
} from "./weather.js";

import {
  searchMovies,
  getMovieDetails
} from "./movies.js";

// ==============================
// WEATHER APP ELEMENTS
// ==============================

const weatherForm =
  document.querySelector("#weather-form");

const cityInput =
  document.querySelector("#city-input");

const weatherMessage =
  document.querySelector("#weather-message");

const weatherResult =
  document.querySelector("#weather-result");


// ==============================
// MOVIE APP ELEMENTS
// ==============================

const movieForm =
  document.querySelector("#movie-form");

const movieInput =
  document.querySelector("#movie-input");

const movieMessage =
  document.querySelector("#movie-message");

const movieResults =
  document.querySelector("#movie-results");

const movieDialog =
  document.querySelector("#movie-dialog");

const movieDetailContent =
  document.querySelector("#movie-detail-content");


// ==============================
// COMMON MESSAGE FUNCTION
// ==============================

function showMessage(element, message, isError = false) {

  element.textContent = message;

  element.classList.toggle(
    "error",
    isError
  );
}


// ==============================
// DATE FORMAT FUNCTION
// ==============================

function formatDate(dateString) {

  return new Date(dateString).toLocaleDateString(
    undefined,
    {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric"
    }
  );
}


// ==============================
// WEATHER APP
// ==============================

weatherForm.addEventListener(
  "submit",
  async (event) => {

    event.preventDefault();

    const city = cityInput.value.trim();

    if (!city) return;

    const button =
      weatherForm.querySelector("button");

    button.disabled = true;
    button.textContent = "Loading...";

    weatherResult.hidden = true;

    showMessage(
      weatherMessage,
      "Finding the latest weather..."
    );

    try {

      // Fetch weather data
      const { place, current } =
        await searchWeather(city);

      // Get weather description and icon
      const [description, icon] =
        getWeatherDescription(
          current.weather_code
        );

      // Update location
      document.querySelector(
        "#weather-location"
      ).textContent =
        [
          place.name,
          place.admin1,
          place.country
        ]
          .filter(Boolean)
          .join(", ")
          .toUpperCase();

      // Update date
      document.querySelector(
        "#weather-date"
      ).textContent =
        formatDate(current.time);

      // Update weather icon
      document.querySelector(
        "#weather-icon"
      ).textContent = icon;

      // Update temperature
      document.querySelector(
        "#temperature"
      ).textContent =
        Math.round(current.temperature_2m);

      // Update weather condition
      document.querySelector(
        "#weather-condition"
      ).textContent = description;

      // Update humidity
      document.querySelector(
        "#humidity"
      ).textContent =
        `${current.relative_humidity_2m}%`;

      // Update wind speed
      document.querySelector(
        "#wind-speed"
      ).textContent =
        `${current.wind_speed_10m} km/h`;

      // Update feels-like temperature
      document.querySelector(
        "#feels-like"
      ).textContent =
        `${Math.round(current.apparent_temperature)}°C`;

      weatherResult.hidden = false;

      showMessage(
        weatherMessage,
        "Weather updated successfully."
      );

    } catch (error) {

      showMessage(
        weatherMessage,
        error.message ||
          "Something went wrong. Please try again.",
        true
      );

    } finally {

      button.disabled = false;

      button.innerHTML =
        'Get weather <span>↗</span>';

    }
  }
);


// ==============================
// HTML ESCAPING FUNCTION
// ==============================

function escapeHTML(value = "") {

  return String(value).replace(
    /[&<>"']/g,
    (char) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[char]
  );
}


// ==============================
// CREATE MOVIE CARD
// ==============================

function createMovieCard(movie) {

  const card =
    document.createElement("article");

  card.className = "movie-card";

  card.tabIndex = 0;
  card.setAttribute("role", "button");

  card.setAttribute(
    "aria-label",
    `View details for ${movie.Title}`
  );

  // Check whether poster exists
  const poster =
    movie.Poster && movie.Poster !== "N/A"
      ? `<img
          src="${escapeHTML(movie.Poster)}"
          alt="Poster for ${escapeHTML(movie.Title)}"
          loading="lazy"
        >`
      : `<div class="poster-placeholder">
          Poster unavailable
        </div>`;

  // Create card HTML
  card.innerHTML = `
    <div class="poster-wrap">
      ${poster}
    </div>

    <div class="movie-info">

      <h3 class="movie-title">
        ${escapeHTML(movie.Title)}
      </h3>

      <span class="movie-year">
        ${escapeHTML(movie.Year)}
      </span>

    </div>
  `;

  // Open movie details
  const open = () =>
    showMovieDetails(movie.imdbID);

  card.addEventListener("click", open);

  card.addEventListener(
    "keydown",
    (event) => {

      if (
        event.key === "Enter" ||
        event.key === " "
      ) {
        event.preventDefault();
        open();
      }

    }
  );

  // Handle unavailable poster images
  const image = card.querySelector("img");

  image?.addEventListener(
    "error",
    () => {

      const placeholder =
        document.createElement("div");

      placeholder.className =
        "poster-placeholder";

      placeholder.textContent =
        "Poster unavailable";

      image.replaceWith(placeholder);

    }
  );

  return card;
}


// ==============================
// MOVIE SEARCH
// ==============================

movieForm.addEventListener(
  "submit",
  async (event) => {

    event.preventDefault();

    const title = movieInput.value.trim();

    if (!title) return;

    const button =
      movieForm.querySelector("button");

    button.disabled = true;
    button.textContent = "Searching...";

    movieResults.replaceChildren();

    showMessage(
      movieMessage,
      "Searching the movie database..."
    );

    try {

      // Fetch movie search results
      const movies =
        await searchMovies(title);

      // Create movie cards
      const fragment =
        document.createDocumentFragment();

      movies.forEach((movie) => {

        fragment.append(
          createMovieCard(movie)
        );

      });

      movieResults.append(fragment);

      showMessage(
        movieMessage,
        `Found ${movies.length} results. Select a movie to see more.`
      );

    } catch (error) {

      showMessage(
        movieMessage,
        error.message ||
          "Unable to search movies.",
        true
      );

    } finally {

      button.disabled = false;

      button.innerHTML =
        'Search <span>↗</span>';

    }

  }
);


// ==============================
// MOVIE DETAILS POPUP
// ==============================

async function showMovieDetails(imdbID) {

  movieDetailContent.textContent =
    "Loading movie details...";

  movieDialog.showModal();

  try {

    // Fetch complete movie details
    const movie =
      await getMovieDetails(imdbID);

    const poster =
      movie.Poster && movie.Poster !== "N/A"
        ? movie.Poster
        : "";

    // Display movie information
    movieDetailContent.innerHTML = `

      <div class="detail-layout">

        ${
          poster
            ? `<img
                src="${escapeHTML(poster)}"
                alt="Poster for ${escapeHTML(movie.Title)}"
              >`
            : ""
        }

        <div>

          <h3>
            ${escapeHTML(movie.Title)}
          </h3>

          <div class="detail-meta">
            ${escapeHTML(movie.Year)}
            · ${escapeHTML(movie.Runtime)}
            · ★ ${escapeHTML(movie.imdbRating)}
          </div>

          <p>
            <strong>Genre:</strong>
            ${escapeHTML(movie.Genre)}
          </p>

          <p>
            <strong>Director:</strong>
            ${escapeHTML(movie.Director)}
          </p>

          <p>
            <strong>Cast:</strong>
            ${escapeHTML(movie.Actors)}
          </p>

          <p>
            <strong>Released:</strong>
            ${escapeHTML(movie.Released)}
          </p>

          <p>
            ${escapeHTML(movie.Plot)}
          </p>

        </div>

      </div>

    `;

  } catch (error) {

    movieDetailContent.textContent =
      error.message ||
      "Could not load movie details.";

  }

}


// ==============================
// CLOSE MOVIE POPUP
// ==============================

document
  .querySelector("#dialog-close")
  .addEventListener("click", () => {

    movieDialog.close();

  });

movieDialog.addEventListener(
  "click",
  (event) => {

    if (event.target === movieDialog) {
      movieDialog.close();
    }

  }
);


// ==============================
// NAVIGATION ACTIVE STATE
// ==============================

document.querySelectorAll(".nav-link")
  .forEach((link) => {

    link.addEventListener("click", () => {

      document.querySelectorAll(".nav-link")
        .forEach((item) => {

          item.classList.remove("active");

        });

      link.classList.add("active");

    });

  });
