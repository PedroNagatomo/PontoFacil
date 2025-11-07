const express = require('express');
const timeRecordController = require('../controllers/timeRecordController');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

const router = express.Router();

// Rotas para funcionários
router.post('/register', authMiddleware, timeRecordController.registerTime);
router.get('/my-records', authMiddleware, timeRecordController.getUserRecords);
router.get('/status', authMiddleware, timeRecordController.getCurrentStatus); // ← ESTA LINHA DEVE EXISTIR

// Rotas para administradores
router.get('/all', authMiddleware, adminMiddleware, timeRecordController.getAllRecords);

module.exports = router;