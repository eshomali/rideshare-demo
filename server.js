require('dotenv').config();
const app = require('./src/app');
const { initDatabase } = require('./src/config/database');
const config = require('./src/config/config');

async function start() {
    await initDatabase();
    app.listen(config.port);
}

start();