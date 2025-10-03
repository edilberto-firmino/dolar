# 🚀 Guia Rápido - WhatsApp Atendimento

## Instalação e Início (3 passos)

### 1️⃣ Instalar dependências
```bash
npm install
```

### 2️⃣ Iniciar o servidor
```bash
npm start
```

### 3️⃣ Acessar a interface
Abra o navegador em: **http://localhost:3000**

---

## 📱 Conectar WhatsApp (Primeira vez)

1. Aguarde o **QR Code** aparecer na tela
2. Abra o **WhatsApp** no celular
3. Vá em: **Menu (⋮) → Aparelhos Conectados → Conectar Aparelho**
4. **Escaneie o QR Code**
5. ✅ Pronto! Você verá "Conectado!"

---

## 🎯 Criar seu Primeiro Fluxo

### Exemplo: Resposta Automática para "Oi"

1. Clique em **"Novo Fluxo"**
2. Preencha:
   - **Nome**: Saudação
   - **Tipo de Gatilho**: Contém Palavra
   - **Gatilho**: oi
3. Clique em **"Adicionar Ação"**
4. Digite a resposta: `Olá! Como posso ajudar? 😊`
5. Clique em **"Salvar Fluxo"**

**Teste**: Envie "oi" para o WhatsApp conectado e veja a resposta automática!

---

## 💡 Tipos de Gatilho

| Tipo | Quando Ativa | Exemplo |
|------|--------------|---------|
| **Mensagem Exata** | Mensagem idêntica | "menu" ativa só com "menu" |
| **Contém Palavra** | Palavra está na mensagem | "oi" ativa com "oi", "oi tudo bem", etc |
| **Começa Com** | Mensagem começa com | "pedido" ativa "pedido 123", "pedido novo" |

---

## 🔧 Tipos de Ação

### 1. Responder
Envia uma mensagem de volta para o cliente.

**Exemplo:**
```
Olá! Bem-vindo ao nosso atendimento! 👋
```

### 2. Aguardar
Adiciona um delay antes da próxima ação (em milissegundos).

**Exemplo:** 1000 = 1 segundo, 2000 = 2 segundos

---

## 📋 Exemplos Prontos para Usar

### 🌟 Menu Principal
```
Gatilho: "menu" (Mensagem Exata)
Ação 1: Responder
📋 MENU PRINCIPAL

1️⃣ Informações
2️⃣ Suporte Técnico
3️⃣ Vendas
4️⃣ Falar com Atendente

Digite o número da opção desejada.
```

### 🕐 Horário de Atendimento
```
Gatilho: "horario" (Contém Palavra)
Ação 1: Responder
🕐 Horário de Atendimento:

Segunda a Sexta: 9h às 18h
Sábado: 9h às 13h
Domingo: Fechado

Estamos à disposição! 😊
```

### 📍 Localização
```
Gatilho: "endereco" (Contém Palavra)
Ação 1: Responder
📍 Nosso Endereço:

Rua Exemplo, 123
Centro - Cidade/UF
CEP: 12345-678

Como chegar: [link do Google Maps]
```

### 💰 Preços
```
Gatilho: "preco" (Contém Palavra)
Ação 1: Responder
💰 Tabela de Preços:

Produto A: R$ 50,00
Produto B: R$ 75,00
Produto C: R$ 100,00

Deseja mais informações sobre algum produto?
```

### 👋 Saudação com Delay
```
Gatilho: "ola" (Contém Palavra)
Ação 1: Responder → "Olá! Seja bem-vindo! 👋"
Ação 2: Aguardar → 1500
Ação 3: Responder → "Como posso ajudar você hoje?"
```

---

## ⚡ Dicas Rápidas

### ✅ Boas Práticas
- Use gatilhos simples e diretos
- Teste cada fluxo antes de ativar
- Mantenha respostas curtas e objetivas
- Use emojis para deixar mais amigável
- Crie um fluxo de "menu" como ponto central

### ❌ Evite
- Gatilhos muito genéricos (ex: "a", "o")
- Respostas muito longas
- Muitos fluxos ativos simultaneamente
- Delays muito longos (mais de 3 segundos)

### 🎯 Ordem de Execução
- Fluxos são executados na ordem em que foram criados
- Se "Permitir Múltiplos Fluxos" estiver **desmarcado**, apenas o primeiro fluxo que corresponder será executado
- Se estiver **marcado**, todos os fluxos correspondentes serão executados

---

## 🔄 Comandos Úteis

### Desenvolvimento (com auto-reload)
```bash
npm run dev
```

### Mudar a porta
```bash
PORT=8080 npm start
```

### Ver logs em tempo real
Os logs aparecem no terminal onde você executou `npm start`

---

## 🆘 Problemas Comuns

### ❓ QR Code não aparece
**Solução:** Aguarde alguns segundos, o sistema está inicializando

### ❓ WhatsApp desconectou
**Solução:** Clique em "Reconectar" e escaneie o QR Code novamente

### ❓ Fluxo não está funcionando
**Verificar:**
- ✅ Fluxo está ativo?
- ✅ Gatilho está escrito corretamente?
- ✅ Tipo de gatilho está correto?
- ✅ WhatsApp está conectado?

### ❓ Erro ao instalar
**Solução:** Certifique-se de ter Node.js 14+ instalado
```bash
node --version
```

---

## 📊 Monitoramento

### Mensagens Recentes
No painel lateral esquerdo, você vê as últimas 10 mensagens recebidas em tempo real.

### Status da Conexão
No canto superior direito, você vê o status:
- 🟢 **Verde pulsante**: Conectado
- 🟡 **Amarelo pulsante**: Aguardando QR Code
- 🔵 **Azul pulsante**: Reconectando
- ⚪ **Cinza**: Desconectado

---

## 🎓 Próximos Passos

1. ✅ Conecte seu WhatsApp
2. ✅ Crie um fluxo de saudação
3. ✅ Crie um fluxo de menu
4. ✅ Teste enviando mensagens
5. ✅ Ajuste e melhore seus fluxos

---

## 💪 Pronto para Começar!

Agora você tem tudo que precisa para criar um sistema de atendimento automatizado profissional no WhatsApp!

**Dúvidas?** Consulte o README.md completo para informações detalhadas.

---

**Boa sorte com seu atendimento automatizado! 🚀**
