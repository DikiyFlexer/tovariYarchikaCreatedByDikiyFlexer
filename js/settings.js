/* Раздел «Настройки»: экспорт, импорт и сброс данных. */
const Settings = {
  init() {
    this.fileInput = document.getElementById("input-settings-import");
    this.pendingImport = null;

    document.getElementById("btn-settings-export").addEventListener("click", () => this.exportData());
    document.getElementById("btn-settings-import").addEventListener("click", () => {
      this.fileInput.value = "";
      this.fileInput.click();
    });
    this.fileInput.addEventListener("change", () => this.onFileChosen());
    document.getElementById("btn-settings-reset").addEventListener("click", () => {
      Ui.openModal("modal-reset-confirm");
    });

    document.getElementById("btn-import-cancel").addEventListener("click", () => {
      this.pendingImport = null;
      Ui.closeAllModals();
    });
    document.getElementById("btn-import-confirm").addEventListener("click", () => this.applyImport());

    document.getElementById("btn-reset-backup").addEventListener("click", () => this.exportData());
    document.getElementById("btn-reset-cancel").addEventListener("click", () => Ui.closeAllModals());
    document.getElementById("btn-reset-confirm").addEventListener("click", () => this.resetAll());
  },

  backupDate() {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  },

  exportData() {
    const payload = {
      version: 1,
      exportedAt: Date.now(),
      products: App.products,
      orders: App.orders,
      extraExpenses: App.extraExpenses
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `dimart-backup-${this.backupDate()}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    Ui.showToast("Файл резервной копии сохранен");
  },

  onFileChosen() {
    const file = this.fileInput.files && this.fileInput.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        if (!data || typeof data !== "object" || !Array.isArray(data.products) || !Array.isArray(data.orders)) {
          throw new Error("Некорректная структура файла");
        }
        const expenses = Array.isArray(data.extraExpenses) ? data.extraExpenses : [];
        this.pendingImport = { products: data.products, orders: data.orders, extraExpenses: expenses };
        document.getElementById("import-confirm-info").textContent =
          `В файле: товаров — ${data.products.length}, заказов — ${data.orders.length}, доп. расходов — ${expenses.length}. Текущие данные будут заменены.`;
        Ui.openModal("modal-import-confirm");
      } catch (e) {
        Ui.showToast("Не удалось прочитать файл резервной копии");
      }
    };
    reader.onerror = () => Ui.showToast("Не удалось прочитать файл резервной копии");
    reader.readAsText(file);
  },

  applyImport() {
    if (!this.pendingImport) return;
    App.products = this.pendingImport.products;
    App.orders = this.pendingImport.orders;
    App.extraExpenses = this.pendingImport.extraExpenses;
    this.pendingImport = null;
    Storage.saveProducts();
    Storage.saveOrders();
    Storage.saveExpenses();
    this.resetFilters();
    ProductsList.render();
    OrderList.renderFilter();
    OrderList.render();
    Ui.closeAllModals();
    Ui.showToast("Данные импортированы");
  },

  resetFilters() {
    App.currentOrderProductFilter = "all";
    App.reportProductFilter = "all";
    App.profitProductFilter = "all";
    App.reportHideOutOfStock = false;
    App.profitIgnoreExpenses = false;
    document.getElementById("selected-filter-label").textContent = "Все товары";
  },

  resetPeriods() {
    App.periodKey = "all";
    App.startDate = null;
    App.endDate = null;
    App.reportPeriodKey = "all";
    App.reportStartDate = null;
    App.reportEndDate = null;
    App.profitPeriodKey = "all";
    App.profitStartDate = null;
    App.profitEndDate = null;
  },

  resetAll() {
    App.products = [];
    App.orders = [];
    App.extraExpenses = [];
    this.resetPeriods();
    this.resetFilters();
    Storage.saveProducts();
    Storage.saveOrders();
    Storage.saveExpenses();
    Period.syncLabel("orders");
    Period.syncLabel("report");
    Period.syncLabel("profit");
    ProductsList.render();
    OrderList.renderFilter();
    OrderList.render();
    Ui.closeAllModals();
    Ui.showToast("Все данные сброшены");
  }
};
