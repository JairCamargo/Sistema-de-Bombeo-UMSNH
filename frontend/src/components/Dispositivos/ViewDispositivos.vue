<template>
  <div class="card">
    <!-- Toolbar -->
    <div class="btn-toolbar p-3 bg-light border-bottom">
      <div class="btn-group me-2">
        <button type="button" 
                class="btn btn-outline-secondary" 
                @click="refresh"
                :disabled="loading">
          <i class="bi bi-arrow-clockwise"></i>
          Actualizar
        </button>
        <button type="button" 
                :class="['btn', nIntervId ? 'btn-outline-warning' : 'btn-outline-success']"
                @click="toggleMonitoring">
          <i :class="['bi', nIntervId ? 'bi-pause-fill' : 'bi-play-fill']"></i>
          {{ nIntervId ? 'Detener' : 'Iniciar' }} Monitoreo
        </button>
      </div>
      
      <div class="ms-auto" v-if="nIntervId">
        <span class="badge bg-success">
          <i class="bi bi-activity me-1"></i>
          Monitoreo Activo
        </span>
      </div>
    </div>

    <div class="card-body">
      <div class="row row-cols-1 row-cols-md-2 row-cols-xl-3 g-4">
        <Dispositivo 
          v-for="dispositivo in dispositivos" 
          :key="dispositivo.identifica.identificador"
          :dispositivo="dispositivo"
          @mostrarDetalle="mostrarDetalle"
        />
      </div>
    </div>

    <!-- Modal Component -->
    <div class="modal" id="detalleDispositivo" tabindex="-1">
      <div class="modal-dialog">
        <div class="modal-content" v-if="dispositivoSeleccionado">
          <div class="modal-header py-2">
            <h5 class="modal-title">{{dispositivoSeleccionado.identifica.nombre}}</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
          </div>
          
          <div class="modal-body p-2">
            <!-- Parameters Grid - Single Row -->
            <div class="parameters-grid">
              <div v-for="(param, key) in parametros" 
                   :key="key"
                   class="parameter-card"
                   :class="getStatusClass(getDispositivoActual.opera[key].idEstatus)">
                <div class="param-header">
                  <i :class="getParamIcon(key)"></i>
                  <span class="param-name">{{param.nombre}}</span>
                </div>
                
                <div class="param-value-container">
                  <div class="current-value">
                    {{getDispositivoActual.opera[key].valor.toFixed(1)}}
                    <small class="unit">{{getDispositivoActual.identifica[key].um}}</small>
                  </div>
                  
                  <div class="gauge-container">
                    <div class="gauge-background"></div>
                    <div class="gauge-fill" 
                         :id="'gauge-' + key"
                         :style="getGaugeStyle(getDispositivoActual.opera[key].valor, getDispositivoActual.identifica[key])">
                    </div>
                  </div>
                  
                  <div class="param-limits">
                    <span class="min">{{getDispositivoActual.identifica[key].minimo}}</span>
                    <span class="max">{{getDispositivoActual.identifica[key].maximo}}</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Chart Section -->
            <div class="chart-section mt-2">
              <canvas ref="realtimeChart"></canvas>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { Modal } from 'bootstrap'
import { Chart } from 'chart.js/auto'
import Dispositivo from './Dispositivo.vue'
import DSDispositivos from '@/servicios/dsDispositivos' // <--- IMPORTANTE
import '@/assets/styles/viewDispositivos.css'

export default {
  name: 'ViewDispositivos',
  components: { Dispositivo },
  data() {
    return {
      nIntervId: null,
      loading: false,
      dispositivoSeleccionado: null,
      modalInstance: null,
      dispositivoCache: null,
      parametros: {
        potencia: { nombre: 'Potencia' },
        voltaje: { nombre: 'Voltaje' },
        corriente: { nombre: 'Corriente' },
        caudal: { nombre: 'Caudal' }
      }
    }
  },
  computed: {
    dispositivos() {
      return this.$store.state.dispositivos
    },
    getDispositivoActual() {
      if (!this.dispositivoSeleccionado) return null
      return this.dispositivos.find(
        d => d.identifica.identificador === this.dispositivoSeleccionado.identifica.identificador
      ) || this.dispositivoSeleccionado
    }
  },
  mounted() {
    this.cargarTodosDispositivos() // <--- Carga al montar el componente

    const modalEl = document.getElementById('detalleDispositivo')
    modalEl.addEventListener('hidden.bs.modal', () => {
      this.dispositivoSeleccionado = null
      this.dispositivoCache = null
    })
  },
  methods: {
    mostrarDetalle(dispositivo) {
      this.dispositivoSeleccionado = dispositivo;
      if (!this.modalInstance) {
        const modalEl = document.getElementById('detalleDispositivo')
        this.modalInstance = new Modal(modalEl, {
          backdrop: 'static',
          keyboard: false
        })
        modalEl.classList.add('no-animation')
      }
      this.$nextTick(() => {
        this.modalInstance.show()
      })
    },
    getStatusClass(status) {
      return {
        'text-success': status === 1,
        'text-warning': status === 2,
        'text-danger': status === 3
      }
    },
    setDispositivo(dispositivo) {
      // Create a reference without stopping monitoring
      this.dispositivo = dispositivo
    },
    refresh() {
      this.dispositivos.forEach((item) => {
        let rangoL = 5
        let voltaje = this.calcularValorAleatorio(item.identifica.voltaje)
        let corriente = this.calcularValorAleatorio(item.identifica.corriente)
        let caudal = this.calcularValorAleatorio(item.identifica.caudal)
        let potencia = (voltaje * corriente) / 1000

        const ideVoltaje = this.calcularEstatus(voltaje, item.identifica.voltaje, rangoL)
        const ideCorriente = this.calcularEstatus(corriente, item.identifica.corriente, rangoL)
        const idePotencia = this.calcularEstatus(potencia, item.identifica.potencia, rangoL)
        const ideCaudal = this.calcularEstatus(caudal, item.identifica.caudal, rangoL)

        const idEstatus = this.calcularEstatusGeneral([idePotencia, ideVoltaje, ideCorriente, ideCaudal])
        const estatus = this.obtenerTextoEstatus(idEstatus)

        this.$store.commit('actualizarOperacion', {
          identificador: item.identifica.identificador,
          operacion: {
            potencia: { valor: potencia, idEstatus: idePotencia },
            voltaje: { valor: voltaje, idEstatus: ideVoltaje },
            corriente: { valor: corriente, idEstatus: ideCorriente },
            caudal: { valor: caudal, idEstatus: ideCaudal },
            idEstatus,
            estatus,
            fechaRegistro: new Date().toLocaleString()
          }
        })
      })
    },
    calcularValorAleatorio(param) {
      const desviacion = 0.05
      return param.minimo + (((param.maximo - param.minimo) + (param.nominal * desviacion)) * Math.random())
    },
    calcularEstatus(valor, param, rangoL) {
      if (valor < param.minimo || valor > param.maximo) return 3
      if (valor < (param.minimo + rangoL) || valor > (param.maximo - rangoL)) return 2
      return 1
    },
    calcularEstatusGeneral(estados) {
      const suma = estados.reduce((a, b) => a + b, 0)
      return suma < 6 ? 1 : (suma > 5 && suma < 10 ? 2 : 3)
    },
    obtenerTextoEstatus(idEstatus) {
      return {
        1: 'Operación Normal',
        2: 'Advertencia',
        3: 'Error'
      }[idEstatus]
    },
    start() {
      if (!this.nIntervId) {
        this.refresh()
        this.nIntervId = setInterval(() => this.refresh(), 2000)
      }
    },
    stop() {
      if (this.nIntervId) {
        clearInterval(this.nIntervId)
        this.nIntervId = null
      }
    },
    toggleMonitoring() {
      if (this.nIntervId) {
        this.stop()
      } else {
        this.start()
      }
    },
    getParamIcon(param) {
      return {
        potencia: 'bi bi-lightning-charge-fill text-warning',
        voltaje: 'bi bi-activity text-primary',
        corriente: 'bi bi-diagram-2 text-info',
        caudal: 'bi bi-droplet-fill text-success'
      }[param]
    },
    getProgressClass(status) {
      return {
        'bg-success': status === 1,
        'bg-warning': status === 2,
        'bg-danger': status === 3
      }
    },
    getProgressStyle(value, param) {
      const range = param.maximo - param.minimo
      const percentage = ((value - param.minimo) / range) * 100
      return `width: ${Math.min(Math.max(percentage, 0), 100)}%`
    },
    getGaugeStyle(value, param) {
      const range = param.maximo - param.minimo;
      const percentage = ((value - param.minimo) / range) * 100;
      const clampedPercentage = Math.min(Math.max(percentage, 0), 100);
      
      // Cambiar color basado en el valor
      let color;
      if (value < param.minimo || value > param.maximo) {
        color = 'linear-gradient(90deg, #dc3545, #ff4757)';
      } else if (value < param.minimo + range * 0.2 || value > param.maximo - range * 0.2) {
        color = 'linear-gradient(90deg, #ffc107, #ffb300)';
      } else {
        color = 'linear-gradient(90deg, #4361ee, #3f37c9)';
      }
      
      return {
        width: `${clampedPercentage}%`,
        background: color
      };
    },
    getNominalMarkerStyle(nominal, param) {
      const range = param.maximo - param.minimo;
      const percentage = ((nominal - param.minimo) / range) * 100;
      return {
        left: `${percentage}%`
      };
    },
    initChart() {
      const ctx = this.$refs.realtimeChart?.getContext('2d');
      if (!ctx) return;

      if (this.chart) {
        this.chart.destroy();
      }

      const data = Object.keys(this.parametros).map(key => ({
        nombre: this.parametros[key].nombre,
        actual: this.getDispositivoActual.opera[key].valor,
        nominal: this.getDispositivoActual.identifica[key].nominal,
        minimo: this.getDispositivoActual.identifica[key].minimo,
        maximo: this.getDispositivoActual.identifica[key].maximo
      }));

      this.chart = new Chart(ctx, {
        type: 'bar',
        data: {
          labels: data.map(d => d.nombre),
          datasets: [
            {
              label: 'Valor Actual',
              data: data.map(d => d.actual),
              backgroundColor: '#0d6efd80',
              borderColor: '#0d6efd',
              borderWidth: 2,
              order: 1
            },
            {
              label: 'Valor Nominal',
              data: data.map(d => d.nominal),
              borderColor: '#198754',
              borderWidth: 2,
              type: 'line',
              fill: false,
              order: 0
            },
            {
              label: 'Rango Permitido',
              data: data.map(d => ({
                min: d.minimo,
                max: d.maximo
              })),
              backgroundColor: 'rgba(255,193,7,0.2)',
              borderWidth: 0,
              type: 'bar',
              barPercentage: 0.5,
              order: 2
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          animation: {
            duration: 0
          },
          interaction: {
            mode: 'index',
            intersect: false
          },
          plugins: {
            legend: {
              position: 'top',
              labels: {
                usePointStyle: true,
                padding: 8,
                font: { 
                  size: 11,
                  family: "'Inter', system-ui, sans-serif"
                },
                boxWidth: 8,
                boxHeight: 8
              }
            },
            tooltip: {
              backgroundColor: 'rgba(255,255,255,0.98)',
              titleColor: '#495057',
              bodyColor: '#495057',
              borderColor: '#e9ecef',
              borderWidth: 1,
              padding: 8,
              bodyFont: {
                size: 11
              },
              titleFont: {
                size: 12,
                weight: '600'
              }
            }
          },
          scales: {
            x: {
              grid: {
                display: false
              },
              ticks: {
                font: {
                  size: 11
                }
              }
            },
            y: {
              grid: {
                color: '#f1f3f5',
                lineWidth: 1
              },
              ticks: {
                font: {
                  size: 11
                },
                padding: 6
              }
              }
            }
          }
        });
    },
    updateChart() {
      if (!this.chart) return;

      const data = Object.keys(this.parametros).map(key => ({
        nombre: this.parametros[key].nombre,
        actual: this.getDispositivoActual.opera[key].valor,
        nominal: this.getDispositivoActual.identifica[key].nominal,
        minimo: this.getDispositivoActual.identifica[key].minimo,
        maximo: this.getDispositivoActual.identifica[key].maximo
      }));

      this.chart.data.labels = data.map(d => d.nombre);
      this.chart.data.datasets[0].data = data.map(d => d.actual);
      this.chart.data.datasets[1].data = data.map(d => d.nominal);
      this.chart.data.datasets[2].data = data.map(d => ({
        min: d.minimo,
        max: d.maximo
      }));

      this.chart.update('none');
    },
    async cargarTodosDispositivos() {
      this.loading = true
      try {
        const dispositivosLocales = DSDispositivos.getLista()
        const response = await fetch('http://localhost:3000/dispositivos')
        const data = await response.json()
        let dispositivosBackend = []
        if (data.dispositivos) {
          dispositivosBackend = data.dispositivos.map(d => ({
            identifica: {
              identificador: d.id,
              nombre: d.nombre,
              ubicacion: d.ubicacion,
              coordenadas: d.coordenadas,
              potencia: d.potencia,
              voltaje: d.voltaje,
              corriente: d.corriente,
              caudal: d.caudal
            },
            opera: {
              potencia: { valor: Number(d.potencia.nominal), idEstatus: 1 },
              voltaje: { valor: Number(d.voltaje.nominal), idEstatus: 1 },
              corriente: { valor: Number(d.corriente.nominal), idEstatus: 1 },
              caudal: { valor: Number(d.caudal.nominal), idEstatus: 1 },
              idEstatus: 1,
              estatus: 'Operación Normal',
              fechaRegistro: d.registro_fecha || new Date().toLocaleString()
            },
            estado: d.estado ?? 1
          }))
        }
        // Unir y guardar en el store
        const todosDispositivos = [...dispositivosBackend, ...dispositivosLocales]
        this.$store.commit('setDispositivos', todosDispositivos)
      } catch (error) {
        console.error('Error al cargar dispositivos:', error)
      } finally {
        this.loading = false
      }
    }
  },
  watch: {
    dispositivoSeleccionado(newVal, oldVal) {
      if (newVal) {
        this.$nextTick(() => {
          this.initChart();
        });
      }
    },
    // Observar cambios en los dispositivos para actualizar el gráfico
    dispositivos: {
      handler() {
        if (this.dispositivoSeleccionado) {
          this.updateChart();
        }
      },
      deep: true
    },
    'getDispositivoActual.opera': {
      handler(newVal) {
        if (newVal) {
          this.$nextTick(() => {
            // Update chart
            this.updateChart();
            
            // Update gauge bars
            Object.keys(this.parametros).forEach(key => {
              const gaugeEl = document.querySelector(`#gauge-${key}`);
              if (gaugeEl) {
                const style = this.getGaugeStyle(
                  newVal[key].valor,
                  this.getDispositivoActual.identifica[key]
                );
                gaugeEl.style.width = style.width;
                gaugeEl.style.background = style.background;
              }
            });
          });
        }
      },
      deep: true
    }
  }
}
</script>

<style scoped>
.card {
  border: 1px solid #e9ecef;
  border-radius: 0.375rem;
  overflow: hidden;
}

.btn-toolbar {
  border-bottom: 1px solid #e9ecef;
}

.btn-group {
  margin-right: 0.5rem;
}

.badge {
  font-size: 0.875rem;
}

.parameters-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 1rem;
}

.parameter-card {
  background: white;
  border-radius: 15px;
  padding: 1.5rem;
  box-shadow: 0 4px 15px rgba(0,0,0,0.05);
  transition: transform 0.2s;
}

.parameter-card:hover {
  transform: translateY(-2px);
}

.param-header {
  display: flex;
  align-items: center;
  margin-bottom: 0.5rem;
}

.param-header i {
  font-size: 1.25rem;          /* Reduced from 1.5rem */
  margin-right: 0.5rem;
}

.param-name {
  font-weight: 500;
  font-size: 0.9rem;           /* Reduced from 1rem */
}

.param-value-container {
  position: relative;
  padding: 1rem 0;
}

.current-value {
  font-size: 1.75rem;          /* Reduced from 2rem */
  font-weight: 600;
  margin-bottom: 1rem;
  color: #2d3436;
  text-align: center;
}

.unit {
  font-size: 0.9rem;           /* Reduced from 1rem */
  color: #6c757d;
  margin-left: 0.25rem;
}

.gauge-container {
  position: relative;
  height: 8px;
  margin: 1rem 0;
  border-radius: 4px;
  overflow: hidden;
}

.gauge-background {
  position: absolute;
  width: 100%;
  height: 100%;
  background: #f1f3f5;
}

.gauge-fill {
  position: absolute;
  height: 100%;
  transition: all 0.3s ease-out;
  background: linear-gradient(90deg, #4361ee, #3f37c9);
}

.gauge-marker {
  position: absolute;
  width: 3px;
  height: 16px;
  background: #198754;
  top: 50%;
  transform: translateY(-50%);
  z-index: 2;
}

.param-limits {
  display: flex;
  justify-content: space-between;
  margin-top: 0.5rem;
  font-size: 0.85rem;
  color: #6c757d;
}

.nominal {
  color: #198754;
  font-weight: 500;
}

.charts-container {
  margin-top: 1.5rem;
}

.chart-section {
  background: #fff;
  border: 1px solid #e9ecef;
  border-radius: 0.375rem;
  padding: 1rem;
  margin-bottom: 1.5rem;
}

.chart-title {
  font-size: 1rem;             /* Reduced from 1.125rem */
  font-weight: 500;
  margin-bottom: 0.8rem;       /* Reduced from 1rem */
}

.modal-content {
  border-radius: 0.375rem;
}

.modal-header {
  border-bottom: 1px solid #e9ecef;
}

.modal-title {
  font-size: 1.1rem;           /* Reduced from 1.25rem */
  font-weight: 500;
}

.btn-close {
  font-size: 1.25rem;
}

.no-animation {
  transition: none !important;
}
</style>


