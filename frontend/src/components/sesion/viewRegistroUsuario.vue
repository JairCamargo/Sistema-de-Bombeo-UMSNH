<template>
  <div class="modal fade" id="registroModal" tabindex="-1" aria-labelledby="registroModalLabel" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title" id="registroModalLabel">Registro de Usuario</h5>
          <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
        </div>
        <div class="modal-body">
          <!-- Notificación de error -->
          <div v-if="error" class="alert alert-danger text-center mb-3" role="alert">
            {{ error }}
          </div>
          <!-- Notificación de éxito -->
          <div v-if="success" class="alert alert-success text-center mb-3" role="alert">
            {{ success }}
          </div>
          <form @submit.prevent="handleRegister">
            <!-- Nombre Input -->
            <div class="form-floating mb-3">
              <input 
                type="text" 
                id="nombre" 
                v-model="formData.nombre" 
                class="form-control" 
                placeholder="Nombre"
                required>
              <label for="nombre">Nombre Completo</label>
            </div>

            <!-- Username Input -->
            <div class="form-floating mb-3">
              <input 
                type="text" 
                id="username" 
                v-model="formData.username" 
                class="form-control" 
                placeholder="Usuario"
                required>
              <label for="username">Nombre de Usuario</label>
            </div>

            <!-- Password Input -->
            <div class="form-floating mb-3">
              <input 
                type="password" 
                id="password" 
                v-model="formData.password" 
                class="form-control"
                :class="{ 'is-valid': passwordsMatch && formData.password, 
                         'is-invalid': !passwordsMatch && formData.confirmPassword }" 
                placeholder="Contraseña"
                required>
              <label for="password">Contraseña</label>
            </div>

            <!-- Confirm Password Input -->
            <div class="form-floating mb-3">
              <input 
                type="password" 
                id="confirmPassword" 
                v-model="formData.confirmPassword" 
                class="form-control"
                :class="{ 'is-valid': passwordsMatch && formData.confirmPassword,
                         'is-invalid': !passwordsMatch && formData.confirmPassword }" 
                placeholder="Confirmar Contraseña"
                required>
              <label for="confirmPassword">Confirmar Contraseña</label>
              <div class="invalid-feedback">
                Las contraseñas no coinciden.
              </div>
            </div>

            <div class="d-grid gap-2">
              <button type="submit" class="btn btn-primary" :disabled="!passwordsMatch">
                Registrar Usuario
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import '@/assets/styles/registro.css'

export default {
  name: 'viewRegistroUsuario',
  data() {
    return {
      formData: {
        nombre: '',
        username: '',
        password: '',
        confirmPassword: ''
      },
      error: null,
      success: null
    }
  },
  mounted() {
    const modal = document.getElementById('registroModal')
    modal.addEventListener('hidden.bs.modal', this.resetForm)
  },
  beforeUnmount() {
    const modal = document.getElementById('registroModal')
    modal.removeEventListener('hidden.bs.modal', this.resetForm)
  },
  computed: {
    passwordsMatch() {
      return this.formData.password && 
             this.formData.confirmPassword && 
             this.formData.password === this.formData.confirmPassword;
    }
  },
  methods: {
    resetForm() {
      this.formData = {
        nombre: '',
        username: '',
        password: '',
        confirmPassword: ''
      }
      this.error = null
      this.success = null
      const inputs = document.querySelectorAll('.form-control')
      inputs.forEach(input => {
        input.classList.remove('is-valid', 'is-invalid')
      })
    },
    async handleRegister() {
      this.error = null
      this.success = null
      if (!this.passwordsMatch) {
        this.error = 'Las contraseñas no coinciden.'
        return
      }
      try {
        const response = await fetch('http://localhost:3000/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            nombre: this.formData.nombre,
            username: this.formData.username,
            password: this.formData.password
          })
        })
        const data = await response.json()
        if (!response.ok) {
          this.error = data.message || 'Error al registrar usuario'
          return
        }
        this.success = 'Usuario registrado exitosamente'
        // Cierra el modal después de un tiempo y redirige al login
        setTimeout(() => {
          const modal = bootstrap.Modal.getInstance(document.getElementById('registroModal'))
          if (modal) modal.hide()
          this.$router.push('/')
        }, 1500)
      } catch (error) {
        console.error('Error al registrar:', error)
        this.error = 'Error al registrar usuario'
      }
    }
  }
}
</script>

<style scoped>
@import '@/assets/styles/registro.css';
</style>