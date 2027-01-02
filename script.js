const canvas = document.getElementById("temperatureChart");
const chart_data = {
    labels: ["6 AM", "9 AM", "12 PM", "3 PM", "6 PM", "9 PM"],
    datasets: [{
        label: "Temperature °C",
        data: [],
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
                    autoskip: true,                    
                    color: "white",
                    font: {
                        size : 10
                    }
                }
            },
            y: {
                ticks: {
                    color: "white",
                    font: {
                        size: 10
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
const temperatureChart = new Chart(canvas, config);

//aqi gauge chart
let aqi = 0;
const aqi_chart = new Chart(document.getElementById("aqiChart"), {
    type: "doughnut",
    data: {
        datasets: [{
            data: [aqi, 500 - aqi],
            backgroundColor: ["#FF7E00", "#263b54"],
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

//error popup message
function showPopUp(message){
    document.querySelector(".error").classList.add("animate");    
    document.querySelector(".error > div").innerHTML = `${message}. Try Refreshing The Page.`;
    
    document.querySelector(".error > button").addEventListener('click', ()=>{
        document.querySelector(".error").classList.remove("animate");                
    })
}

//start fetching data
const API_URL = "https://api.open-meteo.com/v1/forecast";
let Default_latitude = 28.3668;
let Default_longitude = 79.4317;

let data;
async function getWeather(tempUnit, latitude, longitude){
    try {
        document.getElementById("loading").classList.remove("hidden");
        let unitForTemp = "&deg;C";
        if(tempUnit == "fahrenheit"){
            unitForTemp = "&deg;F"
        }
        const url = `${API_URL}?latitude=${latitude}&longitude=${longitude}&daily=sunrise,sunset&hourly=weather_code,uv_index,temperature_2m,precipitation_probability,precipitation&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,weather_code,precipitation,surface_pressure,visibility&timezone=auto&temperature_unit=${tempUnit}&forecast_days=16`
        const response = await fetch(url);        
        data = await response.json();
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
        const weatherIcons = {
            0: "sun",
            1: "sun",
            2: "clouds",
            3: "clouds",
        
            45: "fog",
            48: "fog",
        
            51: "drizzle",
            53: "drizzle",
            55: "drizzle",
        
            56: "freezing_drizzle",
            57: "freezing_drizzle",
        
            61: "rain",
            63: "rain",
            65: "rain",
        
            66: "freezing-rain",
            67: "freezing-rain",
        
            71: "snow",
            73: "snow",
            75: "snow",
            77: "snow_grains",
        
            80: "rain_showers",
            81: "rain_showers",
            82: "rain_showers",
        
            85: "snow_showers",
            86: "snow_showers",
        
            95: "thunderstorm",
            96: "thunderstorm_hail",
            97: "thunderstorm",
            99: "thunderstorm_hail"
        };
        document.getElementById("currentTemp").innerHTML = `${Math.round(current_temp)}${unitForTemp}`;
        document.getElementById("currentWindSpeed").innerHTML = `${current_wind_speed} Km/h`;
        document.getElementById("currentHumidity").innerHTML = `${current_humidity}%`
        document.getElementById("currentVisibility").innerHTML = `${current_visibility/1000} Km`
        document.getElementById("currentPressure").innerHTML = `${current_pressure} hPA`;
        document.getElementById("currentUV").innerHTML = uvIndex;
        document.getElementById("sunrise").innerHTML = sunRise + " am";
        document.getElementById("sunset").innerHTML = `${hour_12}:${sunSet.slice(3, 5)} pm`;
        document.getElementById("currentDateYear").innerHTML = currentDateYear;
        document.getElementById("feelsLikeTemp").innerHTML = `Feels Like ${Math.round(data.current.apparent_temperature)}${unitForTemp}`
        document.getElementById("weatherCondition").innerHTML = weatherCode[data.current.weather_code];
        document.querySelector(".mainIcon").src = `assets/svg/${weatherIcons[data.current.weather_code]}.svg`;

        const imageName = weatherCode[data.current.weather_code].replaceAll(" ", "");
        document.querySelector(".image-weather").style.backgroundImage = `url(assets/images/${imageName}.png)`;


        const dates = data.hourly.time;
        const temperatures = data.hourly.temperature_2m;

        
        let currentDateIndex = dates.indexOf(current_time.replace(/:\d{2}$/, ":00"));
        const currentHour = new Date(current_time).toLocaleTimeString("en-US", {
            hour: "numeric",
            hour12: true
        })

        let labelsGraph = [];
        let dataGraph = [];        
        

        const rain_probability = data.hourly.precipitation_probability;
        const rain_precepitation = data.hourly.precipitation;

        let max_probability = 0;
        let index_max_probability = 0;
        
        document.getElementById("cards").innerHTML = "";
        for (let i = 0; i < 24; i++) {            
            const temp = Math.round(temperatures[i]);
            const hour = new Date(dates[i]).toLocaleTimeString("en-US", {
                hour: "numeric",                
                hour12: true
            });

            let card = `<div class="card">
            <span class="time">${hour.toLowerCase()}</span>
            <img src="assets/svg/${weatherIcons[data.hourly.weather_code[i]]}.svg" alt="sun">
            <span class="temp">${temp}${unitForTemp}</span>
            </div>`;

            if(hour == currentHour){                
                card = `<div class="card current">
                <span class="time">Now</span>
                <img src="assets/svg/${weatherIcons[data.hourly.weather_code[i]]}.svg" alt="sun">
                <span class="temp">${temp}${unitForTemp}</span>
                </div>`;
            }            
            document.getElementById("cards").innerHTML += card;

            const hourforGraph = new Date(dates[i+currentDateIndex]).toLocaleTimeString("en-US", {
                hour: "numeric",
                hour12: true
            })            
            const tempforGraph = Math.round(temperatures[i+currentDateIndex]);

            labelsGraph.push(hourforGraph);
            dataGraph.push(tempforGraph);   

            //for rain max value
            if(rain_probability[i+currentDateIndex] > max_probability){
                max_probability = rain_probability[i+currentDateIndex];
                index_max_probability = currentDateIndex+i;
            }            
        }    
        
        const preciTime = new Date(data.hourly.time[index_max_probability]).toLocaleTimeString("en-US", {
            hour: 'numeric',
            hour12: true
        })
        document.querySelector("#rainProbability").innerHTML = `${max_probability}%`;
        document.querySelector("#rainPrecipitation").innerHTML = `${rain_precepitation[index_max_probability]} mm`;
        document.querySelector("#preciTime").innerHTML = `at Next ${preciTime}`;


        temperatureChart.data.labels = labelsGraph;
        temperatureChart.data.datasets[0].data = dataGraph;
        if(tempUnit != "celsius"){
            temperatureChart.data.datasets[0].label = `Temperature °F`;
        }
        temperatureChart.update();
        
        document.querySelector(".current")?.scrollIntoView({
            behavior: "smooth",
            block: "nearest",
            inline: "center"
        })
        EnableDisableArrow();

        //fetchin the data for aqi
        const url_AQI = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${latitude}&longitude=${longitude}&current=us_aqi,pm10,pm2_5&timezone=auto`;
        const response_AQI = await fetch(url_AQI);
        const AQI_Data = await response_AQI.json();
        //setting the aqi gauge
        aqi = AQI_Data.current.us_aqi;
        console.log(AQI_Data);
        document.querySelector("#aqiValue").innerHTML = aqi;
        aqi_chart.data.datasets[0].data = [aqi, 500 - aqi];
        
        let aqiColor, aqiStatus, aqiDescription;

        if (aqi <= 50) {
            aqiColor = "#00E400";
            aqiStatus = "Good";
            aqiDescription = "Air quality is satisfactory.";
        } 
        else if (aqi <= 100) {
            aqiColor = "#FFFF00";
            aqiStatus = "Moderate";
            aqiDescription = "Air quality is acceptable.";
        } 
        else if (aqi <= 150) {
            aqiColor = "#FF7E00";
            aqiStatus = "Unhealthy for SG";
            aqiDescription = "Sensitive groups may experience health effects.";
        } 
        else if (aqi <= 200) {
            aqiColor = "#FF0000";
            aqiStatus = "Unhealthy";
            aqiDescription = "Everyone may experience Unhealth effects.";
        } 
        else if (aqi <= 300) {
            aqiColor = "#8F3F97";
            aqiStatus = "Very Unhealthy";
            aqiDescription = "Health alert for everyone.";
        } 
        else {
            aqiColor = "#7E0023";
            aqiStatus = "Hazardous";
            aqiDescription = "Serious health effects are possible.";
        }

        aqi_chart.data.datasets[0].backgroundColor = [aqiColor, "#263b54"];
        document.documentElement.style.setProperty('--aqiColor', aqiColor);
        document.querySelector("#aqiStatus").innerHTML = aqiStatus;
        document.querySelector("#aqiDescription").innerHTML = aqiDescription;
        document.querySelector("#pm2_5Value").innerHTML = `${Math.round(AQI_Data.current.pm2_5)} µg/m³`
        document.querySelector("#pm10Value").innerHTML = `${Math.round(AQI_Data.current.pm10)} µg/m³`


        aqi_chart.update();

        document.getElementById("loading").classList.add("hidden");        
        
    } catch(error){
        document.getElementById("loading").classList.add("hidden");        
        showPopUp(error.message);
    }
}
getWeather("celsius", Default_latitude, Default_longitude);

// changing clock time function
function updateTime(){
    try{

        const date = new Date();    
        const currentTime = date.toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: true
        })
        document.getElementById("currentTime").innerHTML = currentTime;
    }catch(error){
        showPopUp(error.message);
    }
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
        showPopUp(error.message);
        console.log(error.message);
    }
}
getLocation(Default_latitude, Default_longitude);

//function for eanble or disable arrows
function EnableDisableArrow(){    
    if(containerForecastCards.scrollLeft === 0){
        leftArrow.classList.add("disabledArrow");
    }else{
        leftArrow.classList.remove("disabledArrow");
    }
    
    if(containerForecastCards.clientWidth + containerForecastCards.scrollLeft >= containerForecastCards.scrollWidth - 1){
        rightArrow.classList.add("disabledArrow");
    }else{
        rightArrow.classList.remove("disabledArrow");
    }
}

//scroll of hourly forecast cards
const containerForecastCards = document.querySelector(".cards")
const rightArrow = document.querySelector("#rightArrow");
const leftArrow = document.querySelector("#leftArrow");

rightArrow.addEventListener('click', ()=>{
    containerForecastCards.scrollBy({
        left: 250,
        behavior: "smooth"
    })       
})
leftArrow.addEventListener('click', ()=>{
    containerForecastCards.scrollBy({
        left: -250,
        behavior: "smooth"
    })    
})
containerForecastCards.addEventListener('scroll', EnableDisableArrow);

const activeBG = document.getElementById("swapTempUnit");
let tempUnitForCheck = "C";

document.getElementById("tempUnit").addEventListener('click', ()=>{    
    if(tempUnitForCheck == "C"){        
        tempUnitForCheck = "F";
        getWeather("fahrenheit", Default_latitude, Default_longitude);
        activeBG.style.transform = "translateX(90%)";
    }else{        
        tempUnitForCheck = "C";
        getWeather("celsius", Default_latitude, Default_longitude);
        activeBG.style.transform = "translateX(0)";
    }  

})

//changing duration of temperature trend graph

let dateOfDay =  [];
let tempOfDay = [];

function getDurationTemp(days, tempUnitForCheck){
    try{
        dateOfDay = [];
        tempOfDay = [];
        let sum = 0;

        if(days != 1){
            for(let i = 0; i < 24*days; i++){        
                sum += data.hourly.temperature_2m[i];
                if((i+1) % 24 === 0){
                    const currentDay = new Date(data.hourly.time[i]).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short"
                    });
                    let currentTemp = Math.round(sum/24);
                    dateOfDay.push(currentDay);
                    tempOfDay.push(currentTemp);                        
                    sum = 0;
                }
            }
        }else{
            for(let i=0; i<24; i++){                       
                let currentDateIndex = data.hourly.time.indexOf(data.current.time.replace(/:\d{2}$/, ":00"));                         
                const currentDay = new Date(data.hourly.time[i+currentDateIndex]).toLocaleTimeString("en-US", {
                    hour: "numeric",
                    hour12: true
                });
                const currentTemp = data.hourly.temperature_2m[i+currentDateIndex];
                dateOfDay.push(currentDay);
                tempOfDay.push(currentTemp);                        
            }
        }
        temperatureChart.data.labels = dateOfDay;
        temperatureChart.data.datasets[0].data = tempOfDay;

        if(tempUnitForCheck != "C"){
            temperatureChart.data.datasets[0].label = `Temperature °F`;
        }
        temperatureChart.update();
    }catch(error){
        showPopUp(error.message);
    }
}

const durationOptions = document.querySelectorAll(".duration > span");

durationOptions.forEach(element => {
    element.addEventListener('click', (e) =>{
        const option = e.currentTarget.className;
        const swap_bg = document.querySelector(".highlight");
        if(option == "today"){            
            swap_bg.style.transform = "translateX(0px)";
            getDurationTemp(1);

            // if(tempUnitForCheck == "C"){                        
            //     getWeather("celsius", Default_latitude, Default_longitude);                
            // }else{                        
            //     getWeather("fahrenheit", Default_latitude, Default_longitude);                
            // }  

        }else if(option == "week"){            
            swap_bg.style.transform = "translateX(63px)";
            getDurationTemp(7);
        }else{            
            swap_bg.style.transform = "translateX(140px)";
            getDurationTemp(15);
        }
    })
})
//dropdown
const inputBox = document.querySelector("#inputLocation");

async function getPlaceDropdown(inputVal){
    if(inputVal.length > 2){
        document.getElementById("searchLoader").classList.remove("hidden");

        const api = `https://geocoding-api.open-meteo.com/v1/search?name=${inputVal}&count=10&language=en&format=json`;
        try{
            const response_geo = await fetch(api);        
            const data_geo = await response_geo.json();        
            const dropDown = document.querySelector("#dropdown");   
            dropDown.innerHTML = "" ;
            
            if(!response_geo.ok || !Array.isArray(data_geo.results) || data_geo.results.length === 0){
                dropDown.innerHTML += `<div class="result">
                <span class="location" id="searchLocation">No locations found,&nbsp;</span>
                <span class="country" id="searchCountry">Try Another Name...</span>
                </div>`;
                document.getElementById("searchLoader").classList.add("hidden");
            }else{
                for(let i=0; i<data_geo.results.length; i++){
                    const name = data_geo.results[i].name;
                    const country = data_geo.results[i].country;
                    const data_lat = data_geo.results[i].latitude;
                    const data_long = data_geo.results[i].longitude;
                    
                    dropDown.innerHTML += `<div class="result" data-lat="${data_lat}" data-lon="${data_long}">
                    <span class="location" id="searchLocation">${name},&nbsp;</span>
                    <span class="country" id="searchCountry">${country}</span>
                    </div>`;            
                }
                document.querySelectorAll(".result").forEach((e)=>{
                    e.addEventListener('click', ()=>{                    
                        Default_latitude = e.dataset.lat;
                        Default_longitude = e.dataset.lon;
                        
                        getLocation(Default_latitude, Default_longitude);

                        if(tempUnitForCheck == "C"){                        
                            getWeather("celsius", Default_latitude, Default_longitude);                
                        }else{                        
                            getWeather("fahrenheit", Default_latitude, Default_longitude);                
                        } 
                        document.querySelector("#dropdown").innerHTML = "";
                    })
                })
            }        
            document.getElementById("searchLoader").classList.add("hidden");
        }catch(error){        
            showPopUp(error.message);
        }
    }
}
inputBox.addEventListener('input', ()=>{
    const inputValue = inputBox.value;
    getPlaceDropdown(inputValue);
})
const search_wrapper = document.getElementById("search-wrapper");

document.addEventListener('click', (e)=>{
    if(!search_wrapper.contains(e.target)){
        document.querySelector("#dropdown").innerHTML = "";
    }
})
document.querySelector("#clear").addEventListener('click', ()=>{
    inputBox.value = "";
})

 // key functions in search bar
 let activeIndex = -1;
 
 inputBox.addEventListener('keydown', (event)=>{
     const allResults = document.querySelectorAll(".result");
    // console.log(event.key);

    const key = event.key;
    if(activeIndex >= 0 && activeIndex < allResults.length){
        allResults[activeIndex].classList.remove("resultActive");
    }

    switch (key){
        case "ArrowDown":
            activeIndex = (activeIndex + 1) % allResults.length;
            allResults[activeIndex].classList.add("resultActive");
            break;
        case "ArrowUp":
            activeIndex = (activeIndex - 1 + allResults.length) % allResults.length;
            allResults[activeIndex].classList.add("resultActive");
            break;
        case "Enter":
            const currentResult = allResults[activeIndex];
            Default_latitude = currentResult.dataset.lat;
            Default_longitude = currentResult.dataset.lon;
            
            getLocation(Default_latitude, Default_longitude);

            if(tempUnitForCheck == "C"){                        
                getWeather("celsius", Default_latitude, Default_longitude);                
            }else{                        
                getWeather("fahrenheit", Default_latitude, Default_longitude);                
            } 
            document.querySelector("#dropdown").innerHTML = "";
            activeIndex = -1;
        case "Escape":
            document.querySelector("#dropdown").innerHTML = "";
            activeIndex = -1;
    }
 })

 function success(pos) {
    const crd = pos.coords;
  
    console.log("Your current position is:");
    console.log(`Latitude: ${crd.latitude}`);
    console.log(`Longitude: ${crd.longitude}`);
    console.log(`More or less ${crd.accuracy} meters.`);
  }
  
  function error(err) {
    console.warn(`ERROR(${err.code}): ${err.message}`);
  }

 navigator.geolocation.getCurrentPosition(success, error);