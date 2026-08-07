// src/calculations.js

// 1) Balance Total de un usuario
export const getUserBalance = (transactions = [], userId) => {
  if (!Array.isArray(transactions) || transactions.length === 0 || !userId) return 0;

  return transactions
    .filter(tx => tx.userId === userId)
    .reduce((acc, tx) => (tx.type === 'income' ? acc + tx.amount : acc - tx.amount), 0);
};

// 2) Porcentaje consumido del presupuesto
export const getBudgetConsumptionRatio = (transactions = [], budget = { limit: 0, categoryId: '', month: '' }, userId) => {
  if (!Array.isArray(transactions) || transactions.length === 0 || !budget.limit || budget.limit <= 0) {
    return 0;
  }

  const totalSpent = transactions
    .filter(tx => 
      tx.userId === userId &&
      tx.categoryId === budget.categoryId &&
      tx.type === 'expense' &&
      tx.date.startsWith(budget.month)
    )
    .reduce((acc, tx) => acc + tx.amount, 0);

  return Number(((totalSpent / budget.limit) * 100).toFixed(2));
};

// 3) Identificar usuarios que sobrepasaron su presupuesto (Vista Admin)
export const getUsersExceedingBudgets = (users = [], transactions = [], budgets = [], month) => {
  if (!users.length || !transactions.length || !budgets.length || !month) return [];

  const monthlyBudgets = budgets.filter(b => b.month === month);

  return users.filter(user => {
    const userBudgets = monthlyBudgets.filter(b => b.userId === user.id);
    
    return userBudgets.some(budget => {
      const spent = transactions
        .filter(tx => 
          tx.userId === user.id && 
          tx.categoryId === budget.categoryId && 
          tx.type === 'expense' &&
          tx.date.startsWith(month)
        )
        .reduce((acc, tx) => acc + tx.amount, 0);

      return spent > budget.limit;
    });
  }).map(user => ({ id: user.id, name: user.name, email: user.email }));
};

// 4) Filtros dinámicos inmutables
export const filterTransactions = (transactions = [], filters = {}) => {
  if (!Array.isArray(transactions)) return [];
  
  const { fechaInicio, fechaFin, categoriaId, tipo } = filters;

  return transactions.filter(tx => {
    if (fechaInicio && new Date(tx.date) < new Date(fechaInicio)) return false;
    if (fechaFin && new Date(tx.date) > new Date(fechaFin)) return false;
    if (categoriaId && tx.categoryId !== categoriaId) return false;
    if (tipo && tx.type !== tipo) return false;
    return true;
  });
};