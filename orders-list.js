/* Список заказов и фильтр по товару. */
const OrderList = {
  init() {
    this.listArea = document.getElementById("orders-list-area");
    this.totalCount = document.getElementById("orders-total-count");
    this.filterBox = document.getElementById("filter-options");
    this.filterLabel = document.getElementById("selected-filter-label");

    document.getElementById("btn-filter-trigger").addEventListener("click", () => {
      this.renderFilter();
      Ui.openModal("modal-filter");
    });

    this.actionsTitle = document.getElementById("order-actions-title");
    this.activeOrderId = null;

    document.getElementById("btn-order-edit").addEventListener("click", () => {
      const order = App.orders.find((item) => item.id === this.activeOrderId);
      Ui.closeAllModals();
      if (order) OrderForm.open(order);
    });

    document.getElementById("btn-order-delete").addEventListener("click", () => {
      Ui.closeAllModals();
      Ui.openModal("modal-order-confirm");
    });

    document.getElementById("btn-order-confirm-cancel").addEventListener("click", () => {
      Ui.closeAllModals();
    });

    document.getElementById("btn-order-confirm-delete").addEventListener("click", () => {
      this.deleteOrder(this.activeOrderId);
    });
  },

  openActions(orderId) {
    const order = App.orders.find((item) => item.id === orderId);
    if (!order) return;
    this.activeOrderId = orderId;
    this.actionsTitle.textContent = "Заказ №" + order.number;
    Ui.openModal("modal-order-actions");
  },

  deleteOrder(orderId) {
    const idx = App.orders.findIndex((item) => item.id === orderId);
    if (idx === -1) return;
    const order = App.orders[idx];
    (order.items || []).forEach((item) => {
      const product = App.products.find((entry) => entry.id === item.productId);
      if (product) product.quantity += item.quantity;
    });
    App.orders.splice(idx, 1);
    Storage.saveOrders();
    Storage.saveProducts();
    ProductsList.render();
    this.render();
    this.activeOrderId = null;
    Ui.closeAllModals();
    Ui.showToast("Заказ №" + order.number + " удален");
  },

  render() {
    const bounds = Period.bounds();
    const list = App.orders
      .filter((order) => {
        if (App.currentOrderProductFilter === "all") return true;
        return (order.items || []).some((item) => item.productId === App.currentOrderProductFilter);
      })
      .filter((order) => !bounds || (order.createdAt >= bounds[0] && order.createdAt <= bounds[1]))
      .sort((a, b) => b.number - a.number);

    this.totalCount.textContent = String(list.length);
    if (!list.length) {
      const filtered = App.orders.length > 0;
      this.listArea.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">📦</div>
          <p class="empty-title">${filtered ? "Заказов не найдено" : "Заказов пока нет"}</p>
          <p class="empty-subtitle">${
            filtered
              ? "По выбранному периоду или товару заказов нет"
              : "Нажмите на кнопку «+» в правом нижнем углу, чтобы добавить первый заказ"
          }</p>
        </div>`;
      return;
    }

    this.listArea.innerHTML = list.map((order) => {
      const date = new Date(order.createdAt);
      const dateText = `${date.getDate()} ${Format.monthNamesGenitive[date.getMonth()]} ${date.getFullYear()}`;
      return `
        <article class="order-card" data-order-id="${order.id}">
          <span class="order-num">${order.number}</span>
          <span class="order-date">${dateText}</span>
          <span class="order-sum">${Format.money(order.total)}</span>
        </article>`;
    }).join("");

    this.listArea.querySelectorAll(".order-card").forEach((card) => {
      card.addEventListener("click", () => this.openActions(card.dataset.orderId));
    });
  },

  renderFilter() {
    this.filterBox.innerHTML = "";
    const addFilter = (id, label) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "option-btn" + (App.currentOrderProductFilter === id ? " active" : "");
      btn.textContent = label;
      btn.addEventListener("click", () => {
        App.currentOrderProductFilter = id;
        this.filterLabel.textContent = label;
        this.render();
        Ui.closeAllModals();
      });
      this.filterBox.appendChild(btn);
    };

    addFilter("all", "Все товары");
    App.products.forEach((product) => addFilter(product.id, product.name));
  }
};
