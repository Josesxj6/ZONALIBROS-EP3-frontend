# Zona Libros EP3

Frontend React con Vite y Bootstrap. Requiere Node.js compatible con Vite 8 y la API de Zona Libros iniciada en el puerto 8080.

```powershell
npm.cmd ci
npm.cmd run dev
```

Abre la URL que indica Vite, normalmente `http://localhost:5173`. Vite reenvía `/api` al backend. Usa la tienda para registrarte como cliente. Las cuentas de administración y ventas se configuran al arrancar el backend.

```powershell
$env:CHROME_BIN = 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
npm.cmd test
npm.cmd run build
```

Karma guarda su informe en `coverage/`. Para ver el catálogo, iniciar sesión o comprar desde React, mantén abiertas ambas terminales.

## Reportes de ventas

El panel de administración incluye gráficos de barras con Chart.js y react-chartjs-2. Los datos provienen de GET /api/v1/reportes/ventas: ventas por mes y por categoría, en pesos chilenos. Solo se suman pedidos aprobados. Al cancelar o registrar una devolución desde el panel, ambos gráficos se actualizan. El vendedor y el cliente no tienen acceso a los reportes. Cada gráfico incluye una tabla desplegable con los valores y un mensaje cuando no hay ventas.
