require('dotenv').config();

module.exports = {
    mongoURI: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/service-seller',
    jwtSecret: process.env.JWT_SECRET || 'your-default-secret-key',
    port: process.env.PORT || 5000
};