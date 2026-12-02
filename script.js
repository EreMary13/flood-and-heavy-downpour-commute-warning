// ============================================================================
// CONFIGURATION: INSERT YOUR FREE OPENWEATHERMAP API KEY HERE
// ============================================================================
const OPENWEATHER_API_KEY = 'YOUR_OPENWEATHER_API_KEY';


// 1. MAP SETUP (Leaflet + OpenStreetMap — zoomed to show CDO, Bukidnon & Iligan)
const map = L.map('map', { zoomControl: false }).setView([8.22, 124.78], 9);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution: '&copy; OpenStreetMap contributors | Weather: OpenWeather'
}).addTo(map);
L.control.zoom({ position: 'topright' }).addTo(map);
setTimeout(() => map.invalidateSize(), 200);

// 2. SIMPLE RESILIENT FETCH HELPER
async function fetchJSON(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Server error (${res.status})`);
  return res.json();
}

// 3. LIVE OPENWEATHER FEED
async function updateWeather(lat, lon, placeName) {
  const body = document.getElementById('weather-body');
  const banner = document.getElementById('top-banner');
  const badge = document.getElementById('banner-badge');
  const bannerText = document.getElementById('banner-text');

  document.getElementById('weather-loc-name').textContent = placeName;
  body.innerHTML = `<div class="loader-row"><span class="spinner"></span> Loading weather...</div>`;

  if (!OPENWEATHER_API_KEY || OPENWEATHER_API_KEY === "YOUR_OPENWEATHER_API_KEY") {
    body.innerHTML = `<div class="weather-error">Add your OpenWeather API key in line 1 of <code>app.js</code>.</div>`;
    badge.textContent = "FALLBACK MODE";
    bannerText.textContent = "Showing Northern Mindanao (CDO, Bukidnon & Iligan) flood advisories.";
    return;
  }

  try {
    const data = await fetchJSON(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${OPENWEATHER_API_KEY}`);
    const temp = Math.round(data.main.temp);
    const rain = data.rain?.['1h'] ?? 0;
    const desc = data.weather[0].description;
    const city = data.name || placeName;

    document.getElementById('weather-loc-name').textContent = city;
    body.innerHTML = `
      <div class="weather-grid">
        <div class="weather-stat"><strong>${rain} mm/h</strong><span>Rain (1h)</span></div>
        <div class="weather-stat"><strong>${temp}°C</strong><span style="text-transform:capitalize">${desc}</span></div>
        <div class="weather-stat"><strong>${data.main.humidity}%</strong><span>Humidity</span></div>
      </div>`;

    const isHeavyRain = rain >= 15 || data.weather[0].id < 600;
    banner.className = isHeavyRain ? 'top-banner danger' : 'top-banner';
    badge.textContent = isHeavyRain ? 'HEAVY DOWNPOUR WARNING' : 'OPENWEATHER LIVE';
    bannerText.textContent = `${city}: ${desc} (${rain} mm/h rain). Check flood markers below.`;
  } catch (err) {
    body.innerHTML = `<div class="weather-error">Weather unavailable: ${err.message}</div>`;
    banner.className = 'top-banner warning';
    badge.textContent = 'OFFLINE FALLBACK';
  }
}