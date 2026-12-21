/* Отчет «Прибыль»: продажи, расходы и чистая прибыль за период. */
const ReportProfit = {
  init() {
    this.screen = document.getElementById("screen-report-profit");
    this.filterLabel = document.getElementById("profit-filter-label");
    this.filterBox = document.getElementById("profit-filter-options");
    this.expensesValue = document.getElementById("profit-expenses-value");
    this.toggleIgnore = document.getElementById("toggle-ignore-expenses");

    document.getElementById("btn-report-profit-back").addEventListener("click", () => this.close());
    document.getElementById("btn-profit-filter-trigger").addEventListener("click", () => {
      this.renderFilter();
      Ui.openModal("modal-profit-filter");
    });
    document.getElementById("btn-profit-expenses").addEventListener("click", () => ExtraExpenses.openMenuOrForm());
    this.toggleIgnore.addEventListener("change", () => {
      App.profitIgnoreExpenses = this.toggleIgnore.checked;
      this.render();
    });
  },

  open() {
    this.toggleIgnore.checked = App.profitIgnoreExpenses;
    this.syncFilterLabel();
    Period.syncLabel("profit");
    this.render();
    this.screen.classList.remove("hidden");
  },

  close() {
    this.screen.classList.add("hidden");
  },

  selectedProduct() {
    if (App.profitProductFilter === "all") return null;
    const product = App.products.find((item) => item.id === App.profitProductFilter);
    if (!product) {
      App.profitProductFilter = "all";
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
      btn.className = "option-btn" + (App.profitProductFilter === id ? " active" : "");
      btn.textContent = label;
      btn.addEventListener("click", () => {
        App.profitProductFilter = id;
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

  totals() {
    const bounds = Period.profitBounds();
    const filterProduct = this.selectedProduct();
    let sales = 0;
    let purchase = 0;
    let overhead = 0;

    App.orders.forEach((order) => {
      if (bounds && (order.createdAt < bounds[0] || order.createdAt > bounds[1])) return;
      const items = (order.items || []).filter((item) => !filterProduct || item.productId === filterProduct.id);
      if (!items.length) return;
      items.forEach((item) => {
        sales += item.quantity * item.salePrice;
        purchase += item.quantity * item.purchasePrice;
      });
      overhead += (order.discount || 0) + (order.delivery || 0) + (order.commission || 0);
    });

    const extra = ExtraExpenses.sumInPeriod();
    const net = sales - purchase - overhead - (App.profitIgnoreExpenses ? 0 : extra);
    return {
      sales: Format.roundMoney(sales),
      purchase: Format.roundMoney(purchase),
      overhead: Format.roundMoney(overhead),
      extra,
      net: Format.roundMoney(net)
    };
  },

  render() {
    const totals = this.totals();
    document.getElementById("profit-sales").textContent = Format.money(totals.sales);
    document.getElementById("profit-overhead").textContent = Format.money(totals.overhead);
    document.getElementById("profit-extra").textContent = Format.money(totals.extra);
    document.getElementById("profit-purchase").textContent = Format.money(totals.purchase);
    document.getElementById("profit-net").textContent = Format.money(totals.net);
    document.getElementById("profit-net").classList.toggle("is-negative", totals.net < 0);

    this.expensesValue.textContent = totals.extra > 0 ? Format.money(totals.extra) : "";
    this.expensesValue.classList.toggle("hidden", totals.extra <= 0);
  }
};
