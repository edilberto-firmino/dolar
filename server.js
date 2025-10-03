const express = require('express');
const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode');
const bodyParser = require('body-parser');
const cors = require('cors');
const http = require('http');
const socketIo = require('socket.io');
const fs = require('fs');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

const PORT = process.env.PORT || 3000;

// Middlewares
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));

// Variáveis globais
let client;
let qrCodeData = null;
let isClientReady = false;
let flows = [];

// Carregar fluxos salvos
const loadFlows = () => {
  try {
    if (fs.existsSync('flows.json')) {
      const data = fs.readFileSync('flows.json', 'utf8');
      flows = JSON.parse(data);
      console.log('Fluxos carregados:', flows.length);
    }
  } catch (error) {
    console.error('Erro ao carregar fluxos:', error);
    flows = [];
  }
};

// Salvar fluxos
const saveFlows = () => {
  try {
    fs.writeFileSync('flows.json', JSON.stringify(flows, null, 2));
    console.log('Fluxos salvos com sucesso');
  } catch (error) {
    console.error('Erro ao salvar fluxos:', error);
  }
};

// Inicializar cliente WhatsApp
const initializeWhatsApp = () => {
  client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: {
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--no-first-run',
        '--no-zygote',
        '--disable-gpu'
      ]
    }
  });

  // Evento: QR Code gerado
  client.on('qr', async (qr) => {
    console.log('QR Code recebido');
    qrCodeData = await qrcode.toDataURL(qr);
    io.emit('qr', qrCodeData);
  });

  // Evento: Cliente pronto
  client.on('ready', () => {
    console.log('WhatsApp conectado!');
    isClientReady = true;
    qrCodeData = null;
    io.emit('ready', { message: 'WhatsApp conectado com sucesso!' });
  });

  // Evento: Cliente autenticado
  client.on('authenticated', () => {
    console.log('Cliente autenticado');
    io.emit('authenticated');
  });

  // Evento: Falha na autenticação
  client.on('auth_failure', (msg) => {
    console.error('Falha na autenticação:', msg);
    io.emit('auth_failure', msg);
  });

  // Evento: Cliente desconectado
  client.on('disconnected', (reason) => {
    console.log('Cliente desconectado:', reason);
    isClientReady = false;
    io.emit('disconnected', reason);
  });

  // Evento: Mensagem recebida
  client.on('message', async (message) => {
    console.log('Mensagem recebida:', message.body);
    
    // Emitir mensagem para o frontend
    io.emit('message', {
      from: message.from,
      body: message.body,
      timestamp: message.timestamp
    });

    // Processar fluxos
    await processFlows(message);
  });

  // Inicializar cliente
  client.initialize();
};

// Processar fluxos de mensagens
const processFlows = async (message) => {
  if (!flows || flows.length === 0) return;

  const activeFlows = flows.filter(f => f.active);
  
  for (const flow of activeFlows) {
    // Verificar se a mensagem corresponde ao gatilho
    const trigger = flow.trigger.toLowerCase();
    const messageBody = message.body.toLowerCase().trim();
    
    let shouldTrigger = false;
    
    if (flow.triggerType === 'exact') {
      shouldTrigger = messageBody === trigger;
    } else if (flow.triggerType === 'contains') {
      shouldTrigger = messageBody.includes(trigger);
    } else if (flow.triggerType === 'starts') {
      shouldTrigger = messageBody.startsWith(trigger);
    }
    
    if (shouldTrigger) {
      console.log(`Fluxo "${flow.name}" acionado`);
      
      // Executar ações do fluxo
      for (const action of flow.actions) {
        try {
          if (action.type === 'reply') {
            await message.reply(action.content);
            console.log('Resposta enviada:', action.content);
          } else if (action.type === 'delay') {
            await new Promise(resolve => setTimeout(resolve, action.duration));
          }
        } catch (error) {
          console.error('Erro ao executar ação:', error);
        }
      }
      
      // Se o fluxo não permite múltiplas execuções, para aqui
      if (!flow.allowMultiple) {
        break;
      }
    }
  }
};

// Rotas da API

// Status do WhatsApp
app.get('/api/status', (req, res) => {
  res.json({
    ready: isClientReady,
    hasQR: qrCodeData !== null
  });
});

// Obter QR Code
app.get('/api/qr', (req, res) => {
  if (qrCodeData) {
    res.json({ qr: qrCodeData });
  } else if (isClientReady) {
    res.json({ message: 'WhatsApp já está conectado' });
  } else {
    res.json({ message: 'Aguardando QR Code...' });
  }
});

// Desconectar WhatsApp
app.post('/api/disconnect', async (req, res) => {
  try {
    if (client) {
      await client.destroy();
      isClientReady = false;
      qrCodeData = null;
      res.json({ message: 'WhatsApp desconectado' });
    } else {
      res.json({ message: 'Cliente não inicializado' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Reconectar WhatsApp
app.post('/api/reconnect', (req, res) => {
  try {
    if (client) {
      client.destroy();
    }
    initializeWhatsApp();
    res.json({ message: 'Reconectando...' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Listar fluxos
app.get('/api/flows', (req, res) => {
  res.json(flows);
});

// Criar fluxo
app.post('/api/flows', (req, res) => {
  const flow = {
    id: Date.now().toString(),
    name: req.body.name,
    trigger: req.body.trigger,
    triggerType: req.body.triggerType || 'exact',
    actions: req.body.actions || [],
    active: req.body.active !== false,
    allowMultiple: req.body.allowMultiple || false,
    createdAt: new Date().toISOString()
  };
  
  flows.push(flow);
  saveFlows();
  res.json(flow);
});

// Atualizar fluxo
app.put('/api/flows/:id', (req, res) => {
  const index = flows.findIndex(f => f.id === req.params.id);
  
  if (index === -1) {
    return res.status(404).json({ error: 'Fluxo não encontrado' });
  }
  
  flows[index] = {
    ...flows[index],
    ...req.body,
    id: req.params.id,
    updatedAt: new Date().toISOString()
  };
  
  saveFlows();
  res.json(flows[index]);
});

// Deletar fluxo
app.delete('/api/flows/:id', (req, res) => {
  const index = flows.findIndex(f => f.id === req.params.id);
  
  if (index === -1) {
    return res.status(404).json({ error: 'Fluxo não encontrado' });
  }
  
  flows.splice(index, 1);
  saveFlows();
  res.json({ message: 'Fluxo deletado' });
});

// Enviar mensagem manual
app.post('/api/send', async (req, res) => {
  try {
    if (!isClientReady) {
      return res.status(400).json({ error: 'WhatsApp não está conectado' });
    }
    
    const { number, message } = req.body;
    
    if (!number || !message) {
      return res.status(400).json({ error: 'Número e mensagem são obrigatórios' });
    }
    
    const chatId = number.includes('@c.us') ? number : `${number}@c.us`;
    await client.sendMessage(chatId, message);
    
    res.json({ message: 'Mensagem enviada com sucesso' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Socket.IO
io.on('connection', (socket) => {
  console.log('Cliente conectado via Socket.IO');
  
  // Enviar status atual
  socket.emit('status', {
    ready: isClientReady,
    hasQR: qrCodeData !== null
  });
  
  if (qrCodeData) {
    socket.emit('qr', qrCodeData);
  }
  
  socket.on('disconnect', () => {
    console.log('Cliente desconectado');
  });
});

// Inicializar
loadFlows();
initializeWhatsApp();

// Iniciar servidor
server.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
  console.log(`Acesse: http://localhost:${PORT}`);
});
