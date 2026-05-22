const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const loadingText = document.getElementById('loading');
const errorText = document.getElementById('error');

const currentBlock = document.getElementById('weather-current');
const hourlyBlock = document.getElementById('weather-hourly');

const cityName = document.getElementById('cityName');
const currentTemp = document.getElementById('currentTemp');
const weatherDesc = document.getElementById('weatherDesc');
const windSpeed = document.getElementById('windSpeed');
const humidity = document.getElementById('humidity');
const hourlyList = document.getElementById('hourlyList');

// Hàm phiên dịch mã thời tiết Open-Meteo (WMO Weather Codes)
function getWeatherDescription(code) {
    if (code === 0) return 'Sunny / Clear';
    if ([1, 2, 3].includes(code)) return 'Partly Cloudy';
    if ([45, 48].includes(code)) return 'Foggy';
    if ([51, 53, 55, 61, 63, 65].includes(code)) return 'Raining';
    if ([71, 73, 75, 77, 85, 86].includes(code)) return 'Snowing';
    if ([95, 96, 99].includes(code)) return 'Thunderstorm';
    return 'Cloudy';
}

async function fetchWeather() {
    const city = cityInput.value.trim();
    if (!city) return;

    // Reset trạng thái hiển thị
    loadingText.classList.remove('hidden');
    errorText.classList.add('hidden');
    currentBlock.classList.add('hidden');
    hourlyBlock.classList.add('hidden');

    try {
        // BƯỚC 1: Tìm tọa độ qua Geocoding API
        const geoResponse = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1`);
        if (!geoResponse.ok) throw new Error();
        
        const geoData = await geoResponse.json();
        if (!geoData.results || geoData.results.length === 0) throw new Error('City not found');

        const { latitude, longitude, name: correctCityName } = geoData.results[0];

        // BƯỚC 2: Lấy dữ liệu thời tiết dựa trên tọa độ
        const weatherResponse = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&hourly=temperature_2m,relative_humidity_2m,weather_code`);
        if (!weatherResponse.ok) throw new Error();

        const weatherData = await weatherResponse.json();

        // BƯỚC 3: Đổ dữ liệu thời tiết hiện tại
        const current = weatherData.current_weather;
        cityName.innerText = correctCityName;
        currentTemp.innerText = `${Math.round(current.temperature)}°C`;
        weatherDesc.innerText = getWeatherDescription(current.weather_code);
        windSpeed.innerText = `${current.windspeed} km/h`;
        
        // Lấy độ ẩm của giờ hiện tại
        humidity.innerText = `${weatherData.hourly.relative_humidity_2m[0]}%`;

        // BƯỚC 4: Đổ dữ liệu dự báo 24 giờ
        hourlyList.innerHTML = ''; // Xóa danh sách cũ
        
        for (let i = 0; i < 24; i++) {
            const rawTime = weatherData.hourly.time[i];
            // Tách chuỗi lấy phần giờ (ví dụ: "2026-05-22T14:00" -> "14:00")
            const timeDisplay = rawTime.split('T')[1]; 
            const tempDisplay = Math.round(weatherData.hourly.temperature_2m[i]);
            const codeDisplay = weatherData.hourly.weather_code[i];

            const hourCard = document.createElement('div');
            hourCard.className = 'hourly-card';
            hourCard.innerHTML = `
                <div class="time">${timeDisplay}</div>
                <div class="desc" style="font-size:0.75rem; color:#666;">${getWeatherDescription(codeDisplay)}</div>
                <div class="temp">${tempDisplay}°C</div>
            `;
            hourlyList.appendChild(hourCard);
        }

        // Hiện kết quả
        loadingText.classList.add('hidden');
        currentBlock.classList.remove('hidden');
        hourlyBlock.classList.remove('hidden');

    } catch (err) {
        loadingText.classList.add('hidden');
        errorText.classList.remove('hidden');
    }
}

searchBtn.addEventListener('click', fetchWeather);
cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') fetchWeather();
});