import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '../stores/user'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/Login.vue')
  },
  {
    path: '/student',
    component: () => import('../views/student/StudentLayout.vue'),
    meta: { role: 'student' },
    redirect: '/student/home',
    children: [
      { path: 'home', component: () => import('../views/student/Home.vue') },
      {
        path: 'five-report',
        component: () => import('../views/student/FiveReport.vue'),
        redirect: '/student/five-report/moral',
        children: [
          { path: 'moral', component: () => import('../views/student/report/MoralReport.vue') },
          { path: 'intellectual', component: () => import('../views/student/report/IntellectualReport.vue') },
          { path: 'physical', component: () => import('../views/student/report/PhysicalReport.vue') },
          { path: 'aesthetic', component: () => import('../views/student/report/AestheticReport.vue') },
          { path: 'labor', component: () => import('../views/student/report/LaborReport.vue') }
        ]
      },
      { path: 'art-works', component: () => import('../views/student/AllArtWorks.vue') },
      { path: 'my-works', component: () => import('../views/student/MyWorks.vue') },
      { path: 'credit-score', component: () => import('../views/student/CreditScore.vue') },
      { path: 'growth-profile', component: () => import('../views/student/GrowthProfile.vue') },
      { path: 'activity-square', component: () => import('../views/student/ActivitySquare.vue') },
      { path: 'smart-schedule', component: () => import('../views/student/SmartSchedule.vue') },
      { path: 'notifications', component: () => import('../views/student/Notifications.vue') },
      { path: 'profile', component: () => import('../views/student/Profile.vue') }
    ]
  },
  {
    path: '/teacher',
    component: () => import('../views/teacher/TeacherLayout.vue'),
    meta: { role: 'teacher' },
    redirect: '/teacher/class-management',
    children: [
      { path: 'class-management', component: () => import('../views/teacher/ClassManagement.vue') },
      { path: 'approval-tasks', component: () => import('../views/teacher/ApprovalTasks.vue') },
      { path: 'activity-publication', component: () => import('../views/teacher/ActivityPublication.vue') },
      { path: 'student-profile', component: () => import('../views/teacher/StudentProfile.vue') },
      { path: 'address-book', component: () => import('../views/teacher/AddressBook.vue') },
      { path: 'smart-schedule', component: () => import('../views/teacher/SmartSchedule.vue') },
      { path: 'data-dashboard', component: () => import('../views/teacher/DataDashboard.vue') },
      { path: 'notifications', component: () => import('../views/teacher/Notifications.vue') },
      { path: 'profile', component: () => import('../views/teacher/Profile.vue') },
      { path: 'activity-management', component: () => import('../views/teacher/ActivityManagement.vue') }
    ]
  },
  {
    path: '/admin',
    component: () => import('../views/admin/AdminLayout.vue'),
    meta: { role: 'admin' },
    redirect: '/admin/home',
    children: [
      { path: 'home', component: () => import('../views/admin/Home.vue') },
      { path: 'user-management', component: () => import('../views/admin/UserManagement.vue') },
      { path: 'system-settings', component: () => import('../views/admin/SystemSettings.vue') },
      { path: 'profile', component: () => import('../views/admin/Profile.vue') }
    ]
  },
  {
    path: '/',
    redirect: '/login'
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  const userStore = useUserStore()
  const token = userStore.token
  const role = userStore.userInfo?.role

  if (to.path !== '/login' && !token) {
    next('/login')
  } else if (to.meta.role && to.meta.role !== role) {
    if (role === 'student') next('/student')
    else if (role === 'teacher') next('/teacher')
    else if (role === 'admin') next('/admin')
    else next('/login')
  } else {
    next()
  }
})

export default router