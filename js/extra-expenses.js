/* Дополнительные расходы: меню, список, форма и календарь на одну дату. */
const ExtraExpenses = {
  init() {
    this.menuModal = document.getElementById("modal-expense-menu");
    this.listModal = document.getElementById("modal-expense-list");
    this.formModal = document.getElementById("modal-expense-form");
    this.calendarModal = document.getElementById("modal-expense-calendar");
    this.listBox = document.getElementById("expense-list-options");
    this.actionsBox = document.getElementById("expense-actions-box");
    this.actionsInfo = document.getElementById("expense-actions-info");
    this.listTitle = document.getElementById("expense-list-title");
    this.formTitle = document.getElementById("expense-form-title");
    this.dateBtn = document.getElementById("btn-expense-date");
    this.amountInput = document.getElementById("input-expense-amount");
    this.daysGrid = document.getElementById("exp-cal-days");
    this.monthYear = document.getElementById("exp-cal-month-year");

    this.editingId = null;
    this.selectedDate = null;
    this.activeExpenseId = null;
    this.calYear = new Date().getFullYear();
    this.calMonth = new Date().getMonth();

    document.getElementById("btn-expense-add").addEventListener("click", () => this.openForm(null));
    document.getElementById("btn-expense-edit-list").addEventListener("click", () => this.openList());
    document.getElementById("btn-expense-edit").addEventListener("click", () => {
      const expense = App.extraExpenses.find((item) => item.id === this.activeExpenseId);
      if (expense) this.openForm(expense);
    });
    document.getElementById("btn-expense-delete").addEventListener("click", () => {
      this.deleteExpense(this.activeExpenseId);
    });
    document.getElementById("btn-expense-back-list").addEventListener("click", () => {
      this.actionsBox.classList.add("hidden");
      this.listBox.classList.remove("hidden");
      this.listTitle.textContent = "Доп расходы за период";
    });

    this.dateBtn.addEventListener("click", () => this.openCalendar());
    document.getElementById("btn-expense-save").addEventListener("click", () => this.saveForm());
    document.getElementById("btn-expense-cancel").addEventListener("click", () => Ui.closeAllModals());

    document.getElementById("exp-cal-prev").addEventListener("click", () => {
      this.calMonth -= 1;
      if (this.calMonth < 0) {
        this.calMonth = 11;
        this.calYear -= 1;
      }
      this.renderCalendar();
    });
    document.getElementById("exp-cal-next").addEventListener("click", () => {
      this.calMonth += 1;
      if (this.calMonth > 11) {
        this.calMonth = 0;
        this.calYear += 1;
      }
      this.renderCalendar();
    });
    document.getElementById("btn-expense-cal-close").addEventListener("click", () => this.closeCalendar());

    Ui.backdrop.addEventListener("click", () => {
      if (!this.calendarModal.classList.contains("hidden")) this.closeCalendar();
    });
  },

  inPeriod() {
    const bounds = Period.profitBounds();
    return App.extraExpenses
      .filter((item) => !bounds || (item.date >= bounds[0] && item.date <= bounds[1]))
      .sort((a, b) => b.date - a.date);
  },

  sumInPeriod() {
    return Format.roundMoney(this.inPeriod().reduce((sum, item) => sum + item.amount, 0));
  },

  openMenuOrForm() {
    if (this.inPeriod().length) {
      Ui.closeAllModals();
      Ui.openModal("modal-expense-menu");
    } else {
      this.openForm(null);
    }
  },

  openForm(expense) {
    this.editingId = expense ? expense.id : null;
    this.selectedDate = expense ? new Date(expense.date) : null;
    this.formTitle.textContent = expense ? "Редактировать доп расход" : "Доп расходы";
    this.dateBtn.textContent = this.selectedDate ? Format.ruDate(this.selectedDate) : "Выберите дату";
    this.dateBtn.classList.toggle("is-placeholder", !this.selectedDate);
    this.amountInput.value = expense ? expense.amount : "";
    Ui.closeAllModals();
    Ui.openModal("modal-expense-form");
  },

  saveForm() {
    if (!this.selectedDate) {
      Ui.showToast("Выберите дату");
      return;
    }
    const amount = Format.parseMoney(this.amountInput.value);
    if (!amount) {
      Ui.showToast("Введите сумму");
      return;
    }

    const date = new Date(this.selectedDate.getFullYear(), this.selectedDate.getMonth(), this.selectedDate.getDate()).getTime();
    if (this.editingId) {
      const expense = App.extraExpenses.find((item) => item.id === this.editingId);
      if (expense) {
        expense.date = date;
        expense.amount = Format.roundMoney(amount);
      }
    } else {
      App.extraExpenses.push({
        id: "exp_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6),
        date,
        amount: Format.roundMoney(amount)
      });
    }
    Storage.saveExpenses();
    ReportProfit.render();
    Ui.closeAllModals();
    Ui.showToast("Доп расход сохранен");
  },

  openList() {
    this.actionsBox.classList.add("hidden");
    this.listBox.classList.remove("hidden");
    this.listTitle.textContent = "Доп расходы за период";
    this.renderList();
    Ui.closeAllModals();
    Ui.openModal("modal-expense-list");
  },

  renderList() {
    const list = this.inPeriod();
    this.listBox.innerHTML = list.map((expense) => {
      const dateText = Format.ruDate(new Date(expense.date));
      return `<button class="option-btn expense-list-btn" type="button" data-expense-id="${expense.id}">
        <span>${dateText}</span><strong>${Format.money(expense.amount)}</strong>
      </button>`;
    }).join("");
    this.listBox.querySelectorAll(".expense-list-btn").forEach((btn) => {
      btn.addEventListener("click", () => this.showActions(btn.dataset.expenseId));
    });
  },

  showActions(expenseId) {
    const expense = App.extraExpenses.find((item) => item.id === expenseId);
    if (!expense) return;
    this.activeExpenseId = expenseId;
    this.listTitle.textContent = "Доп расход";
    this.actionsInfo.textContent = `${Format.ruDate(new Date(expense.date))} — ${Format.money(expense.amount)}`;
    this.listBox.classList.add("hidden");
    this.actionsBox.classList.remove("hidden");
  },

  deleteExpense(expenseId) {
    App.extraExpenses = App.extraExpenses.filter((item) => item.id !== expenseId);
    Storage.saveExpenses();
    ReportProfit.render();
    const remaining = this.inPeriod();
    if (remaining.length) {
      this.actionsBox.classList.add("hidden");
      this.listBox.classList.remove("hidden");
      this.listTitle.textContent = "Доп расходы за период";
      this.renderList();
    } else {
      Ui.closeAllModals();
    }
    Ui.showToast("Доп расход удален");
  },

  openCalendar() {
    const base = this.selectedDate || new Date();
    this.calYear = base.getFullYear();
    this.calMonth = base.getMonth();
    this.formModal.classList.add("hidden");
    this.renderCalendar();
    Ui.openModal("modal-expense-calendar");
  },

  closeCalendar() {
    this.calendarModal.classList.add("hidden");
    Ui.openModal("modal-expense-form");
  },

  renderCalendar() {
    this.monthYear.textContent = `${Format.monthNames[this.calMonth]} ${this.calYear}`;
    this.daysGrid.innerHTML = "";

    const firstDay = new Date(this.calYear, this.calMonth, 1);
    let startWeekday = firstDay.getDay() - 1;
    if (startWeekday < 0) startWeekday = 6;
    const daysInMonth = new Date(this.calYear, this.calMonth + 1, 0).getDate();

    for (let i = 0; i < startWeekday; i++) {
      const emptyCell = document.createElement("div");
      emptyCell.className = "cal-day empty";
      this.daysGrid.appendChild(emptyCell);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const cellDate = new Date(this.calYear, this.calMonth, day);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cal-day" + (Format.sameDay(cellDate, this.selectedDate) ? " selected-start" : "");
      btn.textContent = day;
      btn.addEventListener("click", () => {
        this.selectedDate = cellDate;
        this.dateBtn.textContent = Format.ruDate(cellDate);
        this.dateBtn.classList.remove("is-placeholder");
        this.closeCalendar();
      });
      this.daysGrid.appendChild(btn);
    }
  }
};
