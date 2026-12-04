const mongoose = require('mongoose')

const productoSchema = new mongoose.Schema({
    nombre: { type: String, required: true },
    descripcion: { type: String, required: true },
    // Se repite la regla del controlador para proteger la base si se guarda desde otro sitio
    // Validador propio en lugar de min porque min es inclusivo y aceptaría el 0
    precio: {
        type: Number,
        required: true,
        validate: {
            validator: (valor) => valor > 0,
            message: 'El precio debe ser mayor que cero'
        }
    }
})

module.exports = mongoose.model('Producto', productoSchema)
