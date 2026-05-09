import { createRouter, createWebHistory } from 'vue-router'
import App from '../App.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/:pageName?', // Fanget opp sidenavnet fra URL (f.eks. /hjem)
      name: 'editor',
      component: App,
    },
  ],
})

export default router
