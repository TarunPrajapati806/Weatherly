const canvas = document.getElementById("temperatureChart");

const data = {
    labels: [
        "6 AM",
        "9 AM",
        "12 PM",
        "3 PM",
        "6 PM",
        "9 PM"
    ],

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
    data: data,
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
const aqiValue = 32;
new Chart(document.getElementById("aqiChart"), {
    type: "doughnut",
    data: {
        datasets: [{
            data: [aqiValue, 50 - aqiValue],
            backgroundColor: [
                "#19df79",
                "#263b54"
            ],
            borderWidth: 0,
            borderRadius: 10,
            spacing: 2
        }]
    },

    options: {
        responsive: true,
        maintainAspectRatio: false,
        rotation: 270,
        circumference: 180,
        cutout: "90%",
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