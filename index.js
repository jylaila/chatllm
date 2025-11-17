require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const { chat } = require('./chatService');

const app = express();
app.use(bodyParser.json());  // Para processar JSON no corpo da requisição

// Endpoint para o chatbot
app.post('/chat', async (req, res) => {
  try {
    const { userId, message } = req.body;

    // Valida se userId e message foram passados
    if (!userId || !message) {
      return res.status(400).json({ error: 'userId e message são obrigatórios' });
    }

    // Chama a função chat para obter a resposta do chatbot
    const reply = await chat(userId, message);

    // Retorna a resposta do chatbot
    res.json({ reply });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro no servidor do chatbot' });
  }
});

// Inicia o servidor na porta 3000
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Chatbot LLM rodando na porta ${PORT}`);
});
