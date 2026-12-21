/* Точка входа: загрузка данных и первый экран. */
document.addEventListener("DOMContentLoaded", () => {
  App.products = Storage.loadProducts();
  App.orders = Storage.loadOrders();
  App.extraExpenses = Storage.loadExpenses();

  Ui.init();
  ProductsForm.init();
  ProductsList.init();
  OrderForm.init();
  OrderList.init();
  Period.init();
  Reports.init();
  ReportProducts.init();
  ExtraExpenses.init();
  ReportProfit.init();
  Settings.init();

  ProductsList.render();
  OrderList.renderFilter();
  OrderList.render();
});
