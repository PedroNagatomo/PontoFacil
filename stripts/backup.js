const fs = require('fs');
const path = require('path');

// Simples backup do SQLite
const backupDatabase = () => {
  const source = path.join(__dirname, '../database.sqlite');
  const backupDir = path.join(__dirname, '../backups');
  
  if (!fs.existsSync(backupDir)) {
    fs.mkdirSync(backupDir);
  }
  
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const destination = path.join(backupDir, `database-backup-${timestamp}.sqlite`);
  
  if (fs.existsSync(source)) {
    fs.copyFileSync(source, destination);
    console.log(`✅ Backup criado: ${destination}`);
  }
};

backupDatabase();