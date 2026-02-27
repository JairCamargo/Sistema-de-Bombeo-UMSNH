<template>
  <div class="col">
    <div class="card h-100" :class="[getCardStatusClass(dispositivo.opera.idEstatus), getBgStatusClass(dispositivo.opera.idEstatus)]">
      <div class="card-header">
        <h5 class="card-title mb-0">{{dispositivo.identifica.nombre}}</h5>
      </div>
      <div class="card-body">
        <div class="small text-muted mb-3">
          <i class="bi bi-geo-alt"></i> {{dispositivo.identifica.ubicacion}}
        </div>
        <div class="small text-muted mb-3">
          <i class="bi bi-pin-map"></i> {{dispositivo.identifica.coordenadas}}
        </div>
        <div class="parameter-grid">
          <div v-for="(param, key) in parametros" 
               :key="key"
               class="parameter-item"
               :class="getValueStatusClass(dispositivo.opera[key].idEstatus)">
            <div class="parameter-label">{{param.nombre}}</div>
            <div class="parameter-value">
              {{dispositivo.opera[key].valor.toFixed(2)}} {{dispositivo.identifica[key].um}}
            </div>
          </div>
        </div>
      </div>
      
      <div class="card-footer">
        <div class="d-flex justify-content-between align-items-center">
          <div :class="getStatusBadgeClass(dispositivo.opera.idEstatus)">
            {{ dispositivo.opera.estatus }}
          </div>
          <button type="button" 
                  class="btn-custom" 
                  @click="$emit('mostrarDetalle', dispositivo)">
            <i class="bi bi-graph-up me-1"></i>
            Ver detalle
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import '@/assets/styles/dispositivo.css'

export default {
  name: 'Dispositivo',
  props: {
    dispositivo: {
      type: Object,
      required: true
    }
  },
  data() {
    return {
      parametros: {
        potencia: { nombre: 'Potencia' },
        voltaje: { nombre: 'Voltaje' },
        corriente: { nombre: 'Corriente' },
        caudal: { nombre: 'Caudal' }
      }
    }
  },
  methods: {
    getCardStatusClass(status) {
      return {
        'border-success': status === 1,
        'border-warning': status === 2,
        'border-danger': status === 3
      }
    },
    getBgStatusClass(status) {
      return {
        'bg-success-subtle': status === 1,
        'bg-warning-subtle': status === 2,
        'bg-danger-subtle': status === 3
      }
    },
    getValueStatusClass(status) {
      return {
        'status-normal': status === 1,
        'status-warning': status === 2,
        'status-danger': status === 3
      }
    },
    getStatusBadgeClass(status) {
      return {
        'badge bg-success': status === 1,
        'badge bg-warning': status === 2,
        'badge bg-danger': status === 3
      }
    }
  }
}
</script>

<style scoped>
/* Override any problematic transitions */
.card {
  transition: none !important;
}
.card:hover {
  transform: none !important;
}
</style>

