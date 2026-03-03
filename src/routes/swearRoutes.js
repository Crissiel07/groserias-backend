const express = require('express');
const router = express.Router();
const {
    registerSwear,
    getTotal,
    getRanking,
    getWorstDay,
} = require('../controllers/swearController');

// Registrar una grosería
router.post('/swear', registerSwear);

// Listar usuarios
const User = require('../models/User');
router.get('/users', async (req, res) => {
    try {
        const users = await User.find({}, 'name _id');
        res.json(users);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// Estadísticas del mes actual
router.get('/stats/total', getTotal);
router.get('/stats/ranking', getRanking);
router.get('/stats/worst-day', getWorstDay);

module.exports = router;
