<template>
  <div class="dashboard-layout">
    <!-- Sidebar -->
    <nav class="sidebar">
      <div class="text-center py-4">
        <img 
          src="/imagenes/systemWaterUMSNH.png" 
          alt="Logo" 
          class="sidebar-logo rounded-circle border border-4 border-light shadow-lg"
          @error="handleImageError"
        >
        <h5 class="text-white mt-3 mb-0">Sistema de Bombeo</h5>
      </div>
      
      <!-- User Profile Section -->
      <div class="user-profile">
        <i class="bi bi-person-circle fs-3"></i>
        <div class="username">{{ username }}</div>
        <div class="role">Administrador</div>
      </div>

      <hr class="border-light opacity-25 mx-3">
      
      <!-- Navigation -->
      <ul class="nav flex-column">
        <li class="nav-item">
          <router-link to="/menu" class="nav-link" exact>
            <i class="bi bi-speedometer2"></i>
            <span>Dashboard</span>
          </router-link>
        </li>
        <li class="nav-item">
          <router-link to="/menu/dispositivos" class="nav-link">
            <i class="bi bi-gear"></i>
            <span>Dispositivos</span>
          </router-link>
        </li>
        <li class="nav-item">
          <a href="#" class="nav-link" @click.prevent="showCrearBomba">
            <i class="bi bi-plus-circle"></i>
            <span>Agregar Bomba</span>
          </a>
        </li>
      </ul>

      <!-- Logout Button -->
      <div class="mt-auto p-3">
        <button class="btn btn-light w-100 d-flex align-items-center justify-content-center gap-2" @click="handleLogout">
          <i class="bi bi-box-arrow-right"></i>
          <span>Cerrar Sesión</span>
        </button>
      </div>
    </nav>

    <!-- Main Content -->
    <main class="main-content">
      <div class="container-fluid">
        <div class="d-flex justify-content-between align-items-center mb-4">
          <h1 class="h3 mb-0">{{ getPageTitle }}</h1>
          <div class="user-info">
            <span class="me-2">{{ username }}</span>
            <i class="bi bi-person-circle"></i>
          </div>
        </div>
        
        <!-- Dashboard Overview Cards -->
        <div class="row mb-4" v-if="$route.path === '/menu'">
          <div class="col-md-4">
            <div class="card">
              <div class="card-body">
                <div class="d-flex align-items-center justify-content-between">
                  <div>
                    <h5 class="card-title text-muted mb-2">Bombas Activas</h5>
                    <p class="h2 mb-0 text-success">{{ bombasActivas }}</p>
                  </div>
                  <div class="icon-circle bg-success bg-opacity-10">
                    <i class="bi bi-play-circle-fill fs-1 text-success"></i>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="col-md-4">
            <div class="card">
              <div class="card-body">
                <div class="d-flex align-items-center justify-content-between">
                  <div>
                    <h5 class="card-title text-muted mb-2">Bombas Inactivas</h5>
                    <p class="h2 mb-0 text-secondary">{{ bombasInactivas }}</p>
                  </div>
                  <div class="icon-circle bg-secondary bg-opacity-10">
                    <i class="bi bi-stop-circle-fill fs-1 text-secondary"></i>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="col-md-4">
            <div class="card">
              <div class="card-body">
                <div class="d-flex align-items-center justify-content-between">
                  <div>
                    <h5 class="card-title text-muted mb-2">Total de Bombas</h5>
                    <p class="h2 mb-0 text-primary">{{ totalBombas }}</p>
                  </div>
                  <div class="icon-circle bg-primary bg-opacity-10">
                    <i class="bi bi-water fs-1 text-primary"></i>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- Router View para contenido dinámico -->
        <router-view></router-view>
      </div>
    </main>

    <!-- Add Modal for Creating Pump -->
    <div class="modal fade" id="crearBombaModal" tabindex="-1">
      <div class="modal-dialog" style="max-width: 90% !important; width: 1600px !important;">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">Registrar Nueva Bomba</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body p-3">
            <crearBomba @bomba-creada="handleBombaCreada" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { Modal } from 'bootstrap'
import { mapState } from 'vuex'
import DSDispositivos from '@/servicios/dsDispositivos'
import crearBomba from '@/components/Bomba/crearBomba.vue'
import '@/assets/styles/menu.css'
import '@/assets/styles/modal-fixes.css'

export default {
  name: 'viewMenu',
  components: {
    crearBomba
  },
  data() {
    return {
      username: sessionStorage.getItem('username') || 'Usuario',
      dispositivos: [],
      modal: null
    }
  },
  watch: {
    '$route': {
      immediate: true,
      handler(to) {
        if (to.name === 'menu') {
          this.initializeData()
        }
      }
    }
  },
  methods: {
    async initializeData() {
      await this.$store.dispatch('inicializarDispositivos')
      this.dispositivos = DSDispositivos.getLista()
    },
    handleLogout() {
        // Limpiar sessionStorage
        sessionStorage.removeItem('isLoggedIn')
        sessionStorage.removeItem('username')
        
        // Redirigir a login
        this.$router.push('/').catch(() => {})
    },
    showCrearBomba() {
      this.modal.show()
    },
    handleBombaCreada(nuevaBomba) {
      console.log('Nueva bomba creada:', nuevaBomba)
      // Aquí puedes agregar la lógica para guardar la bomba
      this.modal.hide()
    },
    submitForm() {
      // Trigger form submission in crearBomba component
      document.querySelector('form').dispatchEvent(new Event('submit'))
    },
    handleImageError(e) {
      e.target.src = '/imagenes/default-logo.png' // Fallback image
    }
  },
  created() {
    this.initializeData()
  },
  mounted() {
    this.modal = new Modal(document.getElementById('crearBombaModal'), {
      backdrop: 'static',
      keyboard: false,
      focus: true
    })
    
    // Disable Bootstrap's modal animation
    document.querySelector('.modal').classList.add('no-animation')
  }
}
</script>

<style scoped>
</style>



