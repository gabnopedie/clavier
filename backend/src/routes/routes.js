const express = require('express');
const router = express.Router();

const PartituraController = require('../controllers/PartituraController');

// --- PARTITURAS (rotas públicas) ---
router.get('/partituras', (req, res) => PartituraController.getAll(req, res));
router.get('/partituras/:id', (req, res) => PartituraController.getById(req, res));

module.exports = router;
