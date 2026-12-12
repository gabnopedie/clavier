const express = require('express');
const router = express.Router();

const AnaliseController = require('../controllers/AnaliseController');
const uploadMiddleware = require('../middlewares/uploadMiddleware');

router.get('/analises', (req, res) => AnaliseController.getAll(req, res));
router.get('/analises/:id', (req, res) => AnaliseController.getById(req, res));
router.post('/analises', uploadMiddleware, (req, res) => AnaliseController.create(req, res));

module.exports = router;
