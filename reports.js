/* Выбор окна отчёта. Сама аналитика пока не считается. */
const Reports = {
  init() {
    const label = document.getElementById("selected-report-label");
    const title = document.getElementById("report-placeholder-title");
    const subtitle = document.getElementById("report-placeholder-subtitle");

    document.getElementById("btn-reports-menu-trigger").addEventListener("click", () => {
      Ui.openModal("modal-reports");
    });

    document.querySelectorAll(".report-choice-card").forEach((card) => {
      card.addEventListener("click", () => {
        document.querySelectorAll(".report-choice-card").forEach((item) => item.classList.remove("active"));
        card.classList.add("active");
        const chosen = card.getAttribute("data-report");
        label.textContent = chosen;
        Ui.closeAllModals();
        if (chosen === "Товары") {
          ReportProducts.open();
          return;
        }
        if (chosen === "Прибыль") {
          ReportProfit.open();
          return;
        }
        title.textContent = `Отчет: ${chosen}`;
        subtitle.textContent = `Окно «${chosen}» выбрано. Детальная аналитика будет добавлена позже.`;
      });
    });
  }
};
