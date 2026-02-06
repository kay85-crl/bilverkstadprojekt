const { reactive } = Vue;

/* Store för bokningar */

const bookingStore = reactive({
  bookings: [],
  nextId: 1,
  lastRemovedBooking: null,

  async load() {
    try {
      const res = await fetch("data/bookings.json");
      if (!res.ok) {
        console.error("Kunde inte läsa data från bookings.json");
        return;
      }
      const data = await res.json();
      this.bookings = data;
      const maxId = this.bookings.reduce((m, b) => Math.max(m, b.id), 0);
      this.nextId = maxId + 1;
    } catch (e) {
      console.error("Fel när bokningar lästes in", e);
    }
  },

  addBooking(b) {
    b.id = this.nextId++;
    this.bookings.push(b);

    // spara epost i historik
    if (b.email) {
      const existing = JSON.parse(localStorage.getItem("savedEmails") || "[]");
      if (!existing.includes(b.email)) {
        existing.push(b.email);
        localStorage.setItem("savedEmails", JSON.stringify(existing));
      }
    }
  },

  removeBooking(id) {
    const index = this.bookings.findIndex(b => b.id === id);
    if (index !== -1) {
      this.lastRemovedBooking = this.bookings[index];
      this.bookings.splice(index, 1);
    }
  },

  undoLastRemoval() {
    if (this.lastRemovedBooking) {
      this.bookings.push(this.lastRemovedBooking);
      this.lastRemovedBooking = null;
    }
  },

  setStatus(id, status) {
    const b = this.bookings.find(b => b.id === id);
    if (b) b.status = status;
  }
});

window.bookingStore = bookingStore;
