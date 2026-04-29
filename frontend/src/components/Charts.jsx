import React from 'react'
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement } from 'chart.js'
import { Bar, Doughnut } from 'react-chartjs-2'

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement)

export function BarChart({ data, title }) {
  const chartData = {
    labels: data?.map(d => d.label) || [],
    datasets: [{
      label: title,
      data: data?.map(d => d.value) || [],
      backgroundColor: 'rgba(46, 204, 113, 0.6)',
      borderColor: 'rgba(46, 204, 113, 1)',
      borderWidth: 1
    }]
  }

  const options = {
    responsive: true,
    plugins: {
      legend: { position: 'top' },
      title: { display: !!title, text: title }
    }
  }

  return <Bar data={chartData} options={options} />
}

export function DonutChart({ data, title }) {
  const chartData = {
    labels: data?.map(d => d.label) || [],
    datasets: [{
      data: data?.map(d => d.value) || [],
      backgroundColor: [
        'rgba(46, 204, 113, 0.8)',
        'rgba(52, 152, 219, 0.8)',
        'rgba(243, 156, 18, 0.8)',
        'rgba(231, 76, 60, 0.8)',
        'rgba(155, 89, 182, 0.8)'
      ],
      borderWidth: 0
    }]
  }

  const options = {
    responsive: true,
    plugins: {
      legend: { position: 'right' },
      title: { display: !!title, text: title }
    }
  }

  return <Doughnut data={chartData} options={options} />
}
