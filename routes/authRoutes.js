const express = require('express')
const router = express.Router()
const { registrarUsuario, iniciarSesion } = require('../controllers/authController')

// Públicas porque el token se obtiene justamente al hacer login
router.post('/registro', registrarUsuario)
router.post('/login', iniciarSesion)

module.exports = router
