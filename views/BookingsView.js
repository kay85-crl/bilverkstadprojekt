// views/BookingsView.js
const BookingsView = {
  setup() {
    const { ref, computed } = Vue;

    const mode = ref("customer"); // "customer" eller "staff"
    const emailFilter = ref("");
    const search = ref("");
    const status = ref("");
    const date = ref("");
    const info = ref("");

    // Bygg lista med kända epostadresser från befintliga bokningar
    const knownEmails = computed(() => {
      const set = new Set();
      bookingStore.bookings.forEach(b => {
        if (b.email) {
          set.add(b.email);
        }
      });
      return Array.from(set);
    });

    const filteredBookings = computed(() => {
      let list = bookingStore.bookings;

      // Kundvy ser bara egna bokningar efter epost
      if (mode.value === "customer") {
        const trimmed = emailFilter.value.trim();
        if (!trimmed) {
          return []; // ingen epost angiven, inget visas
        }
        const mail = trimmed.toLowerCase();
        list = list.filter(
          b => b.email && b.email.toLowerCase() === mail
        );
      }

      // Anställdsvy ser alla bokningar, ev filtrerade på status, datum, sök
      if (status.value && status.value !== "alla") {
        if (status.value === "kommande") {
          list = list.filter(b => b.status === "bokad");
        } else {
          list = list.filter(b => b.status === status.value);
        }
      }

      if (date.value) {
        list = list.filter(b => b.date === date.value);
      }

      if (search.value.trim()) {
        const term = search.value.trim().toLowerCase();
        list = list.filter(b =>
          (b.regNo + " " + b.name).toLowerCase().includes(term)
        );
      }

      return list;
    });

    const confirmCancel = id => {
      const ok = window.confirm("Vill du verkligen avboka denna bokning?");
      if (ok) {
        bookingStore.removeBooking(id);
      }
    };

    const undoCancel = () => {
      bookingStore.undoLastRemoval();
    };

    const switchMode = newMode => {
      mode.value = newMode;
      info.value = "";
      // i kundvy visar vi inget förrän epost är ifylld
    };

    const printBookings = () => {
      window.print();
    };

    return {
      mode,
      emailFilter,
      knownEmails,
      search,
      status,
      date,
      info,
      filteredBookings,
      bookingStore,
      confirmCancel,
      undoCancel,
      switchMode,
      printBookings
    };
  },

  template: `
    <section class="bookings-section">
      <h2>Mina bokningar</h2>

      <!-- Lägesväljare: kundvy / anställdsvy -->
      <div class="bookings-header-row">
        <div class="bookings-mode-toggle">
          <button
            class="mode-button"
            :class="{ 'is-active': mode === 'customer' }"
            @click="switchMode('customer')"
          >
            Kundvy
          </button>
          <button
            class="mode-button"
            :class="{ 'is-active': mode === 'staff' }"
            @click="switchMode('staff')"
          >
            Personalvy
          </button>
        </div>

        <div class="bookings-print-wrap">
          <button class="secondary" @click="printBookings">
            Skriv ut bokningar
          </button>
        </div>
      </div>

      <!-- Epostfältet för kundvy -->
      <div v-if="mode === 'customer'" class="bookings-email-filter">
        <label for="emailFilter">Skriv din epostadress för att se dina bokningar.</label>
        <input
          id="emailFilter"
          v-model="emailFilter"
          list="emailOptions"
          placeholder="Din epost"
        >
        <datalist id="emailOptions">
          <option
            v-for="mail in knownEmails"
            :key="mail"
            :value="mail"
          ></option>
        </datalist>
      </div>

      <!-- Information om ångra avbokning -->
      <div v-if="bookingStore.lastRemovedBooking" class="info">
        Bokning för
        {{ bookingStore.lastRemovedBooking.name }}
        ({{ bookingStore.lastRemovedBooking.regNo }},
        {{ bookingStore.lastRemovedBooking.date }}
        {{ bookingStore.lastRemovedBooking.time }})
        är avbokad.
        <button class="secondary" @click="undoCancel()">Ångra avbokning</button>
      </div>

      <!-- Filterraden -->
      <div class="filters">
        <input
          v-model="search"
          placeholder="Sök regnr eller namn"
        >
        <select v-model="status">
          <option value="alla">Alla statusar</option>
          <option value="bokad">Bokad</option>
          <option value="pågående">Pågående</option>
          <option value="avslutad">Avslutad</option>
          <option value="kommande">Endast kommande</option>
        </select>
        <input type="date" v-model="date">
      </div>

      <!-- Info-text för kundvy när ingen epost är ifylld -->
      <p v-if="mode === 'customer' && !emailFilter.trim()" class="hint-text">
        Ange din epostadress ovan för att se dina bokningar.
      </p>

      <!-- Bokningstabell -->
      <table v-if="filteredBookings.length">
        <thead>
          <tr>
            <th>Datum</th>
            <th>Tid</th>
            <th>Regnr</th>
            <th>Service</th>
            <th>Kund</th>
            <th>Status</th>
            <th>Åtgärder</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="b in filteredBookings" :key="b.id">
            <td>{{ b.date }}</td>
            <td>{{ b.time }}</td>
            <td>{{ b.regNo }}</td>
            <td>{{ b.serviceType }}</td>
            <td>{{ b.name }}</td>
            <td>
              <span :class="'status-badge status-' + b.status">{{ b.status }}</span>
            </td>
            <td>
              <button
                v-if="mode === 'staff'"
                class="secondary"
                @click="bookingStore.setStatus(b.id, 'pågående')"
              >
                Pågående
              </button>
              <button
                v-if="mode === 'staff'"
                class="secondary"
                @click="bookingStore.setStatus(b.id, 'avslutad')"
              >
                Avsluta
              </button>
              <button
                class="danger"
                @click="confirmCancel(b.id)"
              >
                Avboka
              </button>
            </td>
          </tr>
        </tbody>
      </table>

      <p v-else>Inga bokningar matchar.</p>
    </section>
  `
};

window.BookingsView = BookingsView;
