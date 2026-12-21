/* Деньги, количества и даты. */
const Format = {
  monthNames: [
    "Январь", "Февраль", "Март", "Апрель", "Май", "Июнь",
    "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"
  ],
  monthNamesGenitive: [
    "января", "февраля", "марта", "апреля", "мая", "июня",
    "июля", "августа", "сентября", "октября", "ноября", "декабря"
  ],

  money(num) {
    const val = Number(num) || 0;
    return val.toLocaleString("ru-RU", { maximumFractionDigits: 2 }) + " ₽";
  },

  roundMoney(num) {
    return Math.round((Number(num) + Number.EPSILON) * 100) / 100;
  },

  parseQty(value) {
    const n = parseInt(value, 10);
    return Number.isFinite(n) && n > 0 ? n : 0;
  },

  parseMoney(value) {
    const n = parseFloat(String(value).replace(/\s/g, "").replace(",", "."));
    return Number.isFinite(n) && n > 0 ? n : 0;
  },

  escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  },

  ruDate(dateObj) {
    const d = dateObj.getDate();
    const m = this.monthNamesGenitive[dateObj.getMonth()];
    const y = dateObj.getFullYear();
    return `${d} ${m} ${y} года`;
  },

  sameDay(d1, d2) {
    return (
      d1 &&
      d2 &&
      d1.getFullYear() === d2.getFullYear() &&
      d1.getMonth() === d2.getMonth() &&
      d1.getDate() === d2.getDate()
    );
  }
};
