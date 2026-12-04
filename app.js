require('dotenv').config()

const express = require('express')
const mongoose = require('mongoose')

const productoRoutes = require('./routes/productoRoutes')
const authRoutes = require('./routes/authRoutes')

const app = express()
const PORT = process.env.PORT || 3000

// Sin esto req.body llega undefined en las peticiones con JSON
app.use(express.json())

app.use('/productos', productoRoutes)
app.use('/auth', authRoutes)

// Va después de las rutas para responder en JSON y no con la página HTML por defecto de Express
app.use((req, res) => {
    res.status(404).json({ mensaje: 'Ruta no encontrada' })
})

// Lleva 4 parámetros para que Express lo trate como manejador de errores (p. ej. JSON mal escrito)
app.use((error, req, res, next) => {
    // Si la respuesta ya empezó a enviarse no se puede cambiar; se delega a Express
    if (res.headersSent) {
        return next(error)
    }

    // Solo se respeta un status de error válido; cualquier otro valor se trata como 500
    const status = Number.isInteger(error.status) && error.status >= 400 && error.status < 600
        ? error.status
        : 500
    // Mensajes genéricos para no exponer detalles internos al cliente
    const mensaje = status === 400
        ? 'La solicitud contiene JSON inválido'
        : status < 500
            ? 'Solicitud no válida'
            : 'Error interno del servidor'

    // Solo se registran los 5xx: los 4xx son fallos del cliente, no del servidor
    if (status >= 500) {
        console.error(error)
    }

    res.status(status).json({ mensaje })
})

// Se escucha solo tras conectar para no aceptar peticiones sin base de datos disponible
mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
        console.log('Conectado a MongoDB')
        app.listen(PORT, () => {
            console.log('Servidor corriendo en http://localhost:' + PORT)
        })
    })
    .catch((error) => {
        console.error('Error al conectar con MongoDB:', error.message)
    })
