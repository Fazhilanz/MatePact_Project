
const { Sequelize } = require('sequelize');
const pg = require('pg');

require('dotenv').config();

let sequelize;

if (process.env.NODE_ENV === 'production') {
    // Production: Neon PostgreSQL
    sequelize = new Sequelize(process.env.DATABASE_URL, {
        dialect: 'postgres',
        dialectModule: pg,
        dialectOptions: {
            ssl: {
                require: true,
                rejectUnauthorized: false
            }
        },
        logging: false
    });
} else {
    // Development: PostgreSQL lokal
    sequelize = new Sequelize(
        process.env.DB_NAME,
        process.env.DB_USER,
        process.env.DB_PASSWORD,
        {
            host: process.env.DB_HOST,
            port: Number(process.env.DB_PORT),
            dialect: 'postgres',
            dialectModule: pg,
            logging: false
        }
    );
}

module.exports = sequelize;
