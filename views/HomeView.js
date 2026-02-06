const HomeView = {
  setup() {
    const { computed } = Vue;

    const upcoming = computed(
      () => bookingStore.bookings.filter(b => b.status === "bokad").length
    );

    return { upcoming };
  },

  template: `
    <section>
      <h2>Välkommen</h2>
      <p>Boka service, däckbyte och mycket mer.</p>
      <p>Du har just nu {{ upcoming }} kommande bokningar.</p>
    </section>
  `
};

window.HomeView = HomeView;
