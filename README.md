# Práctica 8 — Arquitectura MVC y autenticación con JWT

API REST de productos hecha con Node.js, Express y MongoDB (Mongoose), organizada con el patrón **MVC**. Incluye **registro e inicio de sesión de usuarios** con contraseñas encriptadas (bcrypt) y **tokens JWT** para proteger las operaciones que modifican datos.

**Autor:** Marcos Adrián Feliz — Matrícula 2025-0934
**Materia:** Programación Web — Full Stack (ITLA) · **Docente:** Luis Soto

Continúa la [Práctica 7](https://github.com/Marcos-A-Feliz/Proyecto-Programacion-Web/tree/Practica-7-API-Productos-con-MongoDB), donde la API estaba en un solo archivo y cualquiera podía crear, modificar o borrar productos.

---

## Tecnologías

- Node.js y Express
- MongoDB Atlas con Mongoose
- bcryptjs: encriptar contraseñas
- jsonwebtoken: crear y verificar tokens
- dotenv: variables de entorno

## Estructura del proyecto

```
├── app.js                          # Configura Express, conecta a MongoDB y monta las rutas
├── models/
│   ├── Producto.js                 # Schema de producto
│   └── Usuario.js                  # Schema de usuario (email único)
├── controllers/
│   ├── productoController.js       # Lógica del CRUD de productos
│   └── authController.js           # Lógica de registro y login
├── routes/
│   ├── productoRoutes.js           # Rutas de /productos
│   └── authRoutes.js               # Rutas de /auth
└── middlewares/
    └── auth.js                     # Verifica el token JWT
```

- **Modelos:** definen la forma de los datos y se comunican con MongoDB.
- **Controladores:** contienen la lógica de cada operación.
- **Rutas:** asocian cada método y URL con su controlador.
- **Middleware:** se ejecuta antes del controlador y decide si la petición continúa.

## Instalación

1. Clonar el repositorio y cambiar a esta rama:
   ```
   git clone https://github.com/Marcos-A-Feliz/Proyecto-Programacion-Web.git
   cd Proyecto-Programacion-Web
   git checkout Practica-8-MVC-JWT
   ```
2. Instalar las dependencias:
   ```
   npm install
   ```
3. Crear un archivo `.env` en la raíz con estas variables:
   ```
   MONGODB_URI=mongodb+srv://usuario:clave@cluster0.xxxxx.mongodb.net/tienda
   PORT=3000
   JWT_SECRET=una_clave_larga_y_dificil_de_adivinar
   ```
   El `.env` no se sube al repositorio, porque está en `.gitignore`.
4. Iniciar el servidor:
   ```
   node app.js
   ```
   En la terminal debe aparecer:
   ```
   Conectado a MongoDB
   Servidor corriendo en http://localhost:3000
   ```

## Endpoints

| Método | Ruta | Acción | Acceso |
|---|---|---|---|
| POST | `/auth/registro` | Registrar un usuario | Público |
| POST | `/auth/login` | Iniciar sesión y recibir el token | Público |
| GET | `/productos` | Listar todos los productos | Público |
| GET | `/productos/:id` | Obtener un producto por id | Público |
| POST | `/productos` | Crear un producto | Requiere token |
| PUT | `/productos/:id` | Actualizar un producto | Requiere token |
| DELETE | `/productos/:id` | Eliminar un producto | Requiere token |

## Uso

### Registro

```http
POST http://localhost:3000/auth/registro
Content-Type: application/json

{
  "nombre": "Ana Perez",
  "email": "ana@correo.com",
  "password": "clave123"
}
```

Responde **201** con los datos del usuario, sin la contraseña.

### Login

```http
POST http://localhost:3000/auth/login
Content-Type: application/json

{
  "email": "ana@correo.com",
  "password": "clave123"
}
```

Responde **200** con un `token` que vence en 1 hora.

### Rutas protegidas

Para crear, actualizar o eliminar productos hay que enviar el token en el encabezado:

```
Authorization: Bearer TU_TOKEN
```

En Postman: pestaña **Authorization**, tipo **Bearer Token**, y se pega el token.

Ejemplo de cuerpo para crear o actualizar un producto:

```json
{
  "nombre": "Shampoo de coco",
  "descripcion": "Para cabello seco",
  "precio": 350
}
```

## Códigos de respuesta

| Código | Cuándo |
|---|---|
| 200 | Operación exitosa |
| 201 | Usuario o producto creado |
| 400 | Faltan datos, datos no válidos, id mal formado o JSON inválido |
| 401 | Credenciales incorrectas, o token ausente, inválido o expirado |
| 404 | Producto o ruta no encontrados |
| 409 | El email ya está registrado |
| 500 | Error interno del servidor |

## Seguridad

- Las contraseñas se guardan encriptadas con `bcrypt.hash(password, 10)`. En la base de datos se ven como un texto que empieza con `$2a$` o `$2b$`.
- La contraseña nunca se devuelve en las respuestas.
- El login responde el mismo mensaje si el email no existe o si la contraseña es incorrecta, para no revelar qué correos están registrados.
- `JWT_SECRET` y la cadena de conexión a MongoDB están en el `.env`, nunca en el código.

## Pruebas realizadas

| # | Método | Caso | Resultado esperado |
|---|---|---|---|
| 1 | POST | Registrar un usuario nuevo | 201, sin contraseña |
| 2 | POST | Registrar el mismo email otra vez | 409 |
| 3 | POST | Login con credenciales correctas | 200 y token |
| 4 | POST | Login con contraseña incorrecta | 401 |
| 5 | GET | Listar productos sin token | 200 |
| 6 | POST | Crear producto sin token | 401 |
| 7 | POST | Crear producto con token válido | 201 |
| 8 | PUT | Actualizar producto con token válido | 200 |
| 9 | DELETE | Eliminar con token alterado | 401 |
| 10 | DELETE | Eliminar con token válido | 200 |

