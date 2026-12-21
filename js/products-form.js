/* Экран создания и редактирования товара. */
const ProductsForm = {
  init() {
    this.screen = document.getElementById("screen-product-form");
    this.title = document.getElementById("product-form-title");
    this.inputName = document.getElementById("input-product-name");
    this.inputQty = document.getElementById("input-product-qty");
    this.inputSalePrice = document.getElementById("input-product-sale-price");
    this.inputPurchasePrice = document.getElementById("input-product-purchase-price");
    this.btnSaveMore = document.getElementById("btn-product-save-more");

    document.getElementById("fab-add-product").addEventListener("click", () => this.open(null));
    document.getElementById("btn-product-form-back").addEventListener("click", () => this.close());
    document.getElementById("btn-product-form-check").addEventListener("click", () => this.save(true));
    document.getElementById("btn-product-save-exit").addEventListener("click", () => this.save(true));
    document.getElementById("btn-product-save-more").addEventListener("click", () => this.save(false));
  },

  open(productToEdit) {
    if (productToEdit) {
      App.editingProductId = productToEdit.id;
      this.title.textContent = "Редактировать товар";
      this.inputName.value = productToEdit.name;
      this.inputQty.value = productToEdit.quantity;
      this.inputSalePrice.value = productToEdit.salePrice;
      this.inputPurchasePrice.value = productToEdit.purchasePrice;
      this.btnSaveMore.classList.add("hidden");
    } else {
      App.editingProductId = null;
      this.title.textContent = "Создать товар";
      this.clear();
      this.btnSaveMore.classList.remove("hidden");
    }
    this.screen.classList.remove("hidden");
    setTimeout(() => this.inputName.focus(), 50);
  },

  close() {
    this.screen.classList.add("hidden");
    App.editingProductId = null;
  },

  clear() {
    this.inputName.value = "";
    this.inputQty.value = "";
    this.inputSalePrice.value = "";
    this.inputPurchasePrice.value = "";
  },

  save(exitAfterSave) {
    const name = this.inputName.value.trim();
    if (!name) {
      Ui.showToast("Введите название товара");
      this.inputName.focus();
      return;
    }

    const quantity = Math.max(0, parseInt(this.inputQty.value, 10) || 0);
    const salePrice = Math.max(0, parseFloat(this.inputSalePrice.value) || 0);
    const purchasePrice = Math.max(0, parseFloat(this.inputPurchasePrice.value) || 0);

    if (App.editingProductId) {
      const idx = App.products.findIndex((p) => p.id === App.editingProductId);
      if (idx !== -1) {
        App.products[idx] = {
          ...App.products[idx],
          name,
          quantity,
          salePrice,
          purchasePrice
        };
      }
      Storage.saveProducts();
      ProductsList.render();
      OrderList.renderFilter();
      Ui.showToast("Товар обновлен");
      this.close();
      return;
    }

    App.products.push({
      id: "prod_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
      name,
      quantity,
      salePrice,
      purchasePrice,
      createdAt: Date.now()
    });
    Storage.saveProducts();
    ProductsList.render();
    OrderList.renderFilter();

    if (exitAfterSave) {
      Ui.showToast("Товар сохранен");
      this.close();
    } else {
      Ui.showToast("Товар добавлен! Можете ввести следующий");
      this.clear();
      this.inputName.focus();
    }
  }
};
