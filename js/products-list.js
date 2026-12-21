/* Список товаров, сводка сверху и сортировка. */
const ProductsList = {
  init() {
    this.statNames = document.getElementById("stat-names-count");
    this.statItems = document.getElementById("stat-items-count");
    this.statSale = document.getElementById("stat-sale-sum");
    this.statPurchase = document.getElementById("stat-purchase-sum");
    this.listArea = document.getElementById("products-list-area");
    this.sortLabel = document.getElementById("selected-sort-label");

    document.getElementById("btn-sort-trigger").addEventListener("click", () => {
      Ui.openModal("modal-sort");
    });

    document.querySelectorAll("#sort-options .option-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#sort-options .option-btn").forEach((item) => item.classList.remove("active"));
        btn.classList.add("active");
        App.currentSort = btn.getAttribute("data-sort");
        this.sortLabel.textContent = App.currentSort;
        this.render();
        Ui.closeAllModals();
      });
    });
  },

  sorted() {
    const list = [...App.products];
    if (App.currentSort === "Закончившиеся товары") {
      return list.filter((p) => p.quantity === 0);
    }

    switch (App.currentSort) {
      case "От А до Я":
        list.sort((a, b) => a.name.localeCompare(b.name, "ru"));
        break;
      case "По увеличению цены":
        list.sort((a, b) => a.salePrice - b.salePrice);
        break;
      case "По уменьшению цены":
        list.sort((a, b) => b.salePrice - a.salePrice);
        break;
      case "По увеличению количества":
        list.sort((a, b) => a.quantity - b.quantity);
        break;
      case "По уменьшению количества":
        list.sort((a, b) => b.quantity - a.quantity);
        break;
      case "По дате добавления":
      default:
        list.sort((a, b) => b.createdAt - a.createdAt);
        break;
    }
    return list;
  },

  render() {
    let totalItems = 0;
    let totalSale = 0;
    let totalPurchase = 0;

    App.products.forEach((p) => {
      totalItems += p.quantity;
      totalSale += p.quantity * p.salePrice;
      totalPurchase += p.quantity * p.purchasePrice;
    });

    this.statNames.textContent = App.products.length;
    this.statItems.textContent = totalItems + " шт.";
    this.statSale.textContent = Format.money(totalSale);
    this.statPurchase.textContent = Format.money(totalPurchase);

    const displayList = this.sorted();
    this.listArea.innerHTML = "";

    if (displayList.length === 0) {
      const isOutFilter = App.currentSort === "Закончившиеся товары" && App.products.length > 0;
      this.listArea.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">🏷️</div>
          <p class="empty-title">${isOutFilter ? "Закончившихся товаров нет" : "Список товаров пуст"}</p>
          <p class="empty-subtitle">${
            isOutFilter
              ? "Все добавленные товары сейчас есть в наличии на складе"
              : "Нажмите на кнопку «+» в правом нижнем углу, чтобы добавить товар"
          }</p>
        </div>`;
      return;
    }

    displayList.forEach((product) => {
      const card = document.createElement("div");
      card.className = "product-card";
      const stockClass = product.quantity === 0 ? "product-card-stock out-of-stock" : "product-card-stock";
      card.innerHTML = `
        <div class="product-card-info">
          <div class="product-card-title">${Format.escapeHtml(product.name)}</div>
          <div class="${stockClass}">На складе: ${product.quantity} шт.</div>
          <div class="product-card-price">${Format.money(product.salePrice)}</div>
        </div>
        <button class="btn-edit-product" type="button" title="Редактировать товар">
          ✏️ Изменить
        </button>`;
      card.querySelector(".btn-edit-product").addEventListener("click", () => {
        ProductsForm.open(product);
      });
      this.listArea.appendChild(card);
    });
  }
};
