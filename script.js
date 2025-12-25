const API_KEY = "938fdfd6f2329d316db157905ce221e2";

const cityEl = document.getElementById("city");
const dateEl = document.getElementById("date");
const tempEl = document.getElementById("temperature");
const descEl = document.getElementById("description");
const feelsEl = document.getElementById("feels");
const humidityEl = document.getElementById("humidity");
const windEl = document.getElementById("wind");
const iconEl = document.getElementById("icon");
const hourlyEl = document.getElementById("hourly");
const weeklyEl = document.getElementById("weekly");
const windDirectionEl = document.getElementById("windDirection");
const sunsetEl = document.getElementById("sunset");
const pressureEl = document.getElementById("pressure");
const visibilityEl = document.getElementById("visibility");
const uvIndexEl = document.getElementById("uvIndex");
const airQualityEl = document.getElementById("airQuality");
const compassPointer = document.getElementById("compassPointer");
const windSpeedEl = document.getElementById("windSpeed");
const uvValueEl = document.getElementById("uvValue");

const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const locationBtn = document.getElementById("locationBtn");

dateEl.textContent = new Date().toDateString();

/* Background based on weather */
function setBackground(main) {
    if (main === "Clear") document.body.style.background = "linear-gradient(135deg, #667eea 0%, #764ba2 100%)";
    else if (main === "Clouds") document.body.style.background = "linear-gradient(135deg, #bdc3c7 0%, #2c3e50 100%)";
    else if (main === "Rain") document.body.style.background = "linear-gradient(135deg, #4e54c8 0%, #8f94fb 100%)";
    else document.body.style.background = "linear-gradient(135deg, #74ebd5 0%, #9face6 100%)";
}

/* Get wind direction */
function getWindDirection(degrees) {
    const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
    return directions[Math.round(degrees / 22.5) % 16];
}

/* Get air quality description */
function getAirQualityDescription(aqi) {
    const descriptions = ['Good', 'Fair', 'Moderate', 'Poor', 'Very Poor'];
    return descriptions[aqi - 1] || 'Unknown';
}

/* Fetch current weather by city */
function getWeather(city) {
    fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${API_KEY}`)
        .then(res => res.json())
        .then(data => {
            const { lat, lon } = data.coord;
            updateUI(data);
            getAirQuality(lat, lon);
            getForecast(lat, lon);
        })
        .catch(() => cityEl.textContent = "City not found");
}

/* Fetch by location */
function getWeatherByLocation(lat, lon) {
    fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`)
        .then(res => res.json())
        .then(data => {
            updateUI(data);
            getAirQuality(lat, lon);
            getForecast(lat, lon);
        });
}

/* Get forecast data for hourly and weekly */
function getForecast(lat, lon) {
    fetch(`https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`)
        .then(res => res.json())
        .then(data => updateForecast(data));
}

/* Get air quality data */
function getAirQuality(lat, lon) {
    fetch(`https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${API_KEY}`)
        .then(res => res.json())
        .then(data => {
            const aqi = data.list[0].main.aqi;
            airQualityEl.textContent = getAirQualityDescription(aqi);
        })
        .catch(() => {
            airQualityEl.textContent = "Unavailable";
        });
}

/* Update UI with current weather */
function updateUI(data) {
    cityEl.textContent = data.name;
    tempEl.textContent = Math.round(data.main.temp) + "°";
    feelsEl.textContent = Math.round(data.main.feels_like) + "°";
    descEl.textContent = data.weather[0].description;
    humidityEl.textContent = data.main.humidity + "%";
    windEl.textContent = Math.round(data.wind.speed * 3.6) + " km/h";
    windSpeedEl.textContent = Math.round(data.wind.speed * 3.6) + " km/h";
    windDirectionEl.textContent = getWindDirection(data.wind.deg);
    pressureEl.textContent = data.main.pressure + " mb";
    visibilityEl.textContent = (data.visibility / 1000).toFixed(1) + " km";
    uvIndexEl.textContent = Math.round(data.clouds.all) + "%";
    uvValueEl.textContent = Math.round((data.main.temp / 10) * 5) + "/11";

    const sunset = new Date(data.sys.sunset * 1000).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    sunsetEl.textContent = sunset;

    /* Rotate compass pointer */
    compassPointer.style.transform = `rotate(${data.wind.deg}deg)`;

    iconEl.src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@4x.png`;

    setBackground(data.weather[0].main);
}

/* Update forecast data */
function updateForecast(data) {
    hourlyEl.innerHTML = "";
    // Show 24 hours instead of 8
    data.list.slice(0, 24).forEach((item, index) => {
        const div = document.createElement("div");
        div.className = "hour";
        const hour = new Date(item.dt_txt).getHours();
        const period = hour >= 12 ? 'PM' : 'AM';
        const displayHour = hour % 12 || 12;

        div.innerHTML = `
            <p>${displayHour}${period}</p>
            <img src="https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png" alt="Weather icon">
            <p>${Math.round(item.main.temp)}°</p>
        `;
        hourlyEl.appendChild(div);
    });

    /* Weekly forecast (5 days) */
    weeklyEl.innerHTML = "";
    const dailyForecasts = {};
    data.list.forEach(item => {
        const date = item.dt_txt.split(" ")[0];
        if (!dailyForecasts[date]) {
            dailyForecasts[date] = item;
        }
    });

    Object.entries(dailyForecasts).slice(0, 5).forEach(([date, item]) => {
        const div = document.createElement("div");
        div.className = "day";
        const dateObj = new Date(date + "T00:00:00");
        const formattedDate = dateObj.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
        div.innerHTML = `
            <p class="day-date">${formattedDate}</p>
            <img src="https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png">
            <div>
                <p class="day-temp">${Math.round(item.main.temp_max)}° / ${Math.round(item.main.temp_min)}°</p>
                <p class="day-desc">${item.weather[0].description}</p>
            </div>
        `;
        weeklyEl.appendChild(div);
    });
}

/* Events */
searchBtn.onclick = () => getWeather(searchInput.value);
searchInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
        getWeather(searchInput.value);
    }
});
locationBtn.onclick = () => {
    navigator.geolocation.getCurrentPosition(pos => {
        getWeatherByLocation(pos.coords.latitude, pos.coords.longitude);
    });
};

/* Default load */
getWeather("London");
