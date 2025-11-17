require('dotenv').config();
const { OpenAI } = require('openai');
const empresa = require('./empresa');  // Importa os dados da empresa

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const conversations = {};  // Armazena o histórico de conversas
const cache = {};  // Armazena as respostas no cache

const MAX_HISTORY = 10;  // Limita o número de turnos no histórico

// Função para tratar a conversa com o modelo
async function chat(userId, message) {
  // Verifica o cache para ver se a resposta já foi gerada
  if (cache[message]) {
    return cache[message];
  }

  // Inicializa o histórico de conversas se não existir
  if (!conversations[userId]) {
    conversations[userId] = [];
  }

  // Adiciona a mensagem do usuário ao histórico
  conversations[userId].push({ role: 'user', content: message });

  // Limita o histórico a MAX_HISTORY
  const history = conversations[userId].slice(-MAX_HISTORY);

  try {
    // Criação do contexto com os dados da empresa e perguntas frequentes
    const systemMessage = `
      Você é um assistente virtual da empresa ${empresa.nome}. 
      A empresa está localizada em ${empresa.endereco}. 
      O horário de funcionamento é ${empresa.horarioFuncionamento}. 
      Os produtos disponíveis são:
      - ${empresa.produtos.map(p => `${p.nome} - ${p.preco}`).join('\n- ')}.

      As perguntas mais frequentes são:
      ${empresa.perguntasFrequentes.map(p => `- Pergunta: "${p.pergunta}"\nResposta: "${p.resposta}"`).join('\n\n')}

      Se o usuário fizer alguma dessas perguntas, forneça a resposta correspondente.
    `;

    // Faz a chamada para a API OpenAI para gerar uma resposta
    const response = openai.responses.create({
    model: "gpt-5-nano",
    input: "write a haiku about ai",
    store: true,
    });

    // Obtém a resposta do modelo
    const botReply = response.then((result) => console.log(result.output_text));

    // Atualiza o histórico de conversas
    conversations[userId].push({ role: 'assistant', content: botReply });

    // Armazena no cache para não repetir as respostas
    cache[message] = botReply;

    return botReply;
  } catch (error) {
    console.error('Erro ao chamar a OpenAI:', error);
    throw new Error('Erro ao obter resposta da OpenAI');
  }
}

module.exports = { chat };
