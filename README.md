# Práctica 6 - API REST de productos

## Cómo ejecutar

Primero: Es necesario crear un archivo .env a partir del .env.example con tus propias credenciales de Mongo_URI y PORT.

```bash
npm install
npm run dev
```

El servidor corre en http://localhost:3000

## Endpoints

| Método | Ruta              | Estado        |
|--------|-------------------|---------------|
| GET    | /productos        | Implementado  |
| GET    | /productos/:id    | Implementado  |
| POST   | /productos        | Implementado  |
| PUT    | /productos/:id    | Implementado  |
| DELETE | /productos/:id    | Implementado  |

Los productos se guardan en base de datos MongoDB; al reiniciar el servidor, los datos permanecen.
