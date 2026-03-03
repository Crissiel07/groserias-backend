const SwearLog = require('../models/SwearLog');
const User = require('../models/User');

// ─── Helpers de rango del mes actual ─────────────────────────────────────────
const getMonthRange = () => {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    return { start, end };
};

// ─── POST /api/swear ──────────────────────────────────────────────────────────
// Registra una nueva grosería
const registerSwear = async (req, res) => {
    try {
        const { sinner_id, reporter_id, word } = req.body;

        if (!sinner_id || !reporter_id || !word) {
            return res.status(400).json({
                error: 'Faltan campos: sinner_id, reporter_id y word son obligatorios.',
            });
        }

        // Verificar que ambos usuarios existen
        const [sinner, reporter] = await Promise.all([
            User.findById(sinner_id),
            User.findById(reporter_id),
        ]);

        if (!sinner) return res.status(404).json({ error: 'Pecador no encontrado.' });
        if (!reporter) return res.status(404).json({ error: 'Reportador no encontrado.' });

        const log = await SwearLog.create({
            sinner_id,
            reporter_id,
            word: word.trim(),
            // amount y timestamp se asignan por defecto en el modelo
        });

        // Devolver el log con los nombres para mayor claridad
        const populated = await log.populate([
            { path: 'sinner_id', select: 'name' },
            { path: 'reporter_id', select: 'name' },
        ]);

        res.status(201).json({ message: '¡Grosería registrada! 🤬', data: populated });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// ─── GET /api/stats/total ─────────────────────────────────────────────────────
// Suma total acumulada en el mes actual por usuario y en general
const getTotal = async (req, res) => {
    try {
        const { start, end } = getMonthRange();

        // 1. Total general
        const generalResult = await SwearLog.aggregate([
            { $match: { timestamp: { $gte: start, $lt: end } } },
            { $group: { _id: null, total: { $sum: '$amount' } } },
        ]);
        const total = generalResult.length > 0 ? generalResult[0].total : 0;

        // 2. Total por usuario
        const userResult = await SwearLog.aggregate([
            { $match: { timestamp: { $gte: start, $lt: end } } },
            {
                $group: {
                    _id: '$sinner_id',
                    total: { $sum: '$amount' }
                }
            },
            {
                $lookup: {
                    from: 'users',
                    localField: '_id',
                    foreignField: '_id',
                    as: 'user',
                },
            },
            { $unwind: '$user' },
            {
                $project: {
                    _id: 0,
                    usuario: '$user.name',
                    total: 1
                }
            }
        ]);

        res.json({
            mes: `${start.toLocaleString('es', { month: 'long' })} ${start.getFullYear()}`,
            total_acumulado: total,
            total_usuarios: userResult,
            currency: 'pesos',
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// ─── GET /api/stats/ranking ───────────────────────────────────────────────────
// Palabras más usadas por usuario en el mes actual
const getRanking = async (req, res) => {
    try {
        const { start, end } = getMonthRange();

        const result = await SwearLog.aggregate([
            { $match: { timestamp: { $gte: start, $lt: end } } },
            {
                $group: {
                    _id: { sinner_id: '$sinner_id', word: '$word' },
                    count: { $sum: 1 },
                    total_amount: { $sum: '$amount' },
                },
            },
            { $sort: { count: -1 } },
            {
                $lookup: {
                    from: 'users',
                    localField: '_id.sinner_id',
                    foreignField: '_id',
                    as: 'user',
                },
            },
            { $unwind: '$user' },
            {
                $project: {
                    _id: 0,
                    usuario: '$user.name',
                    palabra: '$_id.word',
                    veces: '$count',
                    multa_total: '$total_amount',
                },
            },
        ]);

        res.json({ ranking: result });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// ─── GET /api/stats/worst-day ─────────────────────────────────────────────────
// Día del mes con más groserías
const getWorstDay = async (req, res) => {
    try {
        const { start, end } = getMonthRange();

        const result = await SwearLog.aggregate([
            { $match: { timestamp: { $gte: start, $lt: end } } },
            {
                $group: {
                    _id: {
                        $dateToString: { format: '%Y-%m-%d', date: '$timestamp', timezone: '-04:00' },
                    },
                    total_groserías: { $sum: 1 },
                    total_multa: { $sum: '$amount' },
                },
            },
            { $sort: { total_groserías: -1 } },
        ]);

        if (result.length === 0) {
            return res.json({ message: 'No hay registros este mes. ¡Bien portados! 🥳' });
        }

        const peorDia = result[0];

        res.json({
            peor_dia: peorDia._id,
            total_groserías: peorDia.total_groserías,
            total_multa: peorDia.total_multa,
            ranking_dias: result,
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = { registerSwear, getTotal, getRanking, getWorstDay };
