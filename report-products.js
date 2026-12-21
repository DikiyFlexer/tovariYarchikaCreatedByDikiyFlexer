/* Отчет «Товары»: продажи за период, остатки и скрытие закончившихся. */
const ReportProducts = {
  init() {
    this.screen = document.getElementById("screen-report-products");
    this.soldCount = document.getElementById("report-sold-count");
    this.soldSum = document.getElementById("report-sold-sum");
    this.toggle = document.getElementById("toggle-hide-outstock");
    this.listArea = document.getElementById("report-products-list");
    this.filterLabel = document.getElementById("report-filter-label");
    this.filterBox = document.getElementById("report-filter-options");

    document.getElementById("btn-report-products-back").addEventListener("click", () => this.close());
    document.getElementById("btn-report-filter-trigger").addEventListener("click", () => {
      this.renderFilter();
      Ui.openModal("modal-report-filter");
    });
    this.toggle.addEventListener("change", () => {
      App.reportHideOutOfStock = this.toggle.checked;
      this.render();
    });
  },

  open() {
    this.toggle.checked = App.reportHideOutOfStock;
    this.syncFilterLabel();
    Period.syncLabel("report");
    this.render();
    this.screen.classList.remove("hidden");
  },

  selectedProduct() {
    if (App.reportProductFilter === "all") return null;
    const product = App.products.find((item) => item.id === App.reportProductFilter);
    if (!product) {
      App.reportProductFilter = "all";
      return null;
    }
    return product;
  },

  syncFilterLabel() {
    const product = this.selectedProduct();
    this.filterLabel.textContent = product ? product.name : "Все товары";
  },

  renderFilter() {
    this.filterBox.innerHTML = "";
    const addFilter = (id, label) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "option-btn" + (App.reportProductFilter === id ? " active" : "");
      btn.textContent = label;
      btn.addEventListener("click", () => {
        App.reportProductFilter = id;
        this.filterLabel.textContent = label;
        this.render();
        Ui.closeAllModals();
      });
      this.filterBox.appendChild(btn);
    };

    addFilter("all", "Все товары");
    [...App.products]
      .sort((a, b) => a.name.localeCompare(b.name, "ru"))
      .forEach((product) => addFilter(product.id, product.name));
  },

  close() {
    this.screen.classList.add("hidden");
  },

  stats() {
    const bounds = Period.reportBounds();
    const filterProduct = this.selectedProduct();
    const sold = new Map();
    let pieces = 0;
    let sum = 0;

    App.orders.forEach((order) => {
      if (bounds && (order.createdAt < bounds[0] || order.createdAt > bounds[1])) return;
      (order.items || []).forEach((item) => {
        if (filterProduct && item.productId !== filterProduct.id) return;
        sold.set(item.productId, (sold.get(item.productId) || 0) + item.quantity);
        pieces += item.quantity;
        sum += item.quantity * item.salePrice;
      });
    });

    return { sold, pieces, sum: Format.roundMoney(sum) };
  },

  render() {
    const stats = this.stats();
    this.soldCount.textContent = String(stats.pieces);
    this.soldSum.textContent = Format.money(stats.sum);

    const filterProduct = this.selectedProduct();
    let products = filterProduct ? [filterProduct] : [...App.products].sort((a, b) => a.name.localeCompare(b.name, "ru"));
    if (App.reportHideOutOfStock) products = products.filter((product) => product.quantity > 0);

    if (!products.length) {
      this.listArea.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">📊</div>
          <p class="empty-title">Товаров нет</p>
          <p class="empty-subtitle">${
            App.reportHideOutOfStock && App.products.length
              ? (filterProduct
                  ? "Товар закончился — выключите скрытие, чтобы увидеть его"
                  : "Все товары закончились — выключите скрытие, чтобы увидеть их")
              : "Добавьте товары в разделе «Товары»"
          }</p>
        </div>`;
      return;
    }

    this.listArea.innerHTML = products.map((product) => {
      const soldQty = stats.sold.get(product.id) || 0;
      const stockClass = product.quantity === 0 ? "report-stock out-of-stock" : "report-stock";
      return `
        <article class="report-product-card">
          <div class="report-product-main">
            <div class="product-card-title">${Format.escapeHtml(product.name)}</div>
            <div class="report-product-price">${Format.money(product.salePrice)}</div>
          </div>
          <div class="report-product-meta">
            <span class="${stockClass}">Остаток: ${product.quantity} шт.</span>
            <span class="report-sold">Продано: ${soldQty} шт.</span>
          </div>
        </article>`;
    }).join("");
  }
};
