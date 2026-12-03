
import {
  OMDB_API_KEY,
  OMDB_BASE_URL
} from "./config.js";

// Common function to request OMDb data
async function requestOMDb(params) {

  if (
    !OMDB_API_KEY ||
    OMDB_API_KEY === "YOUR_OMDB_API_KEY"
  ) {
    throw new Error(
      "Add your free OMDb API key in js/config.js before searching movies."
    );
  }

  const url = new URL(OMDB_BASE_URL);

  url.search = new URLSearchParams({
    apikey: OMDB_API_KEY,
    ...params
  });

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(
      "Could not connect to the movie service."
    );
  }

  return response.json();
}

// Search movies by title
export async function searchMovies(title) {

  const data = await requestOMDb({
    s: title,
    type: "movie"
  });

  if (data.Response === "False") {
    throw new Error(
      data.Error || "No movies found."
    );
  }

  return data.Search || [];
}

// Get complete movie information
export async function getMovieDetails(imdbID) {

  const data = await requestOMDb({
    i: imdbID,
    plot: "full"
  });

  if (data.Response === "False") {
    throw new Error(
      data.Error || "Movie details could not be loaded."
    );
  }

  return data;
}
