const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'El nombre es obligatorio'],
            unique: true,
            trim: true,
        },
    },
    {
        timestamps: true, // crea createdAt y updatedAt automáticamente
    }
);

module.exports = mongoose.model('User', UserSchema);
