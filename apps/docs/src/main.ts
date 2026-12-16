import { createApp } from 'vue';
import { createRouter, createWebHashHistory } from 'vue-router';
import App from './App.vue';
import Overview from './views/Overview.vue';
import Components from './views/Components.vue';
import Utilities from './views/Utilities.vue';
import '@aurorz/ui/style.css';
import './style.css';
import './start.css';
import './examples/utils/reference.css';
const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', component: Overview },
    { path: '/components/:name?', component: Components },
    { path: '/utils', component: Utilities },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
});
createApp(App).use(router).mount('#app');
