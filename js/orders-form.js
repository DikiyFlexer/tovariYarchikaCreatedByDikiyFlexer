/* Экран создания заказа: строки, склад и итог. */
const OrderForm = {
  trashIcon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>',

  init() {
    this.screen = document.getElementById("screen-order-form");
    this.title = document.getElementById("order-form-title");
    this.submitBtn = document.getElementById("btn-create-order");
    this.linesBox = document.getElementById("order-lines");
    this.originalQty = null;
    this.inputDiscount = document.getElementById("input-order-discount");
    this.inputDelivery = document.getElementById("input-order-delivery");
    this.inputCommission = document.getElementById("input-order-commission");

    document.getElementById("fab-add-order").addEventListener("click", () => this.open());
    document.getElementById("btn-order-form-back").addEventListener("click", () => this.close());
    document.getElementById("btn-order-form-check").addEventListener("click", () => this.submit());
    document.getElementById("btn-create-order").addEventListener("click", () => this.submit());
    [this.inputDiscount, this.inputDelivery, this.inputCommission].forEach((input) => {
      input.addEventListener("input", () => this.refreshLive());
    });
  },

  newLine() {
    App.lineSeq += 1;
    return { id: "ln" + App.lineSeq, productId: null, qty: 0 };
  },

  reservedQty(productId, exceptLineId) {
    return App.orderLines.reduce((sum, line) => {
      if (line.id === exceptLineId || line.productId !== productId) return sum;
      return sum + Format.parseQty(line.qty);
    }, 0);
  },

  baseQty(productId) {
    const product = App.products.find((item) => item.id === productId);
    if (!product) return 0;
    const extra = this.originalQty ? this.originalQty.get(productId) || 0 : 0;
    return product.quantity + extra;
  },

  availableQty(productId, exceptLineId) {
    if (!App.products.some((item) => item.id === productId)) return 0;
    return Math.max(0, this.baseQty(productId) - this.reservedQty(productId, exceptLineId));
  },

  adjustments() {
    return {
      discount: Format.parseMoney(this.inputDiscount.value),
      delivery: Format.parseMoney(this.inputDelivery.value),
      commission: Format.parseMoney(this.inputCommission.value)
    };
  },

  collectItems() {
    const grouped = new Map();
    App.orderLines.forEach((line) => {
      const qty = Format.parseQty(line.qty);
      if (!line.productId || !qty) return;
      const product = App.products.find((item) => item.id === line.productId);
      if (!product) return;
      const prev = grouped.get(product.id) || {
        productId: product.id,
        name: product.name,
        quantity: 0,
        salePrice: product.salePrice,
        purchasePrice: product.purchasePrice
      };
      prev.quantity += qty;
      grouped.set(product.id, prev);
    });
    return [...grouped.values()];
  },

  totals(items) {
    const pieces = items.reduce((sum, item) => sum + item.quantity, 0);
    const sum = items.reduce((total, item) => total + item.quantity * item.salePrice, 0);
    const extra = this.adjustments();
    return {
      pieces,
      sum,
      ...extra,
      total: Format.roundMoney(sum - extra.discount - extra.delivery - extra.commission)
    };
  },

  refreshLive() {
    this.linesBox.querySelectorAll(".line-stock").forEach((el) => {
      const left = this.availableQty(el.dataset.productId, null);
      el.textContent = "На складе: " + left + " шт.";
      el.classList.toggle("is-empty", left === 0);
    });
    const totals = this.totals(this.collectItems());
    document.getElementById("order-pieces-count").textContent = String(totals.pieces);
    document.getElementById("order-items-sum").textContent = Format.money(totals.sum);
    document.getElementById("order-total-sum").textContent = Format.money(totals.total);
  },

  renderLines() {
    if (!App.orderLines.some((line) => !line.productId)) App.orderLines.push(this.newLine());
    this.linesBox.innerHTML = App.orderLines.map((line) => {
      const product = App.products.find((item) => item.id === line.productId);
      const left = product ? this.availableQty(product.id, null) : 0;
      const stockClass = product && left === 0 ? " is-empty" : "";
      const stock = product
        ? `<div class="line-stock${stockClass}" data-product-id="${product.id}">На складе: ${left} шт.</div>`
        : "";
      return `
        <div class="order-line-block" data-line="${line.id}">
          <div class="order-line">
            <button class="line-trash" type="button" data-action="delete" aria-label="Удалить товар">${this.trashIcon}</button>
            <button class="line-model${product ? "" : " is-placeholder"}" type="button" data-action="pick">${product ? Format.escapeHtml(product.name) : "Модель"}</button>
            <input class="line-qty" type="number" min="0" step="1" inputmode="numeric" placeholder="0" value="${line.qty ? line.qty : ""}" aria-label="Количество" />
          </div>
          ${stock}
        </div>`;
    }).join("");

    this.linesBox.querySelectorAll(".order-line-block").forEach((block) => {
      const line = App.orderLines.find((item) => item.id === block.dataset.line);
      block.querySelector("[data-action=delete]").addEventListener("click", () => {
        App.orderLines = App.orderLines.filter((item) => item.id !== line.id);
        this.renderLines();
      });
      block.querySelector("[data-action=pick]").addEventListener("click", () => this.openPicker(line.id));
      block.querySelector(".line-qty").addEventListener("input", (event) => this.onQtyInput(line, event.target));
    });
    this.refreshLive();
  },

  onQtyInput(line, input) {
    const cleaned = input.value.replace(/[^\d]/g, "");
    if (input.value !== cleaned) input.value = cleaned;
    let qty = Format.parseQty(cleaned);
    if (line.productId) {
      const max = this.availableQty(line.productId, line.id);
      if (qty > max) {
        qty = max;
        input.value = qty ? String(qty) : "";
        Ui.showToast(max ? "На складе осталось " + max + " шт." : "Этого товара нет на складе");
      }
    }
    line.qty = qty;
    this.refreshLive();
  },

  openPicker(lineId) {
    const box = document.getElementById("pick-product-options");
    const line = App.orderLines.find((item) => item.id === lineId);
    box.innerHTML = "";

    if (!App.products.length) {
      box.innerHTML = '<p class="picker-empty">Сначала добавьте товары в разделе «Товары»</p>';
      Ui.openModal("modal-pick-product");
      return;
    }

    [...App.products]
      .sort((a, b) => a.name.localeCompare(b.name, "ru"))
      .forEach((product) => {
        const left = this.availableQty(product.id, lineId);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "option-btn" + (line && line.productId === product.id ? " active" : "");
        btn.innerHTML = `<span class="pick-name">${Format.escapeHtml(product.name)}</span><span class="pick-meta">${Format.money(product.salePrice)} · на складе ${left} шт.</span>`;
        btn.addEventListener("click", () => this.selectProduct(lineId, product.id));
        box.appendChild(btn);
      });
    Ui.openModal("modal-pick-product");
  },

  selectProduct(lineId, productId) {
    const line = App.orderLines.find((item) => item.id === lineId);
    const product = App.products.find((item) => item.id === productId);
    if (!line || !product) return;
    line.productId = productId;
    const max = this.availableQty(productId, lineId);
    if (!max) {
      line.qty = 0;
      Ui.showToast("Этого товара нет на складе");
    } else {
      line.qty = Math.min(line.qty || 1, max);
    }
    Ui.closeAllModals();
    this.renderLines();
  },

  open(order) {
    const editing = order || null;
    App.editingOrderId = editing ? editing.id : null;
    this.originalQty = new Map();
    if (editing) {
      (editing.items || []).forEach((item) => {
        this.originalQty.set(item.productId, (this.originalQty.get(item.productId) || 0) + item.quantity);
      });
      App.orderLines = (editing.items || []).map((item) => {
        const line = this.newLine();
        line.productId = item.productId;
        line.qty = item.quantity;
        return line;
      });
      this.inputDiscount.value = editing.discount || "";
      this.inputDelivery.value = editing.delivery || "";
      this.inputCommission.value = editing.commission || "";
    } else {
      App.orderLines = [this.newLine()];
      this.inputDiscount.value = "";
      this.inputDelivery.value = "";
      this.inputCommission.value = "";
    }
    this.title.textContent = editing ? "Редактирование заказа" : "Создание заказа";
    this.submitBtn.textContent = editing ? "Сохранить заказ" : "Создать заказ";
    this.renderLines();
    this.screen.classList.remove("hidden");
  },

  close() {
    this.screen.classList.add("hidden");
    App.editingOrderId = null;
    this.originalQty = null;
    Ui.closeAllModals();
  },

  submit() {
    const items = this.collectItems();
    if (!items.length) {
      Ui.showToast(App.orderLines.some((line) => line.productId) ? "Укажите количество товара" : "Выберите товар");
      return;
    }

    for (const item of items) {
      if (this.baseQty(item.productId) < item.quantity) {
        Ui.showToast("Недостаточно товара «" + item.name + "»");
        return;
      }
    }

    if (App.editingOrderId && this.originalQty) {
      this.originalQty.forEach((qty, productId) => {
        const product = App.products.find((entry) => entry.id === productId);
        if (product) product.quantity += qty;
      });
    }

    items.forEach((item) => {
      const product = App.products.find((entry) => entry.id === item.productId);
      product.quantity -= item.quantity;
    });

    const totals = this.totals(items);
    let message = "";

    if (App.editingOrderId) {
      const order = App.orders.find((entry) => entry.id === App.editingOrderId);
      if (order) {
        order.items = items;
        order.discount = totals.discount;
        order.delivery = totals.delivery;
        order.commission = totals.commission;
        order.total = totals.total;
        message = "Заказ №" + order.number + " обновлен";
      }
    } else {
      const number = App.orders.reduce((max, order) => Math.max(max, order.number || 0), 0) + 1;
      App.orders.push({
        id: "ord_" + Date.now(),
        number,
        createdAt: Date.now(),
        items,
        discount: totals.discount,
        delivery: totals.delivery,
        commission: totals.commission,
        total: totals.total
      });
      message = "Заказ №" + number + " создан";
    }

    Storage.saveOrders();
    Storage.saveProducts();
    ProductsList.render();
    OrderList.render();
    this.close();
    Ui.showToast(message);
  }
};
