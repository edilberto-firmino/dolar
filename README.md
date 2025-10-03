# 📱 WhatsApp Atendimento - Sistema de Fluxos Automatizados

Sistema completo para atendimento automatizado via WhatsApp com conexão por QR Code e criação de fluxos personalizados.

## 🚀 Funcionalidades

- ✅ **Conexão via QR Code** - Conecte seu WhatsApp escaneando o QR Code
- 🔄 **Fluxos Automatizados** - Crie fluxos de respostas automáticas
- 💬 **Monitoramento em Tempo Real** - Veja as mensagens recebidas em tempo real
- 🎯 **Gatilhos Personalizados** - Configure gatilhos por mensagem exata, contém palavra ou começa com
- ⚡ **Interface Moderna** - Interface web responsiva e intuitiva
- 🔌 **WebSocket** - Atualizações em tempo real via Socket.IO

## 📋 Pré-requisitos

- Node.js 14 ou superior
- NPM ou Yarn
- Navegador web moderno (Chrome, Firefox, Edge)

## 🛠️ Instalação

1. **Instale as dependências:**
```bash
npm install
```

2. **Inicie o servidor:**
```bash
npm start
```

Ou para desenvolvimento com auto-reload:
```bash
npm run dev
```

3. **Acesse a interface:**
Abra seu navegador e acesse: `http://localhost:3000`

## 📱 Como Usar

### 1. Conectar o WhatsApp

1. Acesse a interface web
2. Aguarde o QR Code aparecer
3. Abra o WhatsApp no seu celular
4. Vá em **Configurações > Aparelhos Conectados > Conectar Aparelho**
5. Escaneie o QR Code exibido na tela
6. Aguarde a confirmação de conexão

### 2. Criar um Fluxo

1. Clique no botão **"Novo Fluxo"**
2. Preencha os dados:
   - **Nome do Fluxo**: Nome identificador do fluxo
   - **Tipo de Gatilho**: 
     - *Mensagem Exata*: Ativa apenas se a mensagem for exatamente igual
     - *Contém Palavra*: Ativa se a mensagem contiver a palavra
     - *Começa Com*: Ativa se a mensagem começar com a palavra
   - **Palavra/Frase Gatilho**: A palavra ou frase que ativa o fluxo
3. Adicione ações ao fluxo:
   - **Responder**: Envia uma mensagem de resposta
   - **Aguardar**: Adiciona um delay antes da próxima ação
4. Configure as opções:
   - **Fluxo Ativo**: Se o fluxo está ativo ou não
   - **Permitir Múltiplos Fluxos**: Se permite que outros fluxos sejam executados após este
5. Clique em **"Salvar Fluxo"**

### 3. Gerenciar Fluxos

- **Editar**: Clique no ícone de lápis para editar um fluxo
- **Ativar/Desativar**: Clique no ícone de play/pause
- **Excluir**: Clique no ícone de lixeira

## 💡 Exemplos de Fluxos

### Fluxo de Saudação
- **Gatilho**: "oi" (Contém Palavra)
- **Ações**:
  1. Responder: "Olá! Bem-vindo ao nosso atendimento! 👋"
  2. Aguardar: 1000ms
  3. Responder: "Como posso ajudar você hoje?"

### Fluxo de Menu
- **Gatilho**: "menu" (Mensagem Exata)
- **Ações**:
  1. Responder: "📋 Menu de Opções:\n\n1️⃣ Informações\n2️⃣ Suporte\n3️⃣ Vendas\n\nDigite o número da opção desejada."

### Fluxo de Horário
- **Gatilho**: "horario" (Contém Palavra)
- **Ações**:
  1. Responder: "🕐 Nosso horário de atendimento:\n\nSegunda a Sexta: 9h às 18h\nSábado: 9h às 13h\nDomingo: Fechado"

## 🔧 Configurações Avançadas

### Porta do Servidor
Por padrão, o servidor roda na porta 3000. Para alterar, defina a variável de ambiente `PORT`:

```bash
PORT=8080 npm start
```

### Persistência de Dados
- Os fluxos são salvos automaticamente no arquivo `flows.json`
- A sessão do WhatsApp é salva na pasta `.wwebjs_auth`

### Reconexão
Se o WhatsApp desconectar, você pode:
- Clicar em **"Reconectar"** para gerar um novo QR Code
- Ou aguardar a reconexão automática (se a sessão ainda for válida)

## 📁 Estrutura do Projeto

```
whatsapp-atendimento/
├── server.js              # Servidor backend
├── package.json           # Dependências do projeto
├── flows.json            # Fluxos salvos (gerado automaticamente)
├── public/               # Interface web
│   ├── index.html        # Página principal
│   └── app.js            # JavaScript do frontend
└── .wwebjs_auth/         # Sessão do WhatsApp (gerado automaticamente)
```

## 🔒 Segurança

- **Não compartilhe** a pasta `.wwebjs_auth` - ela contém sua sessão do WhatsApp
- **Não exponha** o servidor diretamente na internet sem proteção adequada
- **Use HTTPS** em produção
- **Configure firewall** para proteger a porta do servidor

## 🐛 Solução de Problemas

### QR Code não aparece
- Verifique se o servidor está rodando
- Limpe o cache do navegador
- Tente reconectar

### WhatsApp desconecta frequentemente
- Verifique sua conexão com a internet
- Certifique-se de que o servidor está sempre rodando
- Não desconecte o WhatsApp do celular manualmente

### Fluxos não estão funcionando
- Verifique se o fluxo está ativo
- Confirme se o gatilho está correto
- Teste com mensagens exatas primeiro
- Verifique os logs do servidor no terminal

## 📝 API Endpoints

### Status
- `GET /api/status` - Retorna o status da conexão

### QR Code
- `GET /api/qr` - Retorna o QR Code atual

### Conexão
- `POST /api/disconnect` - Desconecta o WhatsApp
- `POST /api/reconnect` - Reconecta o WhatsApp

### Fluxos
- `GET /api/flows` - Lista todos os fluxos
- `POST /api/flows` - Cria um novo fluxo
- `PUT /api/flows/:id` - Atualiza um fluxo
- `DELETE /api/flows/:id` - Deleta um fluxo

### Mensagens
- `POST /api/send` - Envia uma mensagem manual

## 🤝 Contribuindo

Sinta-se à vontade para contribuir com melhorias, correções de bugs ou novas funcionalidades!

## 📄 Licença

MIT License - Sinta-se livre para usar este projeto como desejar.

## ⚠️ Avisos Importantes

- Este projeto usa a biblioteca **whatsapp-web.js** que não é oficial do WhatsApp
- Use por sua conta e risco
- Respeite os Termos de Serviço do WhatsApp
- Não use para spam ou mensagens não solicitadas
- O WhatsApp pode banir contas que violem seus termos

## 📞 Suporte

Para problemas ou dúvidas, verifique:
- Os logs do servidor no terminal
- A documentação do whatsapp-web.js: https://wwebjs.dev/
- Issues no GitHub do projeto

---

Desenvolvido com ❤️ para facilitar o atendimento via WhatsApp
# dolar
