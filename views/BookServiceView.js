// views/BookServiceView.js
const BookServiceView = {
  setup() {
    const { ref, watch, onMounted, computed } = Vue;

    const today = new Date().toISOString().slice(0, 10);

    const form = ref({
      name: "",
      email: "",
      phone: "",
      regNo: "",
      serviceType: "Däckbyte",
      date: today,
      time: "09:00",
      note: ""
    });

    // nyckel för utkast som sparas i localStorage
    const DRAFT_KEY = "bookingFormDraft";

    // läs in sparat utkast när sidan öppnas
    onMounted(() => {
      const saved = localStorage.getItem(DRAFT_KEY);
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          // slå ihop ev nya defaultvärden med sparade
          form.value = { ...form.value, ...parsed };
        } catch (e) {
          console.warn("Kunde inte läsa sparat bokningsutkast", e);
        }
      }
    });

    // spara formuläret varje gång något ändras
    watch(
      form,
      value => {
        localStorage.setItem(DRAFT_KEY, JSON.stringify(value));
      },
      { deep: true }
    );

    const error = ref("");
    const info = ref("");

    const validEmail = value =>
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

    // tider som redan är bokade den valda dagen
    const bookedTimes = computed(() => {
      if (!form.value.date) return [];
      return bookingStore.bookings
        .filter(b => b.date === form.value.date)
        .map(b => b.time);
    });

    const submitForm = () => {
      error.value = "";
      info.value = "";

      // får inte boka bakåt i tiden
      if (form.value.date < today) {
        error.value = "Du kan inte boka ett datum bakåt i tiden.";
        return;
      }

      if (!form.value.name.trim()) {
        error.value = "Namn måste fyllas i.";
        return;
      }
      if (!form.value.email.trim() || !validEmail(form.value.email)) {
        error.value = "Epost är ogiltig.";
        return;
      }
      if (!form.value.regNo.trim()) {
        error.value = "Registreringsnummer krävs.";
        return;
      }
      if (!form.value.date || !form.value.time) {
        error.value = "Datum och tid måste väljas.";
        return;
      }

      const savedName = form.value.name;

      bookingStore.addBooking({
        ...form.value,
        regNo: form.value.regNo.toUpperCase(),
        status: "bokad"
      });

      info.value = "Bokningen är skapad.";
      window.alert("Tack " + savedName + ", din bokning är registrerad.");

      // nollställ formuläret
      form.value = {
        name: "",
        email: "",
        phone: "",
        regNo: "",
        serviceType: "Däckbyte",
        date: today,
        time: "09:00",
        note: ""
      };

      // ta bort sparat utkast
      localStorage.removeItem(DRAFT_KEY);
    };

    return { form, error, info, today, bookedTimes, submitForm };
  },

  template: `
    <section>
      <h2>Boka service</h2>

      <div v-if="error" class="error">{{ error }}</div>
      <div v-if="info" class="info">{{ info }}</div>

      <form @submit.prevent="submitForm">
        <div>
          <label>Namn</label>
          <input v-model="form.name" required>
        </div>
        <div>
          <label>Epost</label>
          <input v-model="form.email" required>
        </div>
        <div>
          <label>Telefon</label>
          <input v-model="form.phone">
        </div>
        <div>
          <label>Registreringsnummer</label>
          <input v-model="form.regNo" required>
        </div>
        <div>
          <label>Tjänst</label>
          <select v-model="form.serviceType">
            <option>Däckbyte</option>
            <option>Oljebyte</option>
            <option>Bromsjustering</option>
            <option>Full service</option>
          </select>
        </div>
        <div>
          <label>Datum</label>
          <input type="date" v-model="form.date" :min="today">
        </div>
        <div>
          <label>Tid</label>
          <input type="time" v-model="form.time">
        </div>

        <!-- Visar upptagna tider för vald dag -->
        <div class="full-width" v-if="bookedTimes.length">
          <p class="hint-text">
            Upptagna tider för {{ form.date }}:
          </p>
          <ul>
            <li v-for="t in bookedTimes" :key="t">{{ t }}</li>
          </ul>
        </div>

        <div class="full-width">
          <label>Kommentar</label>
          <textarea v-model="form.note"></textarea>
        </div>

        <div class="full-width">
          <button class="primary">Boka</button>
        </div>
      </form>
    </section>
  `
};

window.BookServiceView = BookServiceView;
