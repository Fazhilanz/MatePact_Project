
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');
const pactRoutes = require('./routes/pact.routes');

require('dotenv').config();

const sequelize = require('./config/database');

// LOAD MODELS & ASSOCIATIONS
require('./models/associations');

const authRoutes = require('./routes/auth.routes');
const adminRoutes = require('./routes/admin.routes');
const teamRoutes = require('./routes/team.routes');

const app = express();

// ===============================
// RATE LIMITER
// ===============================

const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: {
        success: false,
        message: 'Terlalu banyak request. Silakan coba lagi nanti.'
    }
});

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: {
        success: false,
        message: 'Terlalu banyak percobaan login. Silakan coba lagi dalam 15 menit.'
    }
});

// ===============================
// SECURITY MIDDLEWARE
// ===============================

app.use(helmet());


const allowedOrigins = [
    process.env.FRONTEND_URL,
    'http://127.0.0.1:5500',
    'http://localhost:5500'
].filter(Boolean);

app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        return callback(new Error('Not allowed by CORS'));
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));


// ===============================
// BODY PARSER
// ===============================

app.use(express.json({
    limit: '10kb'
}));

app.use(express.urlencoded({
    extended: true,
    limit: '10kb'
}));

// ===============================
// API ROUTES
// ===============================

app.use('/api', apiLimiter);

app.use('/api/auth/login', loginLimiter);
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/teams', teamRoutes);
app.use('/api/pacts', pactRoutes);

// ===============================
// MAIN ROUTE
// ===============================

app.get('/', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'MatePact API is running!'
    });
});

// ===============================
// DATABASE & SERVER
// ===============================

const PORT = process.env.PORT || 3000;

const startServer = async () => {
    try {
        await sequelize.authenticate();

        console.log('PostgreSQL Connected Successfully!');

        app.listen(PORT, () => {
            console.log(`MatePact API running on port ${PORT}`);
        });
    } catch (error) {
        console.error('Database Connection Failed:', error.message);
        process.exit(1);
    }
};

startServer();
