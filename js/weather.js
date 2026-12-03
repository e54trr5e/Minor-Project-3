
import {
  GEOCODING_URL,
  WEATHER_URL
} from "./config.js";

// Weather codes and descriptions
const weatherCodes = {
  0: ["Clear sky", "☀️"],
  1: ["Mainly clear", "🌤️"],
  2: ["Partly cloudy", "⛅"],
  3: ["Overcast", "☁️"],
  45: ["Fog", "🌫️"],
  48: ["Depositing rime fog", "🌫️"],
  51: ["Light drizzle", "🌦️"],
  53: ["Drizzle", "🌦️"],
  55: ["Dense drizzle", "🌧️"],
  61: ["Slight rain", "🌧️"],
  63: ["Moderate rain", "🌧️"],
  65: ["Heavy rain", "🌧️"],
  71: ["Slight snow", "🌨️"],
  73: ["Moderate snow", "🌨️"],
  75: ["Heavy snow", "❄️"],
  80: ["Rain showers", "🌦️"],
  81: ["Rain showers", "🌧️"],
  82: ["Violent rain showers", "⛈️"],
  95: ["Thunderstorm", "⛈️"],
  96: ["Thunderstorm with hail", "⛈️"],
  99: ["Thunderstorm with hail", "⛈️"]
};

// Function to fetch JSON data
async function getJSON(url) {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(
      "The weather service is temporarily unavailable."
    );
  }

  return response.json();
}

// Search weather by city
export async function searchWeather(city) {

  // Step 1: Find city coordinates
  const locationUrl = new URL(GEOCODING_URL);

  locationUrl.search = new URLSearchParams({
    name: city,
    count: "1",
    language: "en",
    format: "json"
  });

  const locationData = await getJSON(locationUrl);

  const place = locationData.results?.[0];

  if (!place) {
    throw new Error(
      "City not found. Check the spelling and try again."
    );
  }

  // Step 2: Get weather using coordinates
  const weatherUrl = new URL(WEATHER_URL);

  weatherUrl.search = new URLSearchParams({
    latitude: place.latitude,
    longitude: place.longitude,
    current:
      "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m",
    timezone: "auto"
  });

  const weatherData = await getJSON(weatherUrl);

  return {
    place,
    current: weatherData.current
  };
}

// Convert weather code into description and icon
export function getWeatherDescription(code) {
  return weatherCodes[code] ||
    ["Weather information unavailable", "🌡️"];
}
