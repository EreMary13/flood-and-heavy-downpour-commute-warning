// ============================================================================
// CONFIGURATION: INSERT YOUR FREE OPENWEATHERMAP API KEY HERE
// ============================================================================
const OPENWEATHER_API_KEY = "YOUR_OPENWEATHER_API_KEY";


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