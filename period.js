/* Период заказов и календарь произвольных дат. */
const Period = {
  keys: {
    "За сегодня": "today",
    "За неделю": "week",
    "За месяц": "month",
    "За 3 месяца": "quarter",
    "За год": "year",
    "За все время": "all"
  },

  init() {
    this.label = document.getElementById("selected-period-label");
    this.optionsBox = document.getElementById("period-options");
    this.calendarBox = document.getElementById("custom-calendar-box");
    this.monthYear = document.getElementById("cal-month-year");
    this.daysGrid = document.getElementById("cal-days-grid");
    this.hint = document.getElementById("cal-hint");
    this.applyBtn = document.getElementById("cal-apply-btn");

    this.mode = "orders";
    document.getElementById("btn-period-trigger").addEventListener("click", () => this.openModal("orders"));
    document.getElementById("btn-report-period-trigger").addEventListener("click", () => this.openModal("report"));
    document.getElementById("btn-profit-period-trigger").addEventListener("click", () => this.openModal("profit"));

    document.querySelectorAll("#period-options .option-btn[data-period]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#period-options .option-btn").forEach((item) => item.classList.remove("active"));
        btn.classList.add("active");
        const label = btn.getAttribute("data-period");
        const cfg = this.config(this.mode);
        App[cfg.keyName] = this.keys[label] || "all";
        cfg.labelEl().textContent = label;
        cfg.onChange();
        Ui.closeAllModals();
      });
    });

    document.getElementById("btn-open-calendar").addEventListener("click", () => {
      this.optionsBox.classList.add("hidden");
      this.calendarBox.classList.remove("hidden");
      const cfg = this.config(this.mode);
      this.applyBtn.disabled = !(App[cfg.startName] && App[cfg.endName]);
      this.renderCalendar();
    });

    document.getElementById("cal-prev-month").addEventListener("click", () => {
      App.calMonth -= 1;
      if (App.calMonth < 0) {
        App.calMonth = 11;
        App.calYear -= 1;
      }
      this.renderCalendar();
    });

    document.getElementById("cal-next-month").addEventListener("click", () => {
      App.calMonth += 1;
      if (App.calMonth > 11) {
        App.calMonth = 0;
        App.calYear += 1;
      }
      this.renderCalendar();
    });

    document.getElementById("cal-cancel-btn").addEventListener("click", () => {
      this.calendarBox.classList.add("hidden");
      this.optionsBox.classList.remove("hidden");
    });

    this.applyBtn.addEventListener("click", () => {
      const cfg = this.config(this.mode);
      const start = App[cfg.startName];
      const end = App[cfg.endName];
      if (!start || !end) return;
      document.querySelectorAll("#period-options .option-btn").forEach((item) => item.classList.remove("active"));
      document.getElementById("btn-open-calendar").classList.add("active");
      App[cfg.keyName] = "custom";
      cfg.labelEl().textContent = this.text("custom", start, end);
      cfg.onChange();
      Ui.closeAllModals();
    });
  },

  config(mode) {
    if (mode === "report") {
      return {
        keyName: "reportPeriodKey",
        startName: "reportStartDate",
        endName: "reportEndDate",
        labelEl: () => document.getElementById("report-period-label"),
        onChange: () => ReportProducts.render()
      };
    }
    if (mode === "profit") {
      return {
        keyName: "profitPeriodKey",
        startName: "profitStartDate",
        endName: "profitEndDate",
        labelEl: () => document.getElementById("profit-period-label"),
        onChange: () => ReportProfit.render()
      };
    }
    return {
      keyName: "periodKey",
      startName: "startDate",
      endName: "endDate",
      labelEl: () => this.label,
      onChange: () => OrderList.render()
    };
  },

  text(periodKey, start, end) {
    if (periodKey === "custom" && start && end) return `С ${Format.ruDate(start)} по ${Format.ruDate(end)}`;
    const name = Object.keys(this.keys).find((key) => this.keys[key] === periodKey);
    return name || "За все время";
  },

  syncLabel(mode) {
    const cfg = this.config(mode);
    cfg.labelEl().textContent = this.text(App[cfg.keyName], App[cfg.startName], App[cfg.endName]);
  },

  openModal(mode) {
    this.mode = mode;
    const cfg = this.config(mode);
    const key = App[cfg.keyName];
    document.querySelectorAll("#period-options .option-btn").forEach((item) => item.classList.remove("active"));
    const match = [...document.querySelectorAll("#period-options .option-btn[data-period]")].find(
      (btn) => this.keys[btn.getAttribute("data-period")] === key
    );
    if (match) match.classList.add("active");
    else if (key === "custom") document.getElementById("btn-open-calendar").classList.add("active");
    this.optionsBox.classList.remove("hidden");
    this.calendarBox.classList.add("hidden");
    Ui.openModal("modal-period");
  },

  bounds() {
    return this.computeBounds(App.periodKey, App.startDate, App.endDate);
  },

  reportBounds() {
    return this.computeBounds(App.reportPeriodKey, App.reportStartDate, App.reportEndDate);
  },

  profitBounds() {
    return this.computeBounds(App.profitPeriodKey, App.profitStartDate, App.profitEndDate);
  },

  computeBounds(periodKey, startDate, endDate) {
    if (periodKey === "all") return null;
    const now = new Date();
    const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999).getTime();
    if (periodKey === "custom") {
      if (!startDate || !endDate) return null;
      return [
        new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate()).getTime(),
        new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate(), 23, 59, 59, 999).getTime()
      ];
    }
    const from = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (periodKey === "week") from.setDate(from.getDate() - ((from.getDay() + 6) % 7));
    else if (periodKey === "month") from.setDate(1);
    else if (periodKey === "quarter") from.setMonth(from.getMonth() - 2, 1);
    else if (periodKey === "year") from.setMonth(0, 1);
    return [from.getTime(), end];
  },

  renderCalendar() {
    const cfg = this.config(this.mode);
    const startDate = App[cfg.startName];
    const endDate = App[cfg.endName];
    this.monthYear.textContent = `${Format.monthNames[App.calMonth]} ${App.calYear}`;
    this.daysGrid.innerHTML = "";
    this.hint.textContent = startDate && endDate
      ? `С ${Format.ruDate(startDate)} по ${Format.ruDate(endDate)}`
      : "Нажмите на начальную дату";

    const firstDay = new Date(App.calYear, App.calMonth, 1);
    let startWeekday = firstDay.getDay() - 1;
    if (startWeekday < 0) startWeekday = 6;
    const daysInMonth = new Date(App.calYear, App.calMonth + 1, 0).getDate();

    for (let i = 0; i < startWeekday; i++) {
      const emptyCell = document.createElement("div");
      emptyCell.className = "cal-day empty";
      this.daysGrid.appendChild(emptyCell);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const cellDate = new Date(App.calYear, App.calMonth, day);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cal-day";
      btn.textContent = day;

      if (Format.sameDay(cellDate, startDate)) btn.classList.add("selected-start");
      else if (Format.sameDay(cellDate, endDate)) btn.classList.add("selected-end");
      else if (startDate && endDate && cellDate > startDate && cellDate < endDate) {
        btn.classList.add("in-range");
      }

      btn.addEventListener("click", () => {
        if (!startDate || (startDate && endDate)) {
          App[cfg.startName] = cellDate;
          App[cfg.endName] = null;
          this.hint.textContent = `Начало: ${Format.ruDate(cellDate)}. Выберите конечную дату`;
          this.applyBtn.disabled = true;
        } else {
          if (cellDate < startDate) {
            App[cfg.endName] = startDate;
            App[cfg.startName] = cellDate;
          } else {
            App[cfg.endName] = cellDate;
          }
          const newStart = App[cfg.startName];
          const newEnd = App[cfg.endName];
          this.hint.textContent = `С ${Format.ruDate(newStart)} по ${Format.ruDate(newEnd)}`;
          this.applyBtn.disabled = false;
        }
        this.renderCalendar();
      });
      this.daysGrid.appendChild(btn);
    }
  }
};
