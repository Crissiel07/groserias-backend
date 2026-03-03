require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

// Conectar a MongoDB Atlas
connectDB();

const app = express();

// Middlewares
app.use(cors({
    origin: process.env.FRONTEND_URL || '*', // Configuración dinámica para producción
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true
}));
app.use(express.json());

// Rutas
const swearRoutes = require('./routes/swearRoutes');
app.use('/api', swearRoutes);

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: 'Servidor Frasco de Groserías funcionando 🤬' });
});

// Ruta raíz
app.get('/', (req, res) => {
    res.json({ message: 'API Frasco de Groserías v1.0' });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});
