const { Sequelize } = require('sequelize');
require('dotenv').config();

const isProduction = process.env.NODE_ENV === 'production';

let sequelize;

if (isProduction) {
  // Configuração para PostgreSQL em produção
  sequelize = new Sequelize(process.env.DATABASE_URL, {
    dialect: 'postgres',
    logging: false, // Desativa logs em produção
    dialectOptions: {
      ssl: false // Se usar RDS, mude para true
    },
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    }
  });
} else {
  // Configuração para SQLite em desenvolvimento
  sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: './database.sqlite',
    logging: console.log
  });
}

const testConnection = async () => {
  try {
    await sequelize.authenticate();
    console.log(`✅ Conexão com ${isProduction ? 'PostgreSQL' : 'SQLite'} estabelecida!`);
    return true;
  } catch (error) {
    console.error('❌ Erro ao conectar com o banco:', error.message);
    return false;
  }
};

module.exports = { 
  sequelize, 
  testConnection,
  Sequelize 
};