const mongoose = require('mongoose')

const usuarioSchema = new mongoose.Schema({
    nombre: { type: String, required: true, trim: true },
    // unique crea un índice, no es un validador: el duplicado llega como error 11000
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // Guarda el hash de bcrypt, nunca el texto plano (ver authController)
    password: { type: String, required: true }
})

module.exports = mongoose.model('Usuario', usuarioSchema)
