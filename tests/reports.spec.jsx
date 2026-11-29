import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { Chart } from 'chart.js';
import { SalesChart } from '../src/SalesChart.jsx';

describe('Gráficos de reportes', () => {
  let host, root;
  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host);
  });
  afterEach(() => { act(() => root.unmount()); host.remove(); });

  it('informa que no hay ventas y no dibuja una escala vacía', () => {
    act(() => root.render(<SalesChart title="Ventas por mes" points={[]} monthly />));
    expect(host.textContent).toContain('Todavía no hay ventas aprobadas.');
    expect(host.querySelector('canvas')).toBeNull();
  });
  it('representa meses y montos de la API con un total y una tabla accesible', () => {
    act(() => root.render(<SalesChart title="Ventas por mes" monthly points={[
      {label: '2026-01', total: 5000}, {label: '2026-02', total: 8000}
    ]} />));
    const chart = Chart.getChart(host.querySelector('canvas'));
    expect(chart.data.datasets[0].data).toEqual([5000, 8000]);
    expect(chart.data.labels[0]).toContain('2026');
    expect(chart.data.labels[0]).toContain('ene');
    expect(host.textContent).toContain('$13.000');
    expect(host.querySelectorAll('tbody tr').length).toBe(2);
    expect(host.querySelector('canvas').getAttribute('role')).toBe('img');
  });
  it('actualiza los montos y limpia el gráfico cuando ya no quedan ventas aprobadas', () => {
    act(() => root.render(<SalesChart title="Ventas por categoría" points={[{label:'Grecia', total:9000}]} />));
    const canvas = host.querySelector('canvas');
    act(() => root.render(<SalesChart title="Ventas por categoría" points={[{label:'Grecia', total:4000}]} />));
    expect(Chart.getChart(canvas).data.datasets[0].data).toEqual([4000]);
    expect(host.textContent).not.toContain('$9.000');
    act(() => root.render(<SalesChart title="Ventas por categoría" points={[]} />));
    expect(Chart.getChart(canvas)).toBeUndefined();
    expect(host.querySelector('canvas')).toBeNull();
  });
  it('representa cada categoría sin alterar los importes del reporte', () => {
    act(() => root.render(<SalesChart title="Ventas por categoría" points={[
      {label:'Roma', total:0}, {label:'Filosofía', total:12000}
    ]} />));
    const chart = Chart.getChart(host.querySelector('canvas'));
    expect(chart.data.labels).toEqual(['Roma','Filosofía']);
    expect(chart.data.datasets[0].data).toEqual([0,12000]);
    expect(chart.options.scales.y.beginAtZero).toBeTrue();
  });
});
