const {sequelize} = require('../src/models');
const fs = require('fs');
const path = require('path');

async function resetDatabase(){
    try{
        console.log('Reiniciando o banco de dados...');

        await sequelize.close();

        const dbPath = path.join(__dirname, '../database.sqlite');
        if (fs.existsSync(dbPath)){
            fs.unlinkSync(dbPath);
            console.log('Arquivo do banco de dados');
        }

        const {syncDatabase} = require('../src/models');
        await syncDatabase();

        console.log('Banco de dados reiniciando com sucesso!');
        process.exit(0);
    } catch (error){
        console.error('Erro ao reiniciar o banco:', error);
        process.exit(1);
    }
}

resetDatabase();