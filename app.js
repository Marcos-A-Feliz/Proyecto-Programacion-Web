const express = require('express')
const app = express()

app.use(express.json())

// Los datos se guardan en memoria y se reinician cada vez que arranca el servidor.
const productos = [
    {
        id: 1,
        nombre: 'Teclado inalambrico',
        descripcion: 'Teclado 101 teclas idioma ingles',
        precio: 1500.00
    },
    {
        id: 2,
        nombre: 'Mouse inalambrico',
        descripcion: 'Mouse optico inalambrico.',
        precio: 600.00
    },
    {
        id: 3,
        nombre: 'Monitor 23.5 pulgadas full hd',
        descripcion: 'Monitor Full HD panel IPS',
        precio: 6500.00
    }
]

app.get('/productos', (req, res) => {
    res.json(productos)
})

app.get('/productos/:id', (req, res) => {
    const id = parseInt(req.params.id)
    const producto = productos.find(p => p.id === id)

    if (!producto) {
        return res.status(404).json({ mensaje: 'Producto no encontrado' })
    }

    res.json(producto)
})

app.post('/productos', (req, res) => {
    const { nombre, descripcion, precio } = req.body

    if (precio === undefined || precio === null || precio === '') {
        return res.status(400).json({ mensaje: 'El precio es obligatorio' })
    }

    if (!nombre || !descripcion) {
        return res.status(400).json({ mensaje: 'Los campos nombre y descripcion son obligatorios' })
    }

    const precioNumerico = parseFloat(precio)
    if (isNaN(precioNumerico) || precioNumerico <= 0) {
        return res.status(400).json({ mensaje: 'El precio debe ser un número mayor a cero' })
    }

    // Usar el ID mayor, en vez de la cantidad de productos, evita repetir IDs tras borrar elementos.
    const nuevoId = productos.length > 0 ? Math.max(...productos.map(p => p.id)) + 1 : 1

    const nuevoProducto = {
        id: nuevoId,
        nombre,
        descripcion,
        precio: precioNumerico
    }

    productos.push(nuevoProducto)
    res.status(201).json(nuevoProducto)
})

app.put('/productos/:id', (req, res) => {
    const id = parseInt(req.params.id)
    const indice = productos.findIndex(p => p.id === id)

    if (indice === -1) {
        return res.status(404).json({ mensaje: 'Producto no encontrado' })
    }

    const { nombre, descripcion, precio } = req.body

    if (precio === undefined || precio === null || precio === '') {
        return res.status(400).json({ mensaje: 'El precio es obligatorio' })
    }

    if (!nombre || !descripcion) {
        return res.status(400).json({ mensaje: 'Los campos nombre y descripcion son obligatorios' })
    }

    const precioNumerico = parseFloat(precio)
    if (isNaN(precioNumerico) || precioNumerico <= 0) {
        return res.status(400).json({ mensaje: 'El precio debe ser un número mayor a cero' })
    }

    productos[indice] = {
        id: id,
        nombre,
        descripcion,
        precio: precioNumerico
    }

    res.json(productos[indice])
})

app.delete('/productos/:id', (req, res) => {
    const id = parseInt(req.params.id)
    const indice = productos.findIndex(p => p.id === id)

    if (indice === -1) {
        return res.status(404).json({ mensaje: 'Producto no encontrado' })
    }

    const productoEliminado = productos.splice(indice, 1)[0]

    res.json({
        mensaje: 'Producto eliminado',
        producto: productoEliminado
    })
})

app.use((req, res) => {
    res.status(404).json({ mensaje: 'Ruta no encontrada' })
})

app.use((error, req, res, next) => {
    if (res.headersSent) {
        return next(error)
    }

    const status = Number.isInteger(error.status) && error.status >= 400 && error.status < 600
        ? error.status
        : 500
    const mensaje = status === 400
        ? 'La solicitud contiene JSON inválido'
        : status < 500
            ? 'Solicitud no válida'
            : 'Error interno del servidor'

    if (status >= 500) {
        console.error(error)
    }

    res.status(status).json({ mensaje })
})

app.listen(3000, () => {
    console.log('Servidor corriendo en http://localhost:3000')
})