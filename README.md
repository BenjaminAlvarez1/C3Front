# SansanSalud — Backend for Frontend (BFF) con NestJS & Mockoon

Servicio **Backend for Frontend (BFF)** desarrollado en **NestJS** y **TypeScript** para el portal de autoatención de **SansanSalud**. Consume la API hospitalaria central simulada en **Mockoon** (puerto `3001`), aplica reducción de atributos confidenciales, formateo de nombres, normalización de texto y cálculo derivado de copago según previsión, exponiendo una API optimizada para el cliente web en el puerto `3000`.

## Arquitectura del Proyecto

```text
.
├── sansansalud-mockoon.json          # Entorno exportado de Mockoon (puerto 3001, prefijo /api)
├── swagger.yaml                      # Especificación OpenAPI de la API hospitalaria simulada
├── src/
│   ├── main.ts                       # Punto de entrada NestJS (puerto 3000 + CORS habilitado)
│   ├── app.module.ts                 # Módulo raíz de la aplicación
│   └── atenciones/
│       ├── atenciones.module.ts      # Módulo de dominio con inyección de dependencias
│       ├── atenciones.controller.ts  # Capa REST (GET /atenciones, GET /atenciones/:id)
│       ├── atenciones.service.ts     # Consumo HTTP vía Axios hacia Mockoon (:3001) + resiliencia
│       ├── dto/
│       │   ├── atencion-api.dto.ts   # Contrato completo de la API externa (Mockoon)
│       │   └── atencion-bff.dto.ts   # Modelo reducido expuesto al frontend
│       └── mappers/
│           └── atencion.mapper.ts    # Transformación, reducción y cálculo de copago
└── package.json
```

## Requisitos Previos

- Node.js 18+ y npm
- Mockoon Desktop o `@mockoon/cli`

## 1. Levantar la API Mock en Mockoon (puerto 3001)

### Opción A — Mockoon Desktop
1. Abre **Mockoon**.
2. Selecciona **File → Open environment** e importa el archivo `sansansalud-mockoon.json` ubicado en la raíz del repositorio.
3. Inicia el servidor presionando el botón **Start server** (puerto `3001`, prefijo `/api`).

### Opción B — Mockoon CLI
```bash
npx @mockoon/cli start --data ./sansansalud-mockoon.json
```

Endpoints disponibles en el mock:
- `GET http://localhost:3001/api/atenciones` → `200 OK` (listado completo)
- `GET http://localhost:3001/api/atenciones/AT-101` (también `AT-102`, `AT-103`) → `200 OK`
- `GET http://localhost:3001/api/atenciones/ID-INEXISTENTE` → `404 Not Found`

## 2. Instalar y Ejecutar el BFF (puerto 3000)

```bash
npm install
npm run start:dev
```

El servicio escuchará en `http://localhost:3000` con CORS habilitado.

## Endpoints del BFF

| Método | Ruta | Respuesta exitosa | Errores controlados |
| :--- | :--- | :--- | :--- |
| `GET` | `/atenciones` | `200 OK` — Lista de `AtencionBffDto` | `500 Internal Server Error` (Mockoon caído/error) |
| `GET` | `/atenciones/:id` | `200 OK` — Objeto `AtencionBffDto` | `404 Not Found`, `500 Internal Server Error` |

### Ejemplo de Transformación Aplicada

- **Campos descartados**: `pacienteRut`, `boxAtencion`, `observacionesInternas`, `sucursal`, `codigoArancelario`, `valorConsulta`.
- **Nombres formateados**: `"Constanza"` + `"Valenzuela"` → `"C. Valenzuela"`, `"Roberto"` + `"Munoz"` → `"R. Munoz"`.
- **Especialidad normalizada**: `"CARDIOLOGIA"` → `"cardiologia"`.
- **Copago calculado**:
  - `FONASA`: 20% de `valorConsulta` (`45000` → `9000`)
  - `ISAPRE`: 30% de `valorConsulta` (`60000` → `18000`)
  - `PARTICULAR`: 100% de `valorConsulta` (`50000` → `50000`)

Ejemplo de respuesta de `GET http://localhost:3000/atenciones/AT-101`:
```json
{
  "id": "AT-101",
  "paciente": "C. Valenzuela",
  "medico": "R. Munoz",
  "especialidad": "cardiologia",
  "fechaHora": "2026-12-01T09:30:00Z",
  "prevision": "FONASA",
  "copago": 9000,
  "estado": "CONFIRMADA"
}
```

## Pruebas Automatizadas

```bash
npm test
npm run build
```
