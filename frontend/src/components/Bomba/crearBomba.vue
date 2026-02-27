<template>
  <form @submit.prevent="handleSubmit" class="registro-form compact-form">
    <!-- Toast de éxito -->
    <div class="toast-container position-fixed top-0 end-0 p-3">
      <div id="successToast" class="toast align-items-center text-white bg-success border-0">
        <div class="d-flex">
          <div class="toast-body">
            <i class="bi bi-check-circle me-2"></i>
            Bomba registrada exitosamente
          </div>
        </div>
      </div>
    </div>

    <!-- Información básica en una sola fila -->
    <div class="basic-info">
      <div class="form-group">
        <label class="form-label">
          <i class="bi bi-pump"></i> Nombre
        </label>
        <input 
          v-model="bombaData.nombre" 
          type="text" 
          class="form-control"
          required
          placeholder="Ej: Bomba Principal Biblioteca"
        >
      </div>
      <div class="form-group">
        <label class="form-label">
          <i class="bi bi-geo-alt-fill"></i> Ubicación
        </label>
        <input 
          v-model="bombaData.ubicacion" 
          type="text" 
          class="form-control"
          required
          placeholder="Ej: Edificio B, Sótano"
        >
      </div>
      <div class="form-group">
        <label class="form-label">
          <i class="bi bi-pin-map-fill"></i> Coordenadas
        </label>
        <div class="input-group">
          <input 
            v-model="bombaData.coordenadas" 
            type="text" 
            class="form-control"
            placeholder="19.690388, -101.202051"
            required
          >
          <button type="button" class="btn btn-secondary btn-sm" @click="obtenerCoordenadas">
            <i class="bi bi-geo-alt"></i>
          </button>
        </div>
      </div>
    </div>

    <!-- Parámetros de operación -->
    <div class="parametros-section compact-section">
      <!-- Potencia -->
      <div class="param-group compact-param">
        <h5 class="param-title compact-title">
          <i class="bi bi-lightning-charge-fill"></i> Potencia
        </h5>
        <div class="row g-2">
          <div class="col-md-4">
            <label class="form-label compact-label text-muted">Nominal (KW)</label>
            <input 
              v-model.number="bombaData.potencia_nominal"
              type="number" 
              class="form-control compact-input"
              required
              min="0"
              step="0.001"
              placeholder="7.200"
            >
          </div>
          <div class="col-md-4">
            <label class="form-label compact-label text-muted">Mínimo (KW)</label>
            <input 
              v-model.number="bombaData.potencia_minimo"
              type="number" 
              class="form-control compact-input"
              required
              min="0"
              step="0.001"
              placeholder="6.800"
            >
          </div>
          <div class="col-md-4">
            <label class="form-label compact-label text-muted">Máximo (KW)</label>
            <input 
              v-model.number="bombaData.potencia_maximo"
              type="number" 
              class="form-control compact-input"
              required
              min="0"
              step="0.001"
              placeholder="7.600"
            >
          </div>
        </div>
      </div>

      <!-- Voltaje -->
      <div class="param-group compact-param">
        <h5 class="param-title compact-title">
          <i class="bi bi-lightning-charge-fill"></i> Voltaje
        </h5>
        <div class="row g-2">
          <div class="col-md-4">
            <label class="form-label compact-label text-muted">Nominal (V)</label>
            <input 
              v-model.number="bombaData.voltaje_nominal"
              type="number" 
              class="form-control compact-input"
              required
              min="0"
              placeholder="220.000"
            >
          </div>
          <div class="col-md-4">
            <label class="form-label compact-label text-muted">Mínimo (V)</label>
            <input 
              v-model.number="bombaData.voltaje_minimo"
              type="number" 
              class="form-control compact-input"
              required
              min="0"
              placeholder="200.000"
            >
          </div>
          <div class="col-md-4">
            <label class="form-label compact-label text-muted">Máximo (V)</label>
            <input 
              v-model.number="bombaData.voltaje_maximo"
              type="number" 
              class="form-control compact-input"
              required
              min="0"
              placeholder="240.000"
            >
          </div>
        </div>
      </div>

      <!-- Corriente -->
      <div class="param-group compact-param">
        <h5 class="param-title compact-title">
          <i class="bi bi-activity"></i> Corriente
        </h5>
        <div class="row g-2">
          <div class="col-md-4">
            <label class="form-label compact-label text-muted">Nominal (A)</label>
            <input 
              v-model.number="bombaData.corriente_nominal"
              type="number" 
              class="form-control compact-input"
              required
              min="0"
              placeholder="32.700"
            >
          </div>
          <div class="col-md-4">
            <label class="form-label compact-label text-muted">Mínimo (A)</label>
            <input 
              v-model.number="bombaData.corriente_minima"
              type="number" 
              class="form-control compact-input"
              required
              min="0"
              placeholder="30.900"
            >
          </div>
          <div class="col-md-4">
            <label class="form-label compact-label text-muted">Máximo (A)</label>
            <input 
              v-model.number="bombaData.corriente_maxima"
              type="number" 
              class="form-control compact-input"
              required
              min="0"
              placeholder="34.500"
            >
          </div>
        </div>
      </div>

      <!-- Caudal -->
      <div class="param-group compact-param">
        <h5 class="param-title compact-title">
          <i class="bi bi-water"></i> Caudal
        </h5>
        <div class="row g-2">
          <div class="col-md-4">
            <label class="form-label compact-label text-muted">Nominal (m³/min)</label>
            <input 
              v-model.number="bombaData.caudal_nominal"
              type="number" 
              class="form-control compact-input"
              required
              min="0"
              step="0.001"
              placeholder="1.200"
            >
          </div>
          <div class="col-md-4">
            <label class="form-label compact-label text-muted">Mínimo (m³/min)</label>
            <input 
              v-model.number="bombaData.caudal_minimo"
              type="number" 
              class="form-control compact-input"
              required
              min="0"
              step="0.001"
              placeholder="1.000"
            >
          </div>
          <div class="col-md-4">
            <label class="form-label compact-label text-muted">Máximo (m³/min)</label>
            <input 
              v-model.number="bombaData.caudal_maximo"
              type="number" 
              class="form-control compact-input"
              required
              min="0"
              step="0.001"
              placeholder="1.400"
            >
          </div>
        </div>
      </div>
    </div>

    <button 
      type="submit" 
      class="btn btn-primary w-100 compact-btn"
      :disabled="processing"
    >
      {{ processing ? 'Registrando...' : 'Registrar Bomba' }}
    </button>
  </form>
</template>

<script>
import { Toast } from 'bootstrap'

export default {
  name: 'crearBomba',
  data() {
    return {
      bombaData: {
        nombre: '',
        ubicacion: '',
        coordenadas: '',
        potencia_nominal: null,
        potencia_minimo: null,
        potencia_maximo: null,
        voltaje_nominal: null,
        voltaje_minimo: null,
        voltaje_maximo: null,
        corriente_nominal: null,
        corriente_minima: null,
        corriente_maxima: null,
        caudal_nominal: null,
        caudal_minimo: null,
        caudal_maximo: null
      },
      processing: false,
      toast: null
    }
  },
  mounted() {
    this.toast = new Toast(document.getElementById('successToast'))
  },
  methods: {
    async handleSubmit() {
      if (!this.validarDatos()) {
        return;
      }

      try {
        this.processing = true;

        const payload = {
          nombre: this.bombaData.nombre,
          ubicacion: this.bombaData.ubicacion,
          coordenadas: this.bombaData.coordenadas,
          potencia: {
            nominal: parseFloat(this.bombaData.potencia_nominal).toFixed(3),
            minimo: parseFloat(this.bombaData.potencia_minimo).toFixed(3),
            maximo: parseFloat(this.bombaData.potencia_maximo).toFixed(3),
            um: "KW"
          },
          voltaje: {
            nominal: parseFloat(this.bombaData.voltaje_nominal).toFixed(3),
            minimo: parseFloat(this.bombaData.voltaje_minimo).toFixed(3),
            maximo: parseFloat(this.bombaData.voltaje_maximo).toFixed(3),
            um: "Volts"
          },
          corriente: {
            nominal: parseFloat(this.bombaData.corriente_nominal).toFixed(3),
            minimo: parseFloat(this.bombaData.corriente_minima).toFixed(3),
            maximo: parseFloat(this.bombaData.corriente_maxima).toFixed(3),
            um: "Amperes"
          },
          caudal: {
            nominal: parseFloat(this.bombaData.caudal_nominal).toFixed(3),
            minimo: parseFloat(this.bombaData.caudal_minimo).toFixed(3),
            maximo: parseFloat(this.bombaData.caudal_maximo).toFixed(3),
            um: "m3/minuto"
          }
        };

        const response = await fetch('http://localhost:3000/dispositivos', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(payload)
        });

        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.message || 'Error al registrar la bomba');
        }

        this.toast.show();
        this.resetForm();

      } catch (err) {
        alert(err.message);
      } finally {
        this.processing = false;
      }
    },

    validarDatos() {
      const campos = [
        'nombre',
        'ubicacion',
        'coordenadas',
        'potencia_nominal',
        'potencia_minimo',
        'potencia_maximo',
        'voltaje_nominal',
        'voltaje_minimo',
        'voltaje_maximo',
        'corriente_nominal',
        'corriente_minima',
        'corriente_maxima',
        'caudal_nominal',
        'caudal_minimo',
        'caudal_maximo'
      ];

      for (const campo of campos) {
        if (!this.bombaData[campo]) {
          alert(`El campo ${campo} es obligatorio`);
          return false;
        }
      }
      return true;
    },

    resetForm() {
      this.bombaData = {
        nombre: '',
        ubicacion: '',
        coordenadas: '',
        potencia_nominal: null,
        potencia_minimo: null,
        potencia_maximo: null,
        voltaje_nominal: null,
        voltaje_minimo: null,
        voltaje_maximo: null,
        corriente_nominal: null,
        corriente_minima: null,
        corriente_maxima: null,
        caudal_nominal: null,
        caudal_minimo: null,
        caudal_maximo: null
      };
    },

    async obtenerCoordenadas() {
      try {
        if (!navigator.geolocation) {
          alert('Geolocalización no está soportada por este navegador.');
          return;
        }
        navigator.geolocation.getCurrentPosition(
          (position) => {
            this.bombaData.coordenadas = `${position.coords.latitude}, ${position.coords.longitude}`;
          },
          () => {
            alert('No se pudo obtener la ubicación actual. Por favor, ingrese las coordenadas manualmente.');
          }
        );
      } catch {
        alert('No se pudo obtener la ubicación actual. Por favor, ingrese las coordenadas manualmente.');
      }
    }
  }
}
</script>

<style scoped>
.compact-form {
  max-width: 800px;
  padding: 0.7rem 0.7rem 0.5rem 0.7rem;
  font-size: 1.09rem;
  gap: 0.3rem;
}
.basic-info {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 0.3rem;
}
.form-group {
  flex: 1 1 calc(33.333% - 0.5rem);
  min-width: 250px;
}
.form-label {
  font-size: 1.08rem;
  margin-bottom: 0.08rem;
}
.compact-input,
.compact-input-group input {
  padding: 0.25rem 0.5rem;
  font-size: 1.09rem;
  border-radius: 4px;
}
.input-group {
  display: flex;
  align-items: stretch;
}
.input-group .form-control {
  flex: 1;
}
.parametros-section {
  margin-bottom: 0.2rem;
}
.param-group {
  padding: 0.5rem;
  margin-bottom: 0.5rem;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
}
.param-title {
  font-size: 1.03rem;
  margin-bottom: 0.15rem;
}
.compact-btn {
  margin-top: 0.3rem;
  padding: 0.4rem 0;
  font-size: 1.09rem;
}
.row.g-2 > .col-md-4 {
  padding-right: 0.5rem;
  padding-left: 0.5rem;
}
</style>

