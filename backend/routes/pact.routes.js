
const express = require('express');
const router = express.Router();

const {
    createPact,
    getMyPacts,
    getPactById,
    respondToPact
} = require('../controllers/pact.controller');

const {
    authenticate
} = require('../middleware/auth.middleware');

// GET MY PACTS
router.get('/my-pacts', authenticate, getMyPacts);

// CREATE PACT
router.post('/', authenticate, createPact);

// RESPOND TO PACT
router.patch('/:id/respond', authenticate, respondToPact);

// GET PACT DETAIL
router.get('/:id', authenticate, getPactById);

module.exports = router;
