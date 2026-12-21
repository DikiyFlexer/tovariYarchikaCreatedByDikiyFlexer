/* Вкладки, модальные окна и всплывающие сообщения. */
const Ui = {
  toastTimer: null,

  init() {
    const navItems = document.querySelectorAll(".nav-item");
    const sections = document.querySelectorAll(".tab-section");

    navItems.forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetId = btn.getAttribute("data-target");
        navItems.forEach((item) => item.classList.remove("active"));
        sections.forEach((sec) => sec.classList.remove("active"));
        btn.classList.add("active");
        document.getElementById(targetId).classList.add("active");
      });
    });

    this.backdrop = document.getElementById("modal-backdrop");
    this.modals = document.querySelectorAll(".modal-sheet");
    this.toast = document.getElementById("toast-notification");

    this.backdrop.addEventListener("click", () => this.closeAllModals());
    document.querySelectorAll(".modal-close").forEach((btn) => {
      btn.addEventListener("click", () => this.closeAllModals());
    });
  },

  openModal(modalId) {
    this.backdrop.classList.remove("hidden");
    document.getElementById(modalId).classList.remove("hidden");
  },

  closeAllModals() {
    this.backdrop.classList.add("hidden");
    this.modals.forEach((modal) => modal.classList.add("hidden"));
  },

  showToast(message) {
    this.toast.textContent = message;
    this.toast.classList.remove("hidden");
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      this.toast.classList.add("hidden");
    }, 2600);
  }
};
