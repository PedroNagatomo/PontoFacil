const express = require('express');
const userController = require('../controllers/userController');
const timeRecordController = require('../controllers/timeRecordController');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

const router = express.Router();

// Todas as rotas exigem autenticação e privilégios de admin
router.use(authMiddleware);
router.use(adminMiddleware);

// Gestão de usuários
router.get('/users', userController.getAllUsers);
router.post('/users', userController.createUser);
router.put('/users/:id', userController.updateUser);

// Estatísticas
router.get('/stats', userController.getSystemStats);

// Registros (acesso admin a todos os registros)
router.get('/users/:userId/records', userController.getUserRecords);
router.get('/time-records', timeRecordController.getAllRecords);

module.exports = router;