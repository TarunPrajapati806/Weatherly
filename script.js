const canvas = document.getElementById("temperatureChart");
const chart_data = {
    labels: ["6 AM", "9 AM", "12 PM", "3 PM", "6 PM", "9 PM"],
    datasets: [{
        label: "Temperature °C",
        data: [18, 22, 29, 32, 27, 23],
        borderColor: "#38bdf8",
        backgroundColor: "rgba(56, 189, 248, 0.15)",
        borderWidth: 1.5,
        fill: true,
        tension: 0.4,
        pointRadius: 2,
        pointBackgroundColor: "#ffffff"
    }]
};
const config = {
    type: "line",
    data: chart_data,
    options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                display: false
            }
        },
        scales: {
            x: {
                grid: {                    
                    display: true,
                    color: "rgba(255,255,255,0.08)",
                    borderDash: [4, 4]
                },
                ticks: {
                    color: "white",
                    font: {
                        size : 12
                    }
                }
            },
            y: {
                ticks: {
                    color: "white",
                    font: {
                        size: 12
                    }
                },
                grid: {
                    display: true,
                    color: "rgba(255,255,255,0.04)",
                    borderDash: [2, 4]
                }
            }
        }
    }
};
new Chart(canvas, config);

//aqi gauge chart
const aqiValue = 5;
new Chart(document.getElementById("aqiChart"), {
    type: "doughnut",
    data: {
        datasets: [{
            data: [aqiValue, 50 - aqiValue],
            backgroundColor: ["#19df79", "#263b54"],
            borderWidth: 0,
            borderRadius: 10,
            spacing: 2
        }]
    },
    options: {
        responsive: true,
        maintainAspectRatio: false,
        rotation: 225,
        circumference: 270,
        cutout: "85%",
        plugins: {
            legend: {
                display: false
            },
            tooltip: {
                enabled: false
            }
        }
    }
});

//start fetching data
const API_URL = "https://api.open-meteo.com/v1/forecast";
let latitude = 28.3668;
let longitude = 79.4317;

async function getWeather(){
    try {
        const url = `${API_URL}?latitude=${latitude}&longitude=${longitude}&daily=sunrise,sunset&hourly=uv_index,temperature_2m&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,weather_code,precipitation,surface_pressure,visibility&timezone=auto`
        const response = await fetch(url);        
        const data = await response.json();
        console.log(data);
        const current_time = data.current.time;
        const current_temp = data.current.temperature_2m;
        const current_wind_speed = data.current.wind_speed_10m;
        const current_humidity = data.current.relative_humidity_2m;
        const current_visibility = data.current.visibility;
        const current_pressure = data.current.surface_pressure;

        const current_hour = parseInt(current_time.slice(11, 13), 10)
        const uvIndex = data.hourly.uv_index[current_hour];

        const sun_timing = data.daily.sunrise;
        let sun_timing_index = -1;
        sun_timing.forEach(time => {
            if(time.slice(0, 10) == current_time.slice(0, 10)){                
                sun_timing_index = sun_timing.indexOf(time);                
            }
        });

        const sunRise = data.daily.sunrise[sun_timing_index].slice(11);
        const sunSet = data.daily.sunset[sun_timing_index].slice(11);

        const hour_12 = String(((parseInt(sunSet.slice(0, 2), 10) + 11) % 12) + 1).padStart(2, '0');

        const date = new Date();
        const currentDateYear = date.toLocaleDateString("en-US", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        });       
        
        const weatherCode = {
            0: "Sunny",
            1: "Mostly Sunny",
            2: "Partly Cloudy",
            3: "Cloudy",
            45: "Foggy",
            48: "Freezing Fog",
            51: "Light Drizzle",
            53: "Drizzle",
            55: "Heavy Drizzle",
            56: "Freezing Drizzle",
            57: "Freezing Drizzle",
            61: "Light Rain",
            63: "Moderate Rain",
            65: "Heavy Rain",
            66: "Freezing Rain",
            67: "Heavy Freezing Rain",
            71: "Light Snow",
            73: "Snowfall",
            75: "Heavy Snow",
            77: "Snow Grains",
            80: "Rain Showers",
            81: "Moderate Showers",
            82: "Heavy Showers",
            85: "Snow Showers",
            86: "Heavy Snow Showers",
            95: "Thunderstorm",
            96: "Thunderstorm with Hail",
            97: "Heavy Thunderstorm",
            99: "Thunderstorm with Heavy Hail"
        }

        document.getElementById("currentTemp").innerHTML = `${Math.round(current_temp)}&deg;C`;
        document.getElementById("currentWindSpeed").innerHTML = `${current_wind_speed} Km/h`;
        document.getElementById("currentHumidity").innerHTML = `${current_humidity}%`
        document.getElementById("currentVisibility").innerHTML = `${current_visibility/1000} Km`
        document.getElementById("currentPressure").innerHTML = `${current_pressure} hPA`;
        document.getElementById("currentUV").innerHTML = uvIndex;
        document.getElementById("sunrise").innerHTML = sunRise + " am";
        document.getElementById("sunset").innerHTML = `${hour_12}:${sunSet.slice(3, 5)} pm`;
        document.getElementById("currentDateYear").innerHTML = currentDateYear;
        document.getElementById("feelsLikeTemp").innerHTML = `Feels Like ${data.current.apparent_temperature}&deg;C`
        document.getElementById("weatherCondition").innerHTML = weatherCode[data.current.weather_code];

        const dates = data.hourly.time;
        const temperatures = data.hourly.temperature_2m;
        for (let i = 0; i < 25; i++) {            
            const temp = temperatures[i];
            const hour = new Date(dates[i]).toLocaleTimeString("en-US", {
                hour: "numeric",                
                hour12: true
            });
            
            const currentHour = new Date(current_time).toLocaleTimeString("en-US", {
                hour: "numeric",
                hour12: true
            })

            let card = `<div class="card">
            <span class="time">${hour.toLowerCase()}</span>
            <img src="assets/svg/sun.svg" alt="sun">
            <span class="temp">${Math.round(temp)}&deg;</span>
            </div>`;

            if(hour == currentHour){
                card = `<div class="card current">
                <span class="time">${hour.toLowerCase()}</span>
                <img src="assets/svg/sun.svg" alt="sun">
                <span class="temp">${Math.round(temp)}&deg;</span>
                </div>`;
            }
            
            document.getElementById("cards").innerHTML += card;
        }
        
        

    } catch(error){
        console.log(error.message);
    }
}
getWeather();

// changing clock time function
function updateTime(){
    const date = new Date();    
    const currentTime = date.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true
    })
    document.getElementById("currentTime").innerHTML = currentTime;
}
setInterval(updateTime, 1000);

// geting location from the coordinates and updait them
async function getLocation(lat, long){
    try{
        const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${long}&format=jsonv2&addressdetails=1&utm_source=chatgpt.com`;
        const response = await fetch(url);
        
        if(!response.ok){
            throw new Error("location not found");
        }
        const locatiion_data = await response.json();

        console.log(locatiion_data);
        const address = locatiion_data.address;
        const city = address.city || address.town || address.village || address.municipality || "Unknow Location";
        const state = address.state || "";
        const country = address.country || "";

        document.getElementById("locationShow").innerHTML = `${city}, ${state}, ${country}`;
        document.getElementById("inputLocation").value = `${city}, ${state}, ${country}`;
    } catch (error){
        console.log(error.message);
    }
}
getLocation(latitude, longitude);

//scroll of hourly forecast cards
const containerForecastCards = document.querySelector(".cards")

document.querySelector("#rightArrow").addEventListener('click', ()=>{
    containerForecastCards.scrollBy({
        left: 200,
        behavior: "smooth"
    })
})