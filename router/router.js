const { createRouter, createWebHashHistory } = VueRouter;
const { createApp, onMounted } = Vue;

const routes = [
  { path: "/", component: HomeView },
  { path: "/boka", component: BookServiceView },
  { path: "/bilar", component: CarsView },
  { path: "/bokningar", component: BookingsView },
  { path: "/om-oss", component: AboutView }
];

const router = createRouter({
  history: createWebHashHistory(),
  routes
});

const app = createApp({
  setup() {
    onMounted(() => {
      if (bookingStore && typeof bookingStore.load === "function") {
        bookingStore.load();
      }
    });
  }
});

app.use(router);
app.mount("#app");

window.app = app;
window.router = router;
