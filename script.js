const API_KEY = "YOUR_OPENWEATHERMAP_API_KEY"; // <-- PUT YOUR KEY HERE

const searchBtn = document.getElementById("searchBtn");
const cityInput = document.getElementById("cityInput");

const loading = document.getElementById("loading");
const errorBox = document.getElementById("error");
const weatherContainer = document.getElementById("weatherContainer");

const cityNameEl = document.getElementById("cityName");
const tempEl = document.getElementById("temperature");
const humidityEl = document.getElementById("humidity");
const windEl = document.getElementById("wind");
const pressureEl = document.getElementById("pressure");
const descEl = document.getElementById("description");
const iconEl = document.getElementById("weatherIcon");

const forecastEl = document.getElementById("forecast");

let currentTempC = 0;

/* ---------- EVENT LISTENERS ---------- */
searchBtn.addEventListener("click", () => {
  const city = cityInput.value.trim();
  if (city) getWeather(city);
});

document.getElementById("celsiusBtn").addEventListener("click", () => {
  tempEl.textContent = currentTempC.toFixed(1) + " °C";
});

document.getElementById("fahrenheitBtn").addEventListener("click", () => {
  const f = (currentTempC * 9/5) + 32;
  tempEl.textContent = f.toFixed(1) + " °F";
});

/* ---------- MAIN FUNCTION ---------- */
async function getWeather(city){
  try{
    showLoading(true);
    errorBox.classList.add("hidden");
    weatherContainer.classList.add("hidden");

    // 1️⃣ Get current weather
    const currentURL =
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${API_KEY}`;

    const res = await fetch(currentURL);
    if (!res.ok) throw new Error("City not found");

    const data = await res.json();

    const lat = data.coord.lat;
    const lon = data.coord.lon;

    // 2️⃣ Get 7-day forecast
    const forecastURL =
      `https://api.openweathermap.org/data/2.5/onecall?lat=${lat}&lon=${lon}&units=metric&exclude=minutely,hourly,alerts&appid=${API_KEY}`;

    const forecastRes = await fetch(forecastURL);
    const forecastData = await forecastRes.json();

    updateCurrentWeather(data);
    updateForecast(forecastData.daily);

  }catch(err){
    showError(err.message);
  }finally{
    showLoading(false);
  }
}

/* ---------- UI FUNCTIONS ---------- */
function updateCurrentWeather(data){
  cityNameEl.textContent = data.name + ", " + data.sys.country;
  currentTempC = data.main.temp;

  tempEl.textContent = currentTempC.toFixed(1) + " °C";
  humidityEl.textContent = data.main.humidity;
  windEl.textContent = data.wind.speed + " m/s";
  pressureEl.textContent = data.main.pressure;
  descEl.textContent = data.weather[0].description;

  const iconCode = data.weather[0].icon;
  iconEl.src = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;

  changeBackground(data.weather[0].main);

  weatherContainer.classList.remove("hidden");
}

/* ---------- FORECAST ---------- */
function updateForecast(daily){
  forecastEl.innerHTML = "";

  for(let i = 1; i <= 7; i++){
    const day = daily[i];

    const card = document.createElement("div");
    card.className = "forecast-card";

    const date = new Date(day.dt * 1000).toDateString();

    card.innerHTML = `
      <p><strong>${date}</strong></p>
      <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}@2x.png"/>
      <p>${day.weather[0].description}</p>
      <p>${day.temp.day.toFixed(1)} °C</p>
    `;

    forecastEl.appendChild(card);
  }
}

/* ---------- DYNAMIC BACKGROUND ---------- */
function changeBackground(condition){
  if(condition.includes("Cloud")) document.body.style.background = "linear-gradient(#64748b, #0f172a)";
  else if(condition.includes("Rain")) document.body.style.background = "linear-gradient(#1e3a8a, #020617)";
  else if(condition.includes("Clear")) document.body.style.background = "linear-gradient(#38bdf8, #0f172a)";
  else document.body.style.background = "linear-gradient(#0f172a, #020617)";
}

/* ---------- LOADING & ERROR ---------- */
function showLoading(state){
  loading.classList.toggle("hidden", !state);
}

function showError(msg){
  errorBox.textContent = msg;
  errorBox.classList.remove("hidden");
}
