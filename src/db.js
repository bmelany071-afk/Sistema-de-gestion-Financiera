// src/db.js
export class LocalStorageAdapter {
  constructor(namespace = 'app_data') {
    this.namespace = namespace;
  }

  _getStore() {
    try {
      const data = localStorage.getItem(this.namespace);
      return data ? JSON.parse(data) : {};
    } catch (error) {
      console.error(`Error de lectura en localStorage [${this.namespace}]:`, error);
      return {};
    }
  }

  _saveStore(store) {
    try {
      localStorage.setItem(this.namespace, JSON.stringify(store));
      return true;
    } catch (error) {
      console.error(`Error de escritura en localStorage [${this.namespace}]:`, error);
      throw new Error('No se pudieron guardar los cambios en el almacenamiento local.');
    }
  }

  create(entityName, item) {
    try {
      const store = this._getStore();
      const collection = store[entityName] || [];
      const newItem = {
        id: item.id || crypto.randomUUID(),
        ...item,
        createdAt: new Date().toISOString()
      };
      store[entityName] = [...collection, newItem];
      this._saveStore(store);
      return newItem;
    } catch (error) {
      console.error(`Error creando registro en ${entityName}:`, error);
      return null;
    }
  }

  read(entityName, queryFn = null) {
    try {
      const store = this._getStore();
      const collection = store[entityName] || [];
      return queryFn ? collection.filter(queryFn) : [...collection];
    } catch (error) {
      console.error(`Error leyendo entidad ${entityName}:`, error);
      return [];
    }
  }

  update(entityName, id, updates) {
    try {
      const store = this._getStore();
      const collection = store[entityName] || [];
      let updatedItem = null;

      store[entityName] = collection.map(item => {
        if (item.id === id) {
          updatedItem = { ...item, ...updates, updatedAt: new Date().toISOString() };
          return updatedItem;
        }
        return item;
      });

      if (!updatedItem) throw new Error(`Registro con ID ${id} no encontrado.`);
      this._saveStore(store);
      return updatedItem;
    } catch (error) {
      console.error(`Error actualizando ${entityName}:`, error);
      return null;
    }
  }

  delete(entityName, id) {
    try {
      const store = this._getStore();
      const collection = store[entityName] || [];
      const filtered = collection.filter(item => item.id !== id);

      if (filtered.length === collection.length) {
        throw new Error(`Registro con ID ${id} no encontrado.`);
      }

      store[entityName] = filtered;
      this._saveStore(store);
      return true;
    } catch (error) {
      console.error(`Error eliminando en ${entityName}:`, error);
      return false;
    }
  }
}

export const db = new LocalStorageAdapter('sistema_financiero');