const { sequelize, testConnection } = require('../config/database');

// Importar modelos
const User = require('./User');
const TimeRecord = require('./TimeRecord');
const AbsenceRequest = require('./AbsenceRequest'); // NOVO

// Inicializar modelos
const models = {
  User: User,
  TimeRecord: TimeRecord,
  AbsenceRequest: AbsenceRequest // NOVO
};

// Definir novas associações
User.associate = function(models) {
  User.hasMany(TimeRecord, {
    foreignKey: 'userId',
    as: 'timeRecords'
  });
  User.hasMany(AbsenceRequest, { // NOVO
    foreignKey: 'userId',
    as: 'absenceRequests'
  });
};

TimeRecord.associate = function(models) {
  TimeRecord.belongsTo(User, {
    foreignKey: 'userId',
    as: 'user'
  });
};

AbsenceRequest.associate = function(models) { // NOVO
  AbsenceRequest.belongsTo(User, {
    foreignKey: 'userId',
    as: 'user'
  });
  AbsenceRequest.belongsTo(User, { // Para approvedBy
    foreignKey: 'approvedBy',
    as: 'approver'
  });
};

// Chamar associate para cada modelo
User.associate(models);
TimeRecord.associate(models);
AbsenceRequest.associate(models); // NOVO

const syncDatabase = async () => {
  try {
    await testConnection();
    
    // Sincronizar cada modelo individualmente
    await User.sync({ force: false });
    console.log('✅ Tabela User sincronizada!');
    
    await TimeRecord.sync({ force: false });
    console.log('✅ Tabela TimeRecord sincronizada!');
    
    await AbsenceRequest.sync({ force: false }); // NOVO
    console.log('✅ Tabela AbsenceRequest sincronizada!');
    
    // Criar usuário admin padrão
    await createDefaultAdmin();
    
  } catch (error) {
    console.error('❌ Erro ao sincronizar modelos:', error);
  }
};

const createDefaultAdmin = async () => {
  try {
    const existingAdmin = await User.findOne({ where: { email: 'admin@pontofacil.com' } });
    
    if (!existingAdmin) {
      await User.create({
        name: 'Administrador',
        email: 'admin@pontofacil.com',
        password: 'admin123',
        role: 'admin'
      });
      console.log('👑 Usuário admin criado: admin@pontofacil.com / admin123');
    }
  } catch (error) {
    console.error('❌ Erro ao criar admin padrão:', error);
  }
};

module.exports = {
  sequelize,
  User,
  TimeRecord,
  AbsenceRequest, // NOVO
  syncDatabase
};