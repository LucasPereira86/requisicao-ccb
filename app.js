// ===== App State =====
let currentUser = null;
let requisitionItems = [];
let currentReqNumber = 1;
let currentEditingRow = null;

// ===== DOM Elements =====
const loginScreen = document.getElementById('loginScreen');
const mainSystem = document.getElementById('mainSystem');
const loginForm = document.getElementById('loginForm');
const usernameInput = document.getElementById('username');
const passwordInput = document.getElementById('password');
const currentUserSpan = document.getElementById('currentUser');
const btnLogout = document.getElementById('btnLogout');

const reqNumberSpan = document.getElementById('reqNumber');
const reqDateTimeSpan = document.getElementById('reqDateTime');
const inputReqNumber = document.getElementById('inputReqNumber');
const inputDiaUso = document.getElementById('inputDiaUso');
const inputPreenchido = document.getElementById('inputPreenchido');
const inputSolicitante = document.getElementById('inputSolicitante');
const itemsTableBody = document.getElementById('itemsTableBody');
const usageDateSpan = document.getElementById('usageDate');
const usageDaySpan = document.getElementById('usageDay');
const sigPreenchido = document.getElementById('sigPreenchido');
const sigSolicitante = document.getElementById('sigSolicitante');

const btnLimpar = document.getElementById('btnLimpar');
const btnAddItem = document.getElementById('btnAddItem');
const btnProdutos = document.getElementById('btnProdutos');
const btnSalvar = document.getElementById('btnSalvar');
const btnImprimir = document.getElementById('btnImprimir');

const productsModal = document.getElementById('productsModal');
const btnCloseModal = document.getElementById('btnCloseModal');
const searchProduct = document.getElementById('searchProduct');
const productsList = document.getElementById('productsList');

const selectItemModal = document.getElementById('selectItemModal');
const btnCloseSelectModal = document.getElementById('btnCloseSelectModal');
const searchSelectProduct = document.getElementById('searchSelectProduct');
const selectProductsList = document.getElementById('selectProductsList');

// ===== Users Database =====
const defaultUsers = [
    { username: 'admin', password: 'ccb123', name: 'Administrador' },
    { username: 'lucas', password: '402318523', name: 'Lucas' },
    { username: 'diego', password: '123456', name: 'Diego' }
];

// ===== Initialization =====
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

function initializeApp() {
    loadUsers();
    checkSession();
    setupEventListeners();
    updateDateTime();
    setInterval(updateDateTime, 60000);
    // Set logo from base64
    const logoImg = document.querySelector('.ccb-logo-img');
    if (logoImg && typeof LOGO_BASE64 !== 'undefined') {
        logoImg.src = LOGO_BASE64;
    }
}

function loadUsers() {
    if (!localStorage.getItem('ccb_users')) {
        localStorage.setItem('ccb_users', JSON.stringify(defaultUsers));
    }
}

function checkSession() {
    const session = localStorage.getItem('ccb_session');
    if (session) {
        currentUser = JSON.parse(session);
        showMainSystem();
    }
}

// ===== Event Listeners =====
function setupEventListeners() {
    loginForm.addEventListener('submit', handleLogin);
    btnLogout.addEventListener('click', handleLogout);
    btnLimpar.addEventListener('click', clearRequisition);
    btnAddItem.addEventListener('click', addNewItem);
    btnProdutos.addEventListener('click', () => openModal(productsModal));
    btnCloseModal.addEventListener('click', () => closeModal(productsModal));
    btnCloseSelectModal.addEventListener('click', () => closeModal(selectItemModal));
    btnSalvar.addEventListener('click', saveRequisition);
    btnImprimir.addEventListener('click', printPDF);
    searchProduct.addEventListener('input', () => renderProducts(productsList, searchProduct.value));
    searchSelectProduct.addEventListener('input', () => renderProducts(selectProductsList, searchSelectProduct.value, true));

    inputDiaUso.addEventListener('change', updateUsageDate);
    inputPreenchido.addEventListener('input', () => { sigPreenchido.textContent = inputPreenchido.value || '_____________'; });
    inputSolicitante.addEventListener('input', () => { sigSolicitante.textContent = inputSolicitante.value || '_____________'; });
    inputReqNumber.addEventListener('input', () => {
        reqNumberSpan.textContent = inputReqNumber.value || '000';
        currentReqNumber = parseInt(inputReqNumber.value) || 1;
    });

    productsModal.addEventListener('click', (e) => { if (e.target === productsModal) closeModal(productsModal); });
    selectItemModal.addEventListener('click', (e) => { if (e.target === selectItemModal) closeModal(selectItemModal); });
}

// ===== Authentication =====
function handleLogin(e) {
    e.preventDefault();
    const username = usernameInput.value.trim().toLowerCase();
    const password = passwordInput.value;
    const users = JSON.parse(localStorage.getItem('ccb_users'));
    const user = users.find(u => u.username === username && u.password === password);

    if (user) {
        currentUser = user;
        localStorage.setItem('ccb_session', JSON.stringify(user));
        showMainSystem();
    } else {
        alert('Usuário ou senha incorretos!');
    }
}

function handleLogout() {
    if (confirm('Deseja realmente sair?')) {
        currentUser = null;
        localStorage.removeItem('ccb_session');
        loginScreen.classList.remove('hidden');
        mainSystem.classList.add('hidden');
        loginForm.reset();
    }
}

function showMainSystem() {
    loginScreen.classList.add('hidden');
    mainSystem.classList.remove('hidden');
    currentUserSpan.textContent = currentUser.name;
    loadRequisition();
    renderItems();
}

// ===== Date/Time =====
function updateDateTime() {
    const now = new Date();
    const dateStr = now.toLocaleDateString('pt-BR');
    const timeStr = now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    reqDateTimeSpan.textContent = `${dateStr} ${timeStr}`;
}

function updateUsageDate() {
    const dia = inputDiaUso.value;
    if (dia) {
        const now = new Date();
        let month = now.getMonth();
        let year = now.getFullYear();
        if (parseInt(dia) < now.getDate()) { month++; if (month > 11) { month = 0; year++; } }
        const date = new Date(year, month, dia);
        const days = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
        usageDateSpan.textContent = date.toLocaleDateString('pt-BR');
        usageDaySpan.textContent = days[date.getDay()];
    }
}

// ===== Items Management =====
function addNewItem() {
    const newItem = { ni: requisitionItems.length + 1, codigo: '', descricao: '', complemento: '', qtd: 1, unidade: 'UN' };
    requisitionItems.push(newItem);
    renderItems();
}

function removeItem(index) {
    requisitionItems.splice(index, 1);
    requisitionItems.forEach((item, i) => { item.ni = i + 1; });
    renderItems();
}

function renderItems() {
    itemsTableBody.innerHTML = '';
    requisitionItems.forEach((item, index) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td class="col-ni">${item.ni}</td>
            <td class="col-codigo"><input type="text" class="input-codigo" value="${item.codigo}" data-index="${index}" readonly onclick="openSelectProduct(${index})"></td>
            <td class="col-descricao"><input type="text" value="${item.descricao}" onchange="updateItem(${index}, 'descricao', this.value)"></td>
            <td class="col-complemento"><input type="text" value="${item.complemento}" onchange="updateItem(${index}, 'complemento', this.value)"></td>
            <td class="col-qtd"><input type="number" min="1" value="${item.qtd}" onchange="updateItem(${index}, 'qtd', this.value)"></td>
            <td class="col-unid"><input type="text" value="${item.unidade}" onchange="updateItem(${index}, 'unidade', this.value)"></td>
            <td class="col-actions"><button class="btn-remove-item" onclick="removeItem(${index})">✕</button></td>
        `;
        itemsTableBody.appendChild(tr);
    });
}

function updateItem(index, field, value) {
    requisitionItems[index][field] = field === 'qtd' ? parseInt(value) || 1 : value;
}

function openSelectProduct(index) {
    currentEditingRow = index;
    searchSelectProduct.value = '';
    renderProducts(selectProductsList, '', true);
    openModal(selectItemModal);
}

function selectProduct(product) {
    if (currentEditingRow !== null) {
        requisitionItems[currentEditingRow].codigo = product.codigo;
        requisitionItems[currentEditingRow].descricao = product.descricao;
        requisitionItems[currentEditingRow].unidade = product.unidade;
        renderItems();
        closeModal(selectItemModal);
        currentEditingRow = null;
    }
}

// ===== Products Modal =====
function openModal(modal) { modal.classList.remove('hidden'); }
function closeModal(modal) { modal.classList.add('hidden'); }

function renderProducts(container, filter = '', selectable = false) {
    const searchTerm = filter.toLowerCase();
    const filtered = PRODUTOS.filter(p => p.codigo.toLowerCase().includes(searchTerm) || p.descricao.toLowerCase().includes(searchTerm));
    container.innerHTML = filtered.map(p => `
        <div class="product-item" onclick="${selectable ? `selectProduct({codigo:'${p.codigo}',descricao:'${p.descricao}',unidade:'${p.unidade}'})` : `addProductToRequisition({codigo:'${p.codigo}',descricao:'${p.descricao}',unidade:'${p.unidade}'})`}">
            <span class="product-code">${p.codigo}</span>
            <span class="product-name">${p.descricao}</span>
            <span class="product-unit">${p.unidade}</span>
        </div>
    `).join('');
}

// Add product from catalog directly to requisition
function addProductToRequisition(product) {
    const newItem = {
        ni: requisitionItems.length + 1,
        codigo: product.codigo,
        descricao: product.descricao,
        complemento: '',
        qtd: 1,
        unidade: product.unidade
    };
    requisitionItems.push(newItem);
    renderItems();
    closeModal(productsModal);
}

// ===== Requisition Management =====
function loadRequisition() {
    const saved = localStorage.getItem('ccb_requisition');
    if (saved) {
        const data = JSON.parse(saved);
        currentReqNumber = data.reqNumber || 1;
        requisitionItems = data.items || [];
        inputDiaUso.value = data.diaUso || '';
        inputPreenchido.value = data.preenchido || '';
        inputSolicitante.value = data.solicitante || '';
        if (data.preenchido) sigPreenchido.textContent = data.preenchido;
        if (data.solicitante) sigSolicitante.textContent = data.solicitante;
        if (data.diaUso) updateUsageDate();
    }
    reqNumberSpan.textContent = String(currentReqNumber).padStart(3, '0');
    inputReqNumber.value = String(currentReqNumber).padStart(3, '0');
}

function saveRequisition() {
    const data = {
        reqNumber: currentReqNumber,
        items: requisitionItems,
        diaUso: inputDiaUso.value,
        preenchido: inputPreenchido.value,
        solicitante: inputSolicitante.value
    };
    localStorage.setItem('ccb_requisition', JSON.stringify(data));
    alert('Requisição salva com sucesso!');
}

function clearRequisition() {
    if (confirm('Deseja limpar a requisição atual e criar uma nova?')) {
        currentReqNumber++;
        requisitionItems = [];
        inputDiaUso.value = '';
        inputPreenchido.value = '';
        inputSolicitante.value = '';
        sigPreenchido.textContent = '_____________';
        sigSolicitante.textContent = '_____________';
        usageDateSpan.textContent = '__/__/__';
        usageDaySpan.textContent = '________';
        reqNumberSpan.textContent = String(currentReqNumber).padStart(3, '0');
        inputReqNumber.value = String(currentReqNumber).padStart(3, '0');
        renderItems();
        saveRequisition();
    }
}

// ===== PDF Generation =====
function printPDF() {
    const element = document.getElementById('requisitionForm');
    if (!element) {
        alert('Erro: Formulário não encontrado');
        return;
    }

    const actionCols = document.querySelectorAll('.col-actions, .btn-add-item');
    actionCols.forEach(el => el.style.display = 'none');

    const opt = {
        margin: [10, 10, 10, 10],
        filename: `Requisicao_${String(currentReqNumber).padStart(3, '0')}.pdf`,
        image: { type: 'jpeg', quality: 0.95 },
        html2canvas: {
            scale: 2,
            useCORS: true,
            scrollY: 0
        },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
        pagebreak: { mode: 'avoid-all' }
    };

    html2pdf().set(opt).from(element).save()
        .then(() => {
            actionCols.forEach(el => el.style.display = '');
        })
        .catch(err => {
            console.error('Erro ao gerar PDF:', err);
            alert('Erro ao gerar PDF. Verifique o console.');
            actionCols.forEach(el => el.style.display = '');
        });
}
