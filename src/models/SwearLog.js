const mongoose = require('mongoose');

const SwearLogSchema = new mongoose.Schema(
    {
        sinner_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'El pecador es obligatorio'],
        },
        reporter_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'El reportador es obligatorio'],
        },
        word: {
            type: String,
            required: [true, 'La palabra es obligatoria'],
            trim: true,
        },
        amount: {
            type: Number,
            default: 50, // monto en pesos/moneda por defecto
        },
        timestamp: {
            type: Date,
            default: Date.now,
        },
    },
    {
        // versionKey desactivado para mantener los documentos limpios
        versionKey: false,
    }
);

module.exports = mongoose.model('SwearLog', SwearLogSchema);
