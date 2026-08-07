// src/ui.js

function escapeHTML(str) {
  return String(str).replace(/[&<>'"]/g, 
    tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
  );
}

export const renderTransactionTable = (containerElement, transactions = [], onDeleteCb) => {
  if (!containerElement) return;

  containerElement.replaceChildren();

  if (transactions.length === 0) {
    const emptyRow = document.createElement('tr');
    emptyRow.innerHTML = `<td colspan="5" class="text-center text-muted py-3">No hay movimientos registrados.</td>`;
    containerElement.appendChild(emptyRow);
    return;
  }

  const fragment = document.createDocumentFragment();

  transactions.forEach(tx => {
    const tr = document.createElement('tr');
    const isIncome = tx.type === 'income';
    const sign = isIncome ? '+' : '-';
    
    tr.innerHTML = `
      <td>${new Date(tx.date).toLocaleDateString('es-ES')}</td>
      <td>${escapeHTML(tx.description || 'Sin descripción')}</td>
      <td><span class="badge ${isIncome ? 'badge-income' : 'badge-expense'}">${isIncome ? 'Ingreso' : 'Gasto'}</span></td>
      <td class="${isIncome ? 'amount-income' : 'amount-expense'}">${sign}$${Number(tx.amount).toFixed(2)}</td>
      <td class="text-end">
        <button class="btn btn-outline-danger btn-sm btn-delete-tx" data-id="${tx.id}">
          <i class="fa-solid fa-trash-can"></i>
        </button>
      </td>
    `;

    // Conectar botón de eliminar
    const btnDelete = tr.querySelector('.btn-delete-tx');
    btnDelete.addEventListener('click', () => {
      if (confirm('¿Deseas eliminar este registro?')) {
        onDeleteCb(tx.id);
      }
    });

    fragment.appendChild(tr);
  });

  containerElement.appendChild(fragment);
};

export const updateCategorySelects = (categories = []) => {
  const txCategorySelect = document.getElementById('tx-category');
  const budgetCategorySelect = document.getElementById('budget-category');
  
  if (txCategorySelect) {
    txCategorySelect.innerHTML = categories
      .map(c => `<option value="${c.id}">${escapeHTML(c.name)} (${c.type})</option>`)
      .join('');
  }

  if (budgetCategorySelect) {
    budgetCategorySelect.innerHTML = categories
      .filter(c => c.type === 'expense')
      .map(c => `<option value="${c.id}">${escapeHTML(c.name)}</option>`)
      .join('');
  }
};

export const updateBudgetProgressBar = (ratio, limit) => {
  const progressBar = document.getElementById('budget-progress-bar');
  const ratioText = document.getElementById('budget-ratio-text');
  const infoText = document.getElementById('budget-info-text');

  if (progressBar && ratioText && infoText) {
    progressBar.style.width = `${Math.min(ratio, 100)}%`;
    ratioText.textContent = `${ratio}%`;
    infoText.textContent = `Límite mensual: $${limit.toFixed(2)}`;

    if (ratio > 100) {
      progressBar.className = 'progress-bar bg-danger';
    } else if (ratio > 75) {
      progressBar.className = 'progress-bar bg-warning';
    } else {
      progressBar.className = 'progress-bar bg-success';
    }
  }
};
