const express = require('express');
const absenceController = require('../controllers/absenceController');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

const router = express.Router();

// Rotas para funcionários
router.post('/requests', authMiddleware, absenceController.createRequest);
router.get('/my-requests', authMiddleware, absenceController.getUserRequests);
router.delete('/requests/:id', authMiddleware, absenceController.deleteRequest);

// Rotas para administradores
router.get('/requests', authMiddleware, adminMiddleware, absenceController.getAllRequests);
router.put('/requests/:id/status', authMiddleware, adminMiddleware, absenceController.updateRequestStatus);
router.get('/stats', authMiddleware, adminMiddleware, absenceController.getRequestStats);

module.exports = router;