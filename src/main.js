// src/main.js
import { db } from './db.js';
import { getUserBalance, filterTransactions, getBudgetConsumptionRatio, getUsersExceedingBudgets } from './calculations.js';
import { authGuard } from './auth.js';
import { renderTransactionTable, updateCategorySelects, updateBudgetProgressBar } from './ui.js';

// Inicializar datos por defecto si localStorage está totalmente vacío
function initDefaultStorage() {
  const store = db._getStore();
  if (!store.users) {
    db._saveStore({
      users: [
        { id: "usr_1", name: "Laura Gómez (Admin)", email: "laura@empresa.com", role: "admin" },
        { id: "usr_2", name: "Carlos Pérez (Usuario)", email: "carlos@empresa.com", role: "user" }
      ],
      session: { activeUserId: "usr_1" },
      categories: [
        { id: "cat_1", name: "Nómina", type: "income" },
        { id: "cat_2", name: "Alimentación", type: "expense" }
      ],
      transactions: [
        { id: "tx_1", userId: "usr_1", categoryId: "cat_1", amount: 2500.00, type: "income", date: "2026-08-01", description: "Pago de nómina" },
        { id: "tx_2", userId: "usr_1", categoryId: "cat_2", amount: 450.50, type: "expense", date: "2026-08-03", description: "Mercado del mes" }
      ],
      budgets: [
        { id: "bdg_1", userId: "usr_1", categoryId: "cat_2", month: "2026-08", limit: 500.00 }
      ]
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initDefaultStorage();

  const roleSelector = document.getElementById('role-selector');
  const store = db._getStore();

  // Establecer selector de usuario al valor actual de la sesión
  if (roleSelector && store.session?.activeUserId) {
    roleSelector.value = store.session.activeUserId;
  }

  // Refrescar toda la aplicación
  function refreshApp() {
    authGuard.protectAdminView();

    const currentStore = db._getStore();
    const activeUserId = currentStore.session?.activeUserId;
    const transactions = currentStore.transactions || [];
    const categories = currentStore.categories || [];
    const budgets = currentStore.budgets || [];
    const users = currentStore.users || [];

    // 1. Cargar selector de categorías en Modales
    updateCategorySelects(categories);

    // 2. Aplicar Filtros Dinámicos sobre la tabla
    const startDate = document.getElementById('filter-start-date')?.value;
    const endDate = document.getElementById('filter-end-date')?.value;
    const type = document.getElementById('filter-type')?.value;

    const userTxs = transactions.filter(t => t.userId === activeUserId);
    const filteredTxs = filterTransactions(userTxs, { fechaInicio: startDate, fechaFin: endDate, tipo: type });

    // 3. Renderizar tabla con Callback de Eliminación
    const tableBody = document.getElementById('tx-table-body');
    renderTransactionTable(tableBody, filteredTxs, (txIdToDelete) => {
      db.delete('transactions', txIdToDelete);
      refreshApp();
    });

    // 4. Actualizar Balance y Presupuesto
    const balanceDisplay = document.getElementById('balance-display');
    if (balanceDisplay && activeUserId) {
      const totalBalance = getUserBalance(transactions, activeUserId);
      balanceDisplay.textContent = `$${totalBalance.toFixed(2)}`;
    }

    const currentMonth = new Date().toISOString().slice(0, 7);
    const userBudget = budgets.find(b => b.userId === activeUserId && b.month === currentMonth);

    if (userBudget) {
      const ratio = getBudgetConsumptionRatio(transactions, userBudget, activeUserId);
      updateBudgetProgressBar(ratio, userBudget.limit);
    } else {
      updateBudgetProgressBar(0, 0);
    }

    // 5. Vista de Administrador (Alertas de Sobrepresupuesto)
    const adminList = document.getElementById('admin-exceeded-list');
    if (adminList) {
      const exceededUsers = getUsersExceedingBudgets(users, transactions, budgets, currentMonth);
      adminList.innerHTML = exceededUsers.length === 0
        ? '<li class="text-success small">Ningún usuario ha superado su presupuesto este mes.</li>'
        : exceededUsers.map(u => `<li class="fw-bold">${u.name} (${u.email})</li>`).join('');
    }
  }

  // EVENTO: Cambio de Perfil / Rol
  roleSelector?.addEventListener('change', (e) => {
    const newUserId = e.target.value;
    const currentStore = db._getStore();
    currentStore.session = { activeUserId: newUserId };
    db._saveStore(currentStore);
    refreshApp();
  });

  // EVENTO: Filtros Dinámicos
  document.getElementById('filter-start-date')?.addEventListener('change', refreshApp);
  document.getElementById('filter-end-date')?.addEventListener('change', refreshApp);
  document.getElementById('filter-type')?.addEventListener('change', refreshApp);
  document.getElementById('btn-clear-filters')?.addEventListener('click', () => {
    document.getElementById('filter-start-date').value = '';
    document.getElementById('filter-end-date').value = '';
    document.getElementById('filter-type').value = '';
    refreshApp();
  });

  // FORMULARIO: Crear Transacción
  document.getElementById('form-tx')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const activeUserId = db._getStore().session?.activeUserId;

    db.create('transactions', {
      userId: activeUserId,
      type: document.getElementById('tx-type').value,
      amount: parseFloat(document.getElementById('tx-amount').value),
      description: document.getElementById('tx-desc').value,
      categoryId: document.getElementById('tx-category').value,
      date: document.getElementById('tx-date').value
    });

    e.target.reset();
    bootstrap.Modal.getInstance(document.getElementById('modalTx')).hide();
    refreshApp();
  });

  // FORMULARIO: Crear Categoría
  document.getElementById('form-category')?.addEventListener('submit', (e) => {
    e.preventDefault();
    db.create('categories', {
      name: document.getElementById('cat-name').value,
      type: document.getElementById('cat-type').value
    });

    e.target.reset();
    bootstrap.Modal.getInstance(document.getElementById('modalCategory')).hide();
    refreshApp();
  });

  // FORMULARIO: Definir Presupuesto
  document.getElementById('form-budget')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const activeUserId = db._getStore().session?.activeUserId;

    db.create('budgets', {
      userId: activeUserId,
      categoryId: document.getElementById('budget-category').value,
      month: document.getElementById('budget-month').value,
      limit: parseFloat(document.getElementById('budget-limit').value)
    });

    e.target.reset();
    bootstrap.Modal.getInstance(document.getElementById('modalBudget')).hide();
    refreshApp();
  });

  // Carga inicial
  refreshApp();
});