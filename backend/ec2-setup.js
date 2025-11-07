// Script de setup simplificado para EC2
require('dotenv').config();
const { sequelize, syncDatabase } = require('./src/models');

const startServer = async () => {
  try {
    console.log('🔄 Iniciando servidor na EC2...');
    
    // Sincronizar banco
    await syncDatabase();
    
    // Iniciar servidor
    const app = require('./src/app');
    const PORT = process.env.PORT || 5000;
    
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`🚀 Servidor rodando na EC2!`);
      console.log(`📍 URL: http://SEU_IP_PUBLICO:${PORT}`);
      console.log(`📊 Health: http://SEU_IP_PUBLICO:${PORT}/health`);
    });
    
  } catch (error) {
    console.error('❌ Erro ao iniciar servidor:', error);
    process.exit(1);
  }
};

startServer();