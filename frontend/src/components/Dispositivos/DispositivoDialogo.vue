<template>
  <div class="modal fade" id="detalleDispositivo" tabindex="-1">
    <div class="modal-dialog">
      <div class="modal-content">
        <!-- Header -->
        <div class="modal-header border-0">
          <h5 class="section-title mb-0">{{ dispositivo.identifica.nombre }}</h5>
          <button type="button" class="btn-close" @click="handleClose"></button>
        </div>

        <!-- Body with horizontal layout -->
        <div class="modal-body">
          <!-- Sidebar Info -->
          <div class="device-info">
            <div class="status-indicator" :class="getStatusClass(dispositivo.opera.idEstatus)">
              <i class="bi bi-circle-fill"></i>
              {{ dispositivo.opera.estatus }}
            </div>
            
            <div class="info-item">
              <i class="bi bi-geo-alt-fill"></i>
              <div>
                <span class="label">Ubicación</span>
                <span class="value">{{ dispositivo.identifica.ubicacion }}</span>
              </div>
            </div>
            
            <div class="info-item">
              <i class="bi bi-hash"></i>
              <div>
                <span class="label">ID</span>
                <span class="value">{{ dispositivo.identifica.identificador }}</span>
              </div>
            </div>
          </div>

          <!-- Main Content -->
          <div class="parameters-grid">
            <div v-for="(param, key) in parametros" 
                 :key="key"
                 class="parameter-card"
                 :class="getStatusClass(dispositivo.opera[key].idEstatus)">
              <div class="param-header">
                <i :class="getParamIcon(key)"></i>
                <span class="param-name">{{param.nombre}}</span>
              </div>
              
              <div class="current-value">
                {{dispositivo.opera[key].valor.toFixed(2)}}
                <span class="unit">{{dispositivo.identifica[key].um}}</span>
              </div>
              
              <div class="reference-values">
                <div class="ref-min">Min: {{dispositivo.identifica[key].minimo}}</div>
                <div class="ref-max">Max: {{dispositivo.identifica[key].maximo}}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { Modal } from 'bootstrap'
import '@/assets/styles/dispositivoDialogo.css'

export default {
  name: 'DispositivoDialogo',
  props: {
    dispositivo: {
      type: Object,
      required: true
    }
  },
  data() {
    return {
      modal: null,
      parametros: {
        potencia: { nombre: 'Potencia' },
        voltaje: { nombre: 'Voltaje' },
        corriente: { nombre: 'Corriente' },
        caudal: { nombre: 'Caudal' }
      }
    }
  },
  mounted() {
    const modalElement = document.getElementById('detalleDispositivo')
    if (modalElement) {
      // Configurar el modal
      this.modal = new Modal(modalElement, {
        keyboard: true, // Habilitar ESC
        backdrop: true,
        focus: true
      })

      // Prevenir movimiento del modal
      modalElement.addEventListener('mouseenter', () => {
        modalElement.style.pointerEvents = 'all'
      })

      // Manejar cierre con ESC
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && this.modal._isShown) {
          this.handleClose()
        }
      })
    }
  },
  methods: {
    handleClose() {
      if (this.modal) {
        this.modal.hide()
        this.$emit('close')
      }
    },
    getEstadoTexto(estado) {
      return {
        1: 'Encendido',
        2: 'Apagado',
        3: 'Bloqueado'
      }[estado] || 'Desconocido'
    },
    getStatusClass(status) {
      return {
        'status-normal': status === 1,
        'status-warning': status === 2,
        'status-danger': status === 3
      }
    },
    getParamIcon(param) {
      return {
        potencia: 'bi bi-lightning-charge-fill text-warning',
        voltaje: 'bi bi-activity text-primary',
        corriente: 'bi bi-diagram-2 text-info',
        caudal: 'bi bi-droplet-fill text-success'
      }[param]
    }
  },
  beforeDestroy() {
    // Limpiar listeners
    document.removeEventListener('keydown', this.handleClose)
    if (this.modal) {
      this.modal.dispose()
    }
  }
}
</script>

<style>
.no-animation {
  transition: none !important;
  opacity: 1 !important;
}
</style>

