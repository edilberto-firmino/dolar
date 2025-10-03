// Conexão Socket.IO
const socket = io();

// Estado da aplicação
let flows = [];
let editingFlowId = null;

// Elementos DOM
const qrContainer = document.getElementById('qr-container');
const qrCode = document.getElementById('qr-code');
const loadingContainer = document.getElementById('loading-container');
const connectedContainer = document.getElementById('connected-container');
const statusIndicator = document.getElementById('status-indicator');
const flowsList = document.getElementById('flows-list');
const messagesList = document.getElementById('messages-list');
const flowModal = document.getElementById('flow-modal');
const flowForm = document.getElementById('flow-form');
const actionsContainer = document.getElementById('actions-container');

// Botões
const btnNewFlow = document.getElementById('btn-new-flow');
const btnReconnect = document.getElementById('btn-reconnect');
const btnDisconnect = document.getElementById('btn-disconnect');
const btnCloseModal = document.getElementById('btn-close-modal');
const btnCancelModal = document.getElementById('btn-cancel-modal');
const btnAddAction = document.getElementById('btn-add-action');

// Event Listeners Socket.IO
socket.on('qr', (qrData) => {
    console.log('QR Code recebido');
    qrCode.src = qrData;
    loadingContainer.classList.add('hidden');
    qrContainer.classList.remove('hidden');
    connectedContainer.classList.add('hidden');
    updateStatus('waiting', 'Aguardando QR Code');
});

socket.on('ready', () => {
    console.log('WhatsApp conectado');
    qrContainer.classList.add('hidden');
    loadingContainer.classList.add('hidden');
    connectedContainer.classList.remove('hidden');
    updateStatus('connected', 'Conectado');
    showNotification('WhatsApp conectado com sucesso!', 'success');
});

socket.on('authenticated', () => {
    console.log('Autenticado');
    updateStatus('connected', 'Autenticado');
});

socket.on('disconnected', (reason) => {
    console.log('Desconectado:', reason);
    qrContainer.classList.add('hidden');
    loadingContainer.classList.remove('hidden');
    connectedContainer.classList.add('hidden');
    updateStatus('disconnected', 'Desconectado');
    showNotification('WhatsApp desconectado', 'error');
});

socket.on('message', (data) => {
    console.log('Nova mensagem:', data);
    addMessageToList(data);
});

socket.on('status', (status) => {
    if (status.ready) {
        connectedContainer.classList.remove('hidden');
        loadingContainer.classList.add('hidden');
        qrContainer.classList.add('hidden');
        updateStatus('connected', 'Conectado');
    } else if (status.hasQR) {
        loadingContainer.classList.add('hidden');
    }
});

// Event Listeners Botões
btnNewFlow.addEventListener('click', () => {
    openFlowModal();
});

btnReconnect.addEventListener('click', async () => {
    try {
        const response = await fetch('/api/reconnect', { method: 'POST' });
        const data = await response.json();
        showNotification(data.message, 'info');
        loadingContainer.classList.remove('hidden');
        qrContainer.classList.add('hidden');
        connectedContainer.classList.add('hidden');
        updateStatus('connecting', 'Reconectando...');
    } catch (error) {
        showNotification('Erro ao reconectar', 'error');
    }
});

btnDisconnect.addEventListener('click', async () => {
    if (confirm('Deseja realmente desconectar o WhatsApp?')) {
        try {
            const response = await fetch('/api/disconnect', { method: 'POST' });
            const data = await response.json();
            showNotification(data.message, 'info');
        } catch (error) {
            showNotification('Erro ao desconectar', 'error');
        }
    }
});

btnCloseModal.addEventListener('click', closeFlowModal);
btnCancelModal.addEventListener('click', closeFlowModal);

btnAddAction.addEventListener('click', () => {
    addActionField();
});

flowForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    await saveFlow();
});

// Funções de UI
function updateStatus(status, text) {
    const indicator = statusIndicator.querySelector('.w-3');
    const statusText = statusIndicator.querySelector('span:last-child');
    
    indicator.className = 'w-3 h-3 rounded-full';
    
    switch(status) {
        case 'connected':
            indicator.classList.add('bg-green-400', 'pulse-dot');
            break;
        case 'waiting':
            indicator.classList.add('bg-yellow-400', 'pulse-dot');
            break;
        case 'connecting':
            indicator.classList.add('bg-blue-400', 'pulse-dot');
            break;
        default:
            indicator.classList.add('bg-gray-300');
    }
    
    statusText.textContent = text;
}

function showNotification(message, type = 'info') {
    const colors = {
        success: 'bg-green-500',
        error: 'bg-red-500',
        info: 'bg-blue-500',
        warning: 'bg-yellow-500'
    };
    
    const notification = document.createElement('div');
    notification.className = `fixed top-4 right-4 ${colors[type]} text-white px-6 py-3 rounded-lg shadow-lg z-50 fade-in`;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

function addMessageToList(message) {
    const messageElement = document.createElement('div');
    messageElement.className = 'bg-gray-50 p-3 rounded-lg border border-gray-200 fade-in';
    
    const phone = message.from.replace('@c.us', '');
    const time = new Date(message.timestamp * 1000).toLocaleTimeString('pt-BR', {
        hour: '2-digit',
        minute: '2-digit'
    });
    
    messageElement.innerHTML = `
        <div class="flex justify-between items-start mb-1">
            <span class="font-semibold text-sm text-gray-700">${phone}</span>
            <span class="text-xs text-gray-500">${time}</span>
        </div>
        <p class="text-sm text-gray-600">${escapeHtml(message.body)}</p>
    `;
    
    if (messagesList.querySelector('.text-gray-500')) {
        messagesList.innerHTML = '';
    }
    
    messagesList.insertBefore(messageElement, messagesList.firstChild);
    
    // Manter apenas as últimas 10 mensagens
    while (messagesList.children.length > 10) {
        messagesList.removeChild(messagesList.lastChild);
    }
}

// Funções de Fluxos
async function loadFlows() {
    try {
        const response = await fetch('/api/flows');
        flows = await response.json();
        renderFlows();
    } catch (error) {
        console.error('Erro ao carregar fluxos:', error);
        showNotification('Erro ao carregar fluxos', 'error');
    }
}

function renderFlows() {
    if (flows.length === 0) {
        flowsList.innerHTML = '<p class="text-center text-gray-500 py-8">Nenhum fluxo criado ainda. Clique em "Novo Fluxo" para começar.</p>';
        return;
    }
    
    flowsList.innerHTML = flows.map(flow => `
        <div class="border border-gray-200 rounded-lg p-4 hover:shadow-md transition fade-in">
            <div class="flex justify-between items-start mb-3">
                <div class="flex-1">
                    <div class="flex items-center space-x-2 mb-2">
                        <h3 class="text-lg font-bold">${escapeHtml(flow.name)}</h3>
                        <span class="px-2 py-1 text-xs rounded-full ${flow.active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}">
                            ${flow.active ? 'Ativo' : 'Inativo'}
                        </span>
                    </div>
                    <div class="space-y-1 text-sm text-gray-600">
                        <p><strong>Gatilho:</strong> "${escapeHtml(flow.trigger)}" (${getTriggerTypeLabel(flow.triggerType)})</p>
                        <p><strong>Ações:</strong> ${flow.actions.length} ação(ões)</p>
                    </div>
                </div>
                <div class="flex space-x-2">
                    <button onclick="editFlow('${flow.id}')" class="text-blue-600 hover:text-blue-800 p-2">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button onclick="toggleFlowActive('${flow.id}')" class="text-yellow-600 hover:text-yellow-800 p-2">
                        <i class="fas fa-${flow.active ? 'pause' : 'play'}"></i>
                    </button>
                    <button onclick="deleteFlow('${flow.id}')" class="text-red-600 hover:text-red-800 p-2">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
            <div class="bg-gray-50 rounded p-3 mt-3">
                <p class="text-xs font-semibold text-gray-700 mb-2">Ações do Fluxo:</p>
                <div class="space-y-1">
                    ${flow.actions.map((action, index) => `
                        <div class="text-xs text-gray-600">
                            ${index + 1}. ${getActionLabel(action)}
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>
    `).join('');
}

function getTriggerTypeLabel(type) {
    const labels = {
        exact: 'Exata',
        contains: 'Contém',
        starts: 'Começa com'
    };
    return labels[type] || type;
}

function getActionLabel(action) {
    if (action.type === 'reply') {
        return `Responder: "${escapeHtml(action.content)}"`;
    } else if (action.type === 'delay') {
        return `Aguardar ${action.duration}ms`;
    }
    return action.type;
}

function openFlowModal(flowId = null) {
    editingFlowId = flowId;
    
    if (flowId) {
        const flow = flows.find(f => f.id === flowId);
        if (flow) {
            document.getElementById('modal-title').textContent = 'Editar Fluxo';
            document.getElementById('flow-id').value = flow.id;
            document.getElementById('flow-name').value = flow.name;
            document.getElementById('flow-trigger').value = flow.trigger;
            document.getElementById('flow-trigger-type').value = flow.triggerType;
            document.getElementById('flow-active').checked = flow.active;
            document.getElementById('flow-allow-multiple').checked = flow.allowMultiple;
            
            actionsContainer.innerHTML = '';
            flow.actions.forEach(action => {
                addActionField(action);
            });
        }
    } else {
        document.getElementById('modal-title').textContent = 'Novo Fluxo';
        flowForm.reset();
        actionsContainer.innerHTML = '';
        addActionField();
    }
    
    flowModal.classList.remove('hidden');
}

function closeFlowModal() {
    flowModal.classList.add('hidden');
    editingFlowId = null;
    flowForm.reset();
}

function addActionField(action = null) {
    const actionDiv = document.createElement('div');
    actionDiv.className = 'border border-gray-200 rounded-lg p-3 bg-gray-50';
    
    const actionType = action?.type || 'reply';
    const actionContent = action?.content || '';
    const actionDuration = action?.duration || 1000;
    
    actionDiv.innerHTML = `
        <div class="flex justify-between items-start mb-2">
            <select class="action-type border border-gray-300 rounded px-3 py-1 text-sm">
                <option value="reply" ${actionType === 'reply' ? 'selected' : ''}>Responder</option>
                <option value="delay" ${actionType === 'delay' ? 'selected' : ''}>Aguardar</option>
            </select>
            <button type="button" class="btn-remove-action text-red-600 hover:text-red-800">
                <i class="fas fa-times"></i>
            </button>
        </div>
        <div class="action-content-area">
            ${actionType === 'reply' ? `
                <textarea class="action-content w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" rows="3" placeholder="Digite a mensagem de resposta...">${escapeHtml(actionContent)}</textarea>
            ` : `
                <input type="number" class="action-duration w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="Duração em ms" value="${actionDuration}">
            `}
        </div>
    `;
    
    actionsContainer.appendChild(actionDiv);
    
    // Event listener para mudar tipo de ação
    const typeSelect = actionDiv.querySelector('.action-type');
    typeSelect.addEventListener('change', (e) => {
        const contentArea = actionDiv.querySelector('.action-content-area');
        if (e.target.value === 'reply') {
            contentArea.innerHTML = '<textarea class="action-content w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" rows="3" placeholder="Digite a mensagem de resposta..."></textarea>';
        } else {
            contentArea.innerHTML = '<input type="number" class="action-duration w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="Duração em ms" value="1000">';
        }
    });
    
    // Event listener para remover ação
    const removeBtn = actionDiv.querySelector('.btn-remove-action');
    removeBtn.addEventListener('click', () => {
        actionDiv.remove();
    });
}

async function saveFlow() {
    const flowData = {
        name: document.getElementById('flow-name').value,
        trigger: document.getElementById('flow-trigger').value,
        triggerType: document.getElementById('flow-trigger-type').value,
        active: document.getElementById('flow-active').checked,
        allowMultiple: document.getElementById('flow-allow-multiple').checked,
        actions: []
    };
    
    // Coletar ações
    const actionDivs = actionsContainer.querySelectorAll('.border.border-gray-200');
    actionDivs.forEach(div => {
        const typeElement = div.querySelector('.action-type');
        if (!typeElement) return; // Pular se não encontrar o elemento
        
        const type = typeElement.value;
        const action = { type };
        
        if (type === 'reply') {
            const contentElement = div.querySelector('.action-content');
            if (contentElement) {
                action.content = contentElement.value;
            }
        } else if (type === 'delay') {
            const durationElement = div.querySelector('.action-duration');
            if (durationElement) {
                action.duration = parseInt(durationElement.value) || 1000;
            }
        }
        
        flowData.actions.push(action);
    });
    
    // Validar se há pelo menos uma ação
    if (flowData.actions.length === 0) {
        showNotification('Adicione pelo menos uma ação ao fluxo', 'warning');
        return;
    }
    
    try {
        let response;
        if (editingFlowId) {
            response = await fetch(`/api/flows/${editingFlowId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(flowData)
            });
        } else {
            response = await fetch('/api/flows', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(flowData)
            });
        }
        
        if (response.ok) {
            showNotification('Fluxo salvo com sucesso!', 'success');
            closeFlowModal();
            await loadFlows();
        } else {
            showNotification('Erro ao salvar fluxo', 'error');
        }
    } catch (error) {
        console.error('Erro ao salvar fluxo:', error);
        showNotification('Erro ao salvar fluxo', 'error');
    }
}

async function editFlow(flowId) {
    openFlowModal(flowId);
}

async function toggleFlowActive(flowId) {
    const flow = flows.find(f => f.id === flowId);
    if (!flow) return;
    
    try {
        const response = await fetch(`/api/flows/${flowId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...flow, active: !flow.active })
        });
        
        if (response.ok) {
            showNotification(`Fluxo ${!flow.active ? 'ativado' : 'desativado'}`, 'success');
            await loadFlows();
        }
    } catch (error) {
        showNotification('Erro ao atualizar fluxo', 'error');
    }
}

async function deleteFlow(flowId) {
    if (!confirm('Deseja realmente excluir este fluxo?')) return;
    
    try {
        const response = await fetch(`/api/flows/${flowId}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            showNotification('Fluxo excluído com sucesso', 'success');
            await loadFlows();
        }
    } catch (error) {
        showNotification('Erro ao excluir fluxo', 'error');
    }
}

// Utilitários
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Inicialização
loadFlows();
