require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');

const seedUsers = async () => {
    await connectDB();

    try {
        const users = ['Usuario A', 'Usuario B'];

        for (const name of users) {
            const exists = await User.findOne({ name });
            if (!exists) {
                await User.create({ name });
                console.log(`✅ Creado: ${name}`);
            } else {
                console.log(`⚠️  Ya existe: ${name}`);
            }
        }

        console.log('\n🌱 Seed completado. Usuarios en la DB:');
        const allUsers = await User.find({}, 'name _id');
        allUsers.forEach((u) => console.log(`  - ${u.name}  (id: ${u._id})`));
    } catch (error) {
        console.error('❌ Error en el seed:', error.message);
    } finally {
        await mongoose.disconnect();
        console.log('\n🔌 Desconectado de MongoDB Atlas.');
    }
};

seedUsers();
