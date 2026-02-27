import { createRouter, createWebHistory } from 'vue-router'
import viewLogin from '../components/sesion/viewLogin.vue'
import viewMenu from '../components/principal/viewMenu.vue'
import ViewDispositivos from '@/components/Dispositivos/ViewDispositivos.vue'
import store from '../store'

// Definición de rutas
const routes = [{
        path: '/',
        name: 'Login',
        component: viewLogin,
        meta: {
            requiresAuth: false
        }
    },
    {
        path: '/menu',
        name: 'Menu',
        component: viewMenu,
        meta: {
            requiresAuth: true
        },
        children: [{
            path: 'dispositivos', // Será accesible como /menu/dispositivos
            name: 'Dispositivos',
            component: ViewDispositivos
        }]
    },
    {
        path: '/:pathMatch(.*)*',
        redirect: '/'
    }
]

// Crear instancia del enrutador
const router = createRouter({
    history: createWebHistory(),
    routes
})

// Agregar guardia de navegación para proteger rutas
router.beforeEach((to, from, next) => {
    const isAuthenticated = sessionStorage.getItem('isLoggedIn') === 'true'

    // Si intenta acceder a login estando autenticado, redirigir a menu
    if (to.path === '/' && isAuthenticated) {
        next('/menu')
        return
    }

    // Si requiere auth y no está autenticado, redirigir a login
    if (to.meta.requiresAuth && !isAuthenticated) {
        next('/')
        return
    }
    if (to.matched.some(record => record.meta.requiresAuth)) {
        if (!sessionStorage.getItem('username')) {
            next('/login')
        } else {
            store.dispatch('inicializarDispositivos')
            next()
        }
    } else {
        next()
    }
})

export default router