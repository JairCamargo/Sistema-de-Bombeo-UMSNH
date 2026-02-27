<template>
  <div class="login-container container-fluid">
    <div class="row vh-100 align-items-start justify-content-center pt-3">
      <div class="col-11 col-sm-9 col-md-6 col-lg-4 col-xl-3">
        <!-- Logo - Increased size -->
        <div class="text-center mb-4">
          <img src="/imagenes/systemWaterUMSNH.png" 
               alt="UMSNH Logo" 
               class="main-logo rounded-circle border border-4 shadow-lg"
               @error="handleImageError">
        </div>

        <!-- Login Card - Optimized size -->
        <div class="card login-card p-3 shadow-lg">
          <h2 class="text-center mb-3 fs-4">Sistema de Bombeo de Agua UMSNH</h2>
          
          <!-- Notificación de error -->
          <div v-if="error" class="alert alert-danger text-center mb-3" role="alert">
            {{ error }}
          </div>

          <form @submit.prevent="handleLogin">
            <!-- Username Input -->
            <div class="form-floating mb-3">
              <input 
                type="text" 
                id="username" 
                v-model="formData.username" 
                class="form-control" 
                placeholder="Usuario"
                required>
              <label for="username">Usuario</label>
            </div>

            <!-- Password Input -->
            <div class="form-floating mb-3">
              <input 
                type="password" 
                id="password" 
                v-model="formData.password" 
                class="form-control" 
                placeholder="Contraseña"
                required>
              <label for="password">Contraseña</label>
            </div>

            <!-- Login Button -->
            <button type="submit" class="btn btn-primary w-100 py-2 mb-3 fw-bold">
              Iniciar Sesión
            </button>

            <!-- Register Link -->
            <p class="text-center mb-0 small">
              ¿No tienes una cuenta? 
              <a href="#" class="fw-bold" data-bs-toggle="modal" data-bs-target="#registroModal">
                Regístrate aquí
              </a>
            </p>
          </form>
        </div>
      </div>
    </div>

    <!-- Include the registration modal -->
    <viewRegistroUsuario />

    <!-- Copyright Footer -->
    <footer class="copyright-footer text-center">
      <div class="footer-logo mb-2">
        <img src="/imagenes/escudo_fie.png" 
             alt="UMSNH Logo" 
             class="img-fluid"
             style="height: 70px;">
      </div>
      <p class="mb-0">
        © 2025 Jair Agustin Camargo Ornelas.
      </p>
    </footer>
  </div>
</template>
<script>
import viewRegistroUsuario from './viewRegistroUsuario.vue'
import '@/assets/styles/login.css'

export default {
  name: 'viewLogin',
  components: {
    viewRegistroUsuario
  },
  data() {
    return {
      formData: {
        username: '',
        password: ''
      },
      error: null
    }
  },
  methods: {
    handleImageError(e) {
      console.error('Image failed to load:', e);
      e.target.src = 'https://via.placeholder.com/140';
    },
    async handleLogin() {
      this.error = null; // Limpia el error anterior
      try {
        const response = await fetch('http://localhost:3000/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(this.formData)
        });
        if (!response.ok) {
          this.error = 'Usuario o contraseña incorrectos';
          return;
        }
        const data = await response.json();
        // Guarda el token y usuario en sessionStorage
        sessionStorage.setItem('token', data.token);
        sessionStorage.setItem('username', data.user.nombre || 'Usuario');
        sessionStorage.setItem('isLoggedIn', 'true');
        await this.$router.push('/menu');
      } catch (error) {
        console.error('Error during login:', error);
        this.error = 'Error al intentar iniciar sesión';
      }
    }
  }
}
</script>

<!-- Express.js backend code (for reference, not to be included in the Vue file)
app.post('/api/login', async(req, res) => {
    const { username, password } = req.body;
    if (!username || !password) {
        return res.status(400).json({ message: 'Usuario y contraseña requeridos' });
    }
    // ...resto del código...
});
-->



