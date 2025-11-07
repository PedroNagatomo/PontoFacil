const express = require('express');
const app = express();

// Teste básico de rotas
app.get('/test', (req, res) => {
  res.json({ message: 'Rota de teste funcionando!' });
});

app.listen(5001, () => {
  console.log('Servidor de teste rodando na porta 5001');
});