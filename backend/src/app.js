const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { syncDatabase } = require('./models');

// Importar rotas
const authRoutes = require('./routes/auth');
const timeRecordRoutes = require('./routes/timeRecords');
const adminRoutes = require('./routes/admin');
const absenceRoutes = require('./routes/absence');

const app = express();

// CORS simplificado - permitir tudo em produção
app.use(cors());

app.use(express.json());

// Inicializar banco
syncDatabase();

// Rotas
app.use('/api/auth', authRoutes);
app.use('/api/time-records', timeRecordRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/absence', absenceRoutes);

app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'API PontoFácil funcionando!',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV
  });
});

app.get('/', (req, res) => {
  res.json({ 
    message: 'Bem-vindo à API PontoFácil!',
    docs: '/health para status da API'
  });
});

module.exports = app;