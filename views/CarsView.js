const CarsView = {
  setup() {
    const { ref, computed, nextTick, onMounted } = Vue;

    const cars = ref([]);
    const favorites = ref(JSON.parse(localStorage.getItem("favorites") || "[]"));

    const search = ref("");
    const maxPrice = ref("");
    const minYear = ref("");

    const selectedCar = ref(null);
    const interest = ref({
      name: "",
      email: "",
      phone: "",
      message: ""
    });

    const info = ref("");
    const error = ref("");
    const interestPanelRef = ref(null);

    // sidopanel
    const activeFavoriteCar = ref(null);

    // jämförelse
    const compareSelectionIds = ref([]);
    const compareModalVisible = ref(false);

    const saveFavoritesToStorage = () => {
      localStorage.setItem("favorites", JSON.stringify(favorites.value));
    };

    onMounted(async () => {
      const res = await fetch("data/cars.json");
      if (res.ok) {
        cars.value = await res.json();
      }
    });

    const filteredCars = computed(() =>
      cars.value.filter(car => {
        if (search.value) {
          const text = (car.brand + " " + car.model).toLowerCase();
          if (!text.includes(search.value.toLowerCase())) return false;
        }
        if (maxPrice.value && car.price > Number(maxPrice.value)) return false;
        if (minYear.value && car.year < Number(minYear.value)) return false;
        return true;
      })
    );

    const isFavorite = car =>
      favorites.value.some(f => f.id === car.id);

    const toggleFavorite = car => {
      const exists = favorites.value.find(f => f.id === car.id);
      if (exists) {
        favorites.value = favorites.value.filter(f => f.id !== car.id);
        compareSelectionIds.value = compareSelectionIds.value.filter(id => id !== car.id);
        if (activeFavoriteCar.value && activeFavoriteCar.value.id === car.id) {
          activeFavoriteCar.value = null;
        }
      } else {
        favorites.value.push(car);
      }
      saveFavoritesToStorage();
    };

    const showFavoritesPanel = computed(() => favorites.value.length > 0);

    const chooseCar = car => {
      selectedCar.value = car;
      info.value = "";
      error.value = "";

      interest.value.message =
        "Jag är intresserad av " +
        car.brand +
        " " +
        car.model +
        " " +
        car.year +
        " för " +
        car.price.toLocaleString() +
        " kr.";

      nextTick(() => {
        if (interestPanelRef.value) {
          interestPanelRef.value.scrollIntoView({
            behavior: "smooth",
            block: "start"
          });
        }
      });
    };

    const showFavoriteDetails = car => {
      activeFavoriteCar.value = car;
    };

    const validEmail = value =>
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

    const submitInterest = () => {
      error.value = "";
      info.value = "";

      if (!selectedCar.value) {
        error.value = "Välj först en bil i listan.";
        return;
      }
      if (!interest.value.name.trim()) {
        error.value = "Namn måste fyllas i.";
        return;
      }
      if (!interest.value.email.trim() || !validEmail(interest.value.email)) {
        error.value = "Epost är ogiltig.";
        return;
      }

      info.value = "Din intresseanmälan är registrerad, vi kontaktar dig.";
      interest.value.name = "";
      interest.value.email = "";
      interest.value.phone = "";
    };

    const compareCars = computed(() =>
      favorites.value.filter(c => compareSelectionIds.value.includes(c.id)).slice(0, 2)
    );

    const openCompare = () => {
      if (compareCars.value.length === 2) {
        compareModalVisible.value = true;
      }
    };

    const closeCompare = () => {
      compareModalVisible.value = false;
    };

    return {
      cars,
      favorites,
      search,
      maxPrice,
      minYear,
      filteredCars,
      selectedCar,
      interest,
      info,
      error,
      interestPanelRef,
      isFavorite,
      toggleFavorite,
      chooseCar,
      showFavoritesPanel,
      activeFavoriteCar,
      showFavoriteDetails,
      compareSelectionIds,
      compareCars,
      compareModalVisible,
      openCompare,
      closeCompare,
      submitInterest
    };
  },

  template: `
    <section>
      <h2>Bilar till salu</h2>
      <p>
        Här visas ett urval av bilar som KJ AutoTech säljer. Filtrera efter modell, pris och årsmodell,
        spara favoriter och jämför två bilar.
      </p>

      <div class="car-filters">
        <div>
          <label>Sök modell eller märke</label>
          <input v-model="search" placeholder="Till exempel XC60, Bubbla">
        </div>
        <div>
          <label>Maxpris</label>
          <select v-model="maxPrice">
            <option value="">Alla</option>
            <option value="100000">100 000 kr</option>
            <option value="200000">200 000 kr</option>
            <option value="300000">300 000 kr</option>
            <option value="400000">400 000 kr</option>
            <option value="500000">500 000 kr</option>
            <option value="1000000">1 000 000 kr</option>
          </select>
        </div>
        <div>
          <label>Minst årsmodell</label>
          <select v-model="minYear">
            <option value="">Alla</option>
            <option value="1990">1990 och nyare</option>
            <option value="2000">2000 och nyare</option>
            <option value="2010">2010 och nyare</option>
            <option value="2015">2015 och nyare</option>
            <option value="2020">2020 och nyare</option>
          </select>
        </div>
      </div>

      <div class="car-grid" v-if="filteredCars.length">
        <article
          class="car-card"
          v-for="car in filteredCars"
          :key="car.id"
          :class="{
            'car-card--selected': selectedCar && selectedCar.id === car.id,
            'car-card--favorite': isFavorite(car)
          }"
        >
          <div class="car-image" @click="chooseCar(car)">
            <img :src="car.image" :alt="car.brand + ' ' + car.model">
            <div class="car-image-label">
              {{ car.brand }} {{ car.model }}
            </div>
          </div>

          <div class="car-body">
            <p class="car-title">
              {{ car.brand }} {{ car.model }} {{ car.year }}
            </p>
            <p class="car-price">
              {{ car.price.toLocaleString() }} kr
            </p>
            <p class="car-meta">
              {{ car.mileage }} mil, {{ car.fuel }}, {{ car.gear }}
            </p>

            <div class="car-actions">
              <button class="primary" @click="chooseCar(car)">Intresserad</button>
              <button
                class="favorite-inline"
                :class="{ active: isFavorite(car) }"
                @click.stop="toggleFavorite(car)"
              >
                <span v-if="isFavorite(car)">★ Favorit</span>
                <span v-else>☆ Spara favorit</span>
              </button>
            </div>
          </div>
        </article>
      </div>

      <p v-else>Inga bilar matchar filtret.</p>

      <div v-if="selectedCar" class="car-details">
        <h3>Mer information om vald bil</h3>
        <p class="car-details-title">
          {{ selectedCar.brand }} {{ selectedCar.model }} {{ selectedCar.year }}
        </p>
        <p>{{ selectedCar.description }}</p>
        <ul class="car-details-list">
          <li>Motor, {{ selectedCar.engine }}</li>
          <li>Drivmedel, {{ selectedCar.fuel }}</li>
          <li>Växellåda, {{ selectedCar.gear }}</li>
          <li>Körsträcka, {{ selectedCar.mileage }} mil</li>
        </ul>
        <p class="car-details-extra-title">Några detaljer</p>
        <ul class="car-details-list">
          <li v-for="(item, index) in selectedCar.extras" :key="index">
            {{ item }}
          </li>
        </ul>
      </div>

      <section ref="interestPanelRef" class="interest-panel">
        <h3>Intresseanmälan</h3>
        <p v-if="selectedCar">
          Vald bil, {{ selectedCar.brand }} {{ selectedCar.model }} {{ selectedCar.year }},
          {{ selectedCar.price.toLocaleString() }} kr
        </p>
        <p v-else>
          Välj en bil i listan för att göra en intresseanmälan.
        </p>

        <div v-if="error" class="error">{{ error }}</div>
        <div v-if="info" class="info">{{ info }}</div>

        <form class="interest-form" @submit.prevent="submitInterest">
          <div>
            <label>Namn</label>
            <input v-model="interest.name" type="text">
          </div>
          <div>
            <label>Epost</label>
            <input v-model="interest.email" type="email">
          </div>
          <div>
            <label>Telefon</label>
            <input v-model="interest.phone" type="tel">
          </div>
          <div class="full-width">
            <label>Meddelande</label>
            <textarea v-model="interest.message" rows="3"></textarea>
          </div>
          <div class="full-width">
            <button class="primary" type="submit">Skicka intresseanmälan</button>
          </div>
        </form>
      </section>

      <!-- FAVORIT SIDOPANEL - visas bara om det finns favoriter -->
      <aside v-if="showFavoritesPanel" class="favorites-side-panel">
        <div class="favorites-side-header">
          <h3>Favoritbilar</h3>
          <span>{{ favorites.length }} st</span>
        </div>

        <ul class="favorites-side-list">
          <li
            v-for="car in favorites"
            :key="car.id"
            class="favorites-side-item"
            @click="showFavoriteDetails(car)"
          >
            <img :src="car.image" :alt="car.brand + ' ' + car.model">

            <div class="favorites-side-text">
              <strong>{{ car.brand }} {{ car.model }}</strong>
              <span>{{ car.year }} • {{ car.price.toLocaleString() }} kr</span>
              <span style="display:block; color:#9ca3af; font-size:0.75rem;">
                {{ car.fuel }}, {{ car.gear }}
              </span>
            </div>

            <div class="favorites-side-actions" @click.stop>
              <label class="compare-checkbox">
                <input
                  type="checkbox"
                  v-model="compareSelectionIds"
                  :value="car.id"
                >
                Jämför
              </label>
              <button class="danger" @click="toggleFavorite(car)">Ta bort</button>
            </div>
          </li>
        </ul>

        <div v-if="activeFavoriteCar" class="favorites-detail">
          <strong>
            {{ activeFavoriteCar.brand }} {{ activeFavoriteCar.model }} {{ activeFavoriteCar.year }}
          </strong>
          <p style="margin-top:0.25rem;">
            {{ activeFavoriteCar.description }}
          </p>
        </div>

        <div class="favorites-side-footer">
          <span>Valda för jämförelse: {{ compareCars.length }} av 2</span>
          <button
            class="primary"
            :disabled="compareCars.length !== 2"
            @click="openCompare"
          >
            Jämför
          </button>
        </div>
      </aside>

      <!-- COMPARE MODAL -->
      <div v-if="compareModalVisible" class="compare-backdrop">
        <div class="compare-modal">
          <h3>Jämför bilar</h3>

          <table class="compare-table" v-if="compareCars.length === 2">
            <thead>
              <tr>
                <th>Egenskap</th>
                <th>{{ compareCars[0].brand }} {{ compareCars[0].model }}</th>
                <th>{{ compareCars[1].brand }} {{ compareCars[1].model }}</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th>Årsmodell</th>
                <td>{{ compareCars[0].year }}</td>
                <td>{{ compareCars[1].year }}</td>
              </tr>
              <tr>
                <th>Pris</th>
                <td>{{ compareCars[0].price.toLocaleString() }} kr</td>
                <td>{{ compareCars[1].price.toLocaleString() }} kr</td>
              </tr>
              <tr>
                <th>Körsträcka</th>
                <td>{{ compareCars[0].mileage }} mil</td>
                <td>{{ compareCars[1].mileage }} mil</td>
              </tr>
              <tr>
                <th>Drivmedel</th>
                <td>{{ compareCars[0].fuel }}</td>
                <td>{{ compareCars[1].fuel }}</td>
              </tr>
              <tr>
                <th>Växellåda</th>
                <td>{{ compareCars[0].gear }}</td>
                <td>{{ compareCars[1].gear }}</td>
              </tr>
              <tr>
                <th>Motor</th>
                <td>{{ compareCars[0].engine }}</td>
                <td>{{ compareCars[1].engine }}</td>
              </tr>
            </tbody>
          </table>

          <div style="text-align:right; margin-top:1rem;">
            <button class="secondary" @click="closeCompare">Stäng</button>
          </div>
        </div>
      </div>
    </section>
  `
};

window.CarsView = CarsView;
