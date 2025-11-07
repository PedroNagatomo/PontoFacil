const { Sequelize } = require("sequelize");

const isProduction = process.env.NODE_ENV === "production";

const sequelize = isProduction
  ? new Sequelize(process.env.DATABASE_URL, {
      dialect: "postgres",
      dialectOptions: {
        ssl: {
          require: true,
          rejectUnauthorized: false,
        },
      },
      loggin: false,
    })
  : new Sequelize({
      dialect: "sqlite",
      storage: "./database.sqlite",
      logging: console.log,
    });

const testConnection = async () => {
    try{
        await sequelize.authenticate();
        console.log(`Conexão com ${isProduction ? 'PostgreSQL' : 'SQLite'} estabelecida`);
        return true;
    } catch (error){
        console.error('Erro ao conectar com o banco:', error.message);
        return false;
    }
};

module.exports = {
    sequelize,
    testConnection,
    Sequelize
};

