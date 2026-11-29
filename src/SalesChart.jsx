import React, { useId } from 'react';
import { Chart as ChartJS, BarController, BarElement, CategoryScale, LinearScale, Tooltip, Legend } from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { formatPrice } from './data';

ChartJS.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip, Legend);

export function monthLabel(value) {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(value)) return value;
  return new Intl.DateTimeFormat('es-CL', { month: 'short', year: 'numeric', timeZone: 'UTC' })
    .format(new Date(`${value}-01T00:00:00Z`));
}

export function SalesChart({ title, points = [], monthly = false }) {
  const headingId = useId();
  const labels = points.map(point => monthly ? monthLabel(point.label) : point.label);
  const amounts = points.map(point => point.total);
  const total = amounts.reduce((sum, amount) => sum + amount, 0);
  const data = {
    labels,
    datasets: [{ label: 'Ventas aprobadas (CLP)', data: amounts,
      backgroundColor: monthly ? '#805936' : '#397766',
      borderRadius: 5, maxBarThickness: 72 }]
  };
  const options = {
    responsive: true, maintainAspectRatio: false, animation: false,
    plugins: {
      legend: { display: false },
      tooltip: { callbacks: { label: context => `Ventas: ${formatPrice(context.parsed.y)}` } }
    },
    scales: {
      x: { title: { display: true, text: monthly ? 'Mes' : 'Categoría' }, grid: { display: false } },
      y: { beginAtZero: true, title: { display: true, text: 'Monto vendido (CLP)' },
        ticks: { precision: 0, callback: value => formatPrice(value) } }
    }
  };
  return <section className="form-panel h-100" aria-labelledby={headingId}>
    <h3 id={headingId} className="h5">{title}</h3>
    {points.length === 0 ? <p className="mb-0" role="status">Todavía no hay ventas aprobadas.</p> : <>
      <p>Total: <strong>{formatPrice(total)}</strong></p>
      <div style={{ position: 'relative', height: 320, minWidth: 0 }}>
        <Bar data={data} options={options} role="img"
          aria-label={`${title}. Montos en pesos chilenos. Consulta los valores en Ver datos del gráfico.`} />
      </div>
      <details className="mt-3">
        <summary>Ver datos del gráfico</summary>
        <div className="table-responsive"><table className="table table-sm mt-2">
          <caption className="visually-hidden">{title}, montos en pesos chilenos</caption>
          <thead><tr><th scope="col">{monthly ? 'Mes' : 'Categoría'}</th><th scope="col">Ventas (CLP)</th></tr></thead>
          <tbody>{points.map((point, index) => <tr key={point.label}>
            <th scope="row">{labels[index]}</th><td>{formatPrice(point.total)}</td>
          </tr>)}</tbody>
        </table></div>
      </details>
    </>}
  </section>;
}
