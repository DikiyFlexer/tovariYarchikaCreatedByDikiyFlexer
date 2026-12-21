/* Чтение и запись товаров и заказов в localStorage. */
const Storage = {
  PRODUCTS: "dimart_products_v1",
  ORDERS: "dimart_orders_v1",
  EXPENSES: "dimart_extra_expenses_v1",

  loadList(key) {
    try {
      const raw = localStorage.getItem(key);
      const data = raw ? JSON.parse(raw) : [];
      return Array.isArray(data) ? data : [];
    } catch (e) {
      return [];
    }
  },

  saveList(key, list) {
    try {
      localStorage.setItem(key, JSON.stringify(list));
    } catch (e) {
      console.error("Ошибка сохранения в localStorage", e);
    }
  },

  loadProducts() {
    return this.loadList(this.PRODUCTS);
  },

  loadOrders() {
    return this.loadList(this.ORDERS);
  },

  loadExpenses() {
    return this.loadList(this.EXPENSES);
  },

  saveProducts() {
    this.saveList(this.PRODUCTS, App.products);
  },

  saveOrders() {
    this.saveList(this.ORDERS, App.orders);
  },

  saveExpenses() {
    this.saveList(this.EXPENSES, App.extraExpenses);
  }
};
