import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    component: () => import('../views/GameView.vue'),
    path: '/',
    children: [
      { path: '', name: 'home', component: () => import('../views/GameView.vue'), meta: { screen: 'home' } },
      { path: 'nickname', name: 'nickname', component: () => import('../views/GameView.vue'), meta: { screen: 'nickname' } },
      { path: 'welcome', name: 'welcome', component: () => import('../views/GameView.vue'), meta: { screen: 'welcome' } },
      { path: 'kingdoms', name: 'kingdom-selection', component: () => import('../views/GameView.vue'), meta: { screen: 'complete' } },
      { path: 'kingdoms/sweet', name: 'sweet-kingdom', component: () => import('../views/GameView.vue'), meta: { screen: 'sweet-kingdom' } },
      { path: 'kingdoms/salty', name: 'salty-kingdom', component: () => import('../views/GameView.vue'), meta: { screen: 'salty-kingdom' } },
      {
        path: 'landmarks/castle',
        name: 'landmark-castle',
        component: () => import('../views/CastleView.vue'),
        meta: {
          screen: 'landmark',
          returnRoute: 'sweet-kingdom',
        },
      },
      {
        path: 'landmarks/temple',
        name: 'landmark-temple',
        component: () => import('../views/TempleView.vue'),
        meta: {
          screen: 'landmark',
          returnRoute: 'sweet-kingdom',
        },
      },
      {
        path: 'landmarks/lake',
        name: 'landmark-lake',
        component: () => import('../views/LakeView.vue'),
        meta: {
          screen: 'landmark',
          returnRoute: 'salty-kingdom',
        },
      },
      {
        path: 'landmarks/bar',
        name: 'landmark-bar',
        component: () => import('../views/BarView.vue'),
        meta: {
          screen: 'landmark',
          returnRoute: 'salty-kingdom',
        },
      },
      { path: 'finished', name: 'finished', component: () => import('../views/GameView.vue'), meta: { screen: 'finished' } },
    ],
  },
  { path: '/:pathMatch(.*)*', redirect: { name: 'home' } },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

export default router
