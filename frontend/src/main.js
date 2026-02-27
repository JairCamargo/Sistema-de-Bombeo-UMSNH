import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import store from './store'
import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap-icons/font/bootstrap-icons.css'
import 'bootstrap/dist/js/bootstrap.bundle.min.js'
import 'chartjs-gauge'

const app = createApp(App)
app.use(router)
app.use(store)
app.mount('#app')

console.log('App initialized') // Debug log

export default {
    name: 'viewLogin',
    data() {
        return {
            username: '',
            password: '',
            error: null
        }
    },
    created() {
        console.log('Login component created') // Debug log
    },
    methods: {
        handleLogin() {
            console.log('Login attempt') // Debug log
            if (this.username === 'admin' && this.password === 'admin') {
                sessionStorage.clear()
                localStorage.clear()
                sessionStorage.setItem('isLoggedIn', 'true')
                sessionStorage.setItem('username', this.username)
                this.$router.push('/menu')
            } else {
                this.error = 'Usuario o contraseña incorrectos'
            }
        }
    }
}

// router/index.js
router.beforeEach((to, from, next) => {
    const isLoggedIn = sessionStorage.getItem('isLoggedIn') === 'true'

    if (to.path !== '/' && !isLoggedIn) {
        next('/')
    } else {
        next()
    }
})