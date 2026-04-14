const form = document.getElementById("weather-form");
const locationInput = document.getElementById("location-input");
const statusText = document.getElementById("status");
const weatherCard = document.getElementById("weather-card");

const cityNameEl = document.getElementById("city-name");
const tempEl = document.getElementById("temp");
const descEl = document.getElementById("desc");
const humidityEl = document.getElementById("humidity");
const windEl = document.getElementById("wind");

const API_KEY = window.WEATHER_APP_CONFIG?.apiKey;

function setStatus(message, isError = false) {
  statusText.textContent = message;
  statusText.classList.toggle("error", isError);
}

function hideWeather() {
  weatherCard.classList.add("hidden");
}

function showWeather(data) {
  cityNameEl.textContent = `${data.name}, ${data.sys.country}`;
  tempEl.textContent = `Temperature: ${Math.round(data.main.temp)}°C`;
  descEl.textContent = `Condition: ${data.weather[0].description}`;
  humidityEl.textContent = `Humidity: ${data.main.humidity}%`;
  windEl.textContent = `Wind: ${data.wind.speed} m/s`;
  weatherCard.classList.remove("hidden");
}

async function fetchWeather(location) {
  const url = new URL("https://api.openweathermap.org/data/2.5/weather");
  url.searchParams.set("q", location);
  url.searchParams.set("appid", API_KEY);
  url.searchParams.set("units", "metric");

  const response = await fetch(url);
  const payload = await response.json();

  if (!response.ok) {
    throw new Error(payload.message || "Unable to fetch weather data.");
  }

  return payload;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const location = locationInput.value.trim();

  if (!API_KEY || API_KEY === "YOUR_OPENWEATHER_API_KEY") {
    setStatus("Add your API key in config.js first.", true);
    hideWeather();
    return;
  }

  if (!location) {
    setStatus("Please enter a location.", true);
    hideWeather();
    return;
  }

  setStatus("Loading weather...");
  hideWeather();

  try {
    const data = await fetchWeather(location);
    showWeather(data);
    setStatus("");
  } catch (error) {
    setStatus(error.message, true);
    hideWeather();
  }
});
