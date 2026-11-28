import { createRouter, createWebHistory } from 'vue-router'
import Login from './views/Login.vue'
import Dashboard from './views/Dashboard.vue'
import AnalysisView from './views/AnalysisView.vue'
import DataPage from './views/DataPage.vue'
import SettingsView from './views/SettingsView.vue'

const routes = [
  { path: '/login', component: Login, meta: { public: true } },
  { path: '/', component: Dashboard },
  { path: '/students', component: DataPage, props: { kind: 'students' } },
  { path: '/destinations', component: DataPage, props: { kind: 'destinations' } },
  { path: '/analysis', component: AnalysisView },
  { path: '/colleges', component: DataPage, props: { kind: 'colleges' } },
  { path: '/audit', component: DataPage, props: { kind: 'audit' } },
  { path: '/users', component: DataPage, props: { kind: 'users' } },
  { path: '/notices', component: DataPage, props: { kind: 'notices' } },
  { path: '/settings', component: SettingsView },
  { path: '/:pathMatch(.*)*', redirect: '/' }
]

const router = createRouter({ history: createWebHistory(), routes })

router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('employment-token')
  if (!to.meta.public && !token) {
    next({ path: '/login', query: to.fullPath === '/' ? {} : { redirect: to.fullPath } })
    return
  }
  next()
})

export default router
