import React from 'react'
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
} from 'chart.js'
import { Line } from 'react-chartjs-2'

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend
)

const COLORS = [
    'rgb(99, 102, 241)',   // Indigo
    'rgb(168, 85, 247)',   // Purple
    'rgb(236, 72, 153)',   // Pink
    'rgb(34, 197, 94)',    // Green
    'rgb(251, 146, 60)',   // Orange
    'rgb(14, 165, 233)',   // Sky
    'rgb(234, 179, 8)',    // Yellow
    'rgb(239, 68, 68)',    // Red
]

const ScoreChart = ({ game }) => {
    if (!game.rounds || game.rounds.length === 0 || !game.players) {
        return null
    }

    // Prepare data for the chart
    const labels = game.rounds.map(round => `Round ${round.round_number}`)

    const datasets = game.players.map((player, index) => {
        let runningTotal = 0
        const data = game.rounds.map(round => {
            const score = round.scores?.find(s => s.player_id === player.id)
            runningTotal += score?.value || 0
            return runningTotal
        })

        return {
            label: player.name,
            data: data,
            borderColor: COLORS[index % COLORS.length],
            backgroundColor: COLORS[index % COLORS.length].replace('rgb', 'rgba').replace(')', ', 0.1)'),
            tension: 0.3,
            borderWidth: 3,
            pointRadius: 5,
            pointHoverRadius: 7,
        }
    })

    const data = {
        labels,
        datasets,
    }

    const options = {
        responsive: true,
        maintainAspectRatio: true,
        aspectRatio: 2,
        plugins: {
            legend: {
                position: 'top',
                labels: {
                    font: {
                        size: 14,
                        family: "'Inter', sans-serif",
                    },
                    padding: 15,
                    usePointStyle: true,
                },
            },
            title: {
                display: false,
            },
            tooltip: {
                backgroundColor: 'rgba(0, 0, 0, 0.8)',
                padding: 12,
                titleFont: {
                    size: 14,
                },
                bodyFont: {
                    size: 13,
                },
                cornerRadius: 8,
            },
        },
        scales: {
            y: {
                beginAtZero: true,
                grid: {
                    color: 'rgba(0, 0, 0, 0.05)',
                },
                ticks: {
                    font: {
                        size: 12,
                    },
                },
            },
            x: {
                grid: {
                    color: 'rgba(0, 0, 0, 0.05)',
                },
                ticks: {
                    font: {
                        size: 12,
                    },
                },
            },
        },
    }

    return (
        <div className="w-full">
            <Line data={data} options={options} />
        </div>
    )
}

export default ScoreChart
