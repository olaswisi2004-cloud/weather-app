
// تحديد عناصر الصفحة
const cityInput = document.getElementById("city-input");
const searchBtn = document.getElementById("search-btn");
const weatherResult = document.getElementById("weather-result");
const historyList = document.getElementById("history-list");
const clearHistoryBtn = document.getElementById("clear-history");

// استرجاع عمليات البحث السابقة
let history = JSON.parse(localStorage.getItem("weatherHistory")) || [];

// عرض سجل البحث
function displayHistory() {
    historyList.innerHTML = "";

    history.forEach(city => {
        const li = document.createElement("li");
        li.textContent = city;

        li.addEventListener("click", () => {
            cityInput.value = city;
            getWeather(city);
        });

        historyList.appendChild(li);
    });
}

// ترجمة حالة الطقس
function getWeatherDescription(code) {
    if (code === 0) return "سماء صافية ☀️";
    if (code <= 3) return "غائم جزئياً 🌤️";
    if (code <= 48) return "ضباب 🌫️";
    if (code <= 67) return "أمطار 🌧️";
    if (code <= 77) return "ثلوج ❄️";
    if (code <= 82) return "زخات مطر 🌦️";
    if (code <= 99) return "عواصف رعدية ⛈️";
    return "حالة طقس غير معروفة";
}

// جلب بيانات الطقس
async function getWeather(city) {
    if (!city.trim()) {
        weatherResult.innerHTML = "يرجى كتابة اسم المدينة";
        return;
    }

    weatherResult.innerHTML = "جاري تحميل بيانات الطقس...";

    try {
        // البحث عن المدينة
        const geoResponse = await fetch(
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=ar&format=json`
        );

        if (!geoResponse.ok) throw new Error("حدث خطأ أثناء البحث");

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("لم يتم العثور على المدينة");
        }

        const location = geoData.results[0];

        // جلب الطقس باستخدام إحداثيات المدينة
        const weatherResponse = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&timezone=auto`
        );

        if (!weatherResponse.ok) throw new Error("تعذر جلب بيانات الطقس");

        const weatherData = await weatherResponse.json();
        const current = weatherData.current;

        // عرض الطقس
        weatherResult.innerHTML = `
            <h2>${location.name}</h2>
            <h1>${current.temperature_2m}°C</h1>
            <h3>${getWeatherDescription(current.weather_code)}</h3>
            <p>🌡️ الحرارة المحسوسة: ${current.apparent_temperature}°C</p>
            <p>💧 الرطوبة: ${current.relative_humidity_2m}%</p>
            <p>💨 سرعة الرياح: ${current.wind_speed_10m} كم/ساعة</p>
        `;

        // حفظ المدينة في سجل البحث
        history = [
            city,
            ...history.filter(item => item.toLowerCase() !== city.toLowerCase())
        ].slice(0, 5);

        localStorage.setItem("weatherHistory", JSON.stringify(history));

        displayHistory();

    } catch (error) {
        weatherResult.innerHTML = `<p>${error.message}</p>`;
    }
}

// تنفيذ البحث عند الضغط على الزر
searchBtn.addEventListener("click", () => {
    getWeather(cityInput.value);
});

// البحث عند الضغط على Enter
cityInput.addEventListener("keypress", (event) => {
    if (event.key === "Enter") {
        getWeather(cityInput.value);
    }
});

// عرض السجل عند فتح الصفحة
displayHistory();
// مسح سجل البحث
clearHistoryBtn.addEventListener("click", () => {
    history = [];
    localStorage.removeItem("weatherHistory");
    displayHistory();
});