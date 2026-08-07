// src/auth.js
import { db } from './db.js';

export const authGuard = {
  getUserRole() {
    try {
      // Leemos los datos completos del namespace del LocalStorage Adapter
      const store = db._getStore();
      const session = store.session;
      const users = store.users || [];
      
      if (!session?.activeUserId) return null;
      
      const currentUser = users.find(u => u.id === session.activeUserId);
      return currentUser ? currentUser.role : null;
    } catch (error) {
      console.error('Error al obtener el rol:', error);
      return null;
    }
  },

  protectAdminView() {
    const role = this.getUserRole();
    const adminPanel = document.getElementById('admin-panel');
    const userView = document.getElementById('user-dashboard');

    if (role !== 'admin') {
      if (adminPanel) adminPanel.style.display = 'none';

      const currentPath = window.location.hash || window.location.pathname;
      if (currentPath.includes('admin')) {
        alert('Acceso denegado: Se requieren permisos de administrador.');
        window.location.href = '#/dashboard';
        if (userView) userView.style.display = 'block';
      }
      return false;
    }

    if (adminPanel) adminPanel.style.display = 'block';
    return true;
  }
};
