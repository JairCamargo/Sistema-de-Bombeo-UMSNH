import { createStore } from 'vuex'
import dsDispositivos from '@/servicios/dsDispositivos'

export default createStore({
    state: {
        dispositivos: [],
        loading: false,
        error: null
    },
    mutations: {
        setDispositivos(state, dispositivos) {
            state.dispositivos = dispositivos
        },
        setLoading(state, status) {
            state.loading = status
        },
        setError(state, error) {
            state.error = error
        },
        actualizarOperacion(state, { identificador, operacion }) {
            const dispositivo = state.dispositivos.find(
                d => d.identifica.identificador === identificador
            )
            if (dispositivo) {
                dispositivo.opera = operacion
            }
        },
        agregarBomba(state, bombaData) {
            state.dispositivos.push({
                identifica: {
                    identificador: Date.now(),
                    nombre: bombaData.nombre,
                    ubicacion: bombaData.ubicacion,
                    coordenadas: bombaData.coordenadas,
                    potencia: {
                        nominal: bombaData.voltaje_nominal * bombaData.corriente_nominal / 1000,
                        minimo: bombaData.voltaje_minimo * bombaData.corriente_minima / 1000,
                        maximo: bombaData.voltaje_maximo * bombaData.corriente_maxima / 1000,
                        um: 'KW'
                    },
                    voltaje: {
                        nominal: bombaData.voltaje_nominal,
                        minimo: bombaData.voltaje_minimo,
                        maximo: bombaData.voltaje_maximo,
                        um: 'Volts'
                    },
                    corriente: {
                        nominal: bombaData.corriente_nominal,
                        minimo: bombaData.corriente_minima,
                        maximo: bombaData.corriente_maxima,
                        um: 'Amperes'
                    },
                    caudal: {
                        nominal: bombaData.caudal_nominal,
                        minimo: bombaData.caudal_minimo,
                        maximo: bombaData.caudal_maximo,
                        um: 'L/s'
                    },
                    fechaRegistro: new Date().toLocaleString()
                },
                opera: {
                    potencia: { valor: 0, idEstatus: 1 },
                    voltaje: { valor: 0, idEstatus: 1 },
                    corriente: { valor: 0, idEstatus: 1 },
                    caudal: { valor: 0, idEstatus: 1 },
                    idEstatus: 1,
                    estatus: 'Operación Normal',
                    fechaRegistro: new Date().toLocaleString()
                },
                estado: 1
            })
        }
    },
    actions: {
        inicializarDispositivos({ commit }) {
            commit('setLoading', true)
            try {
                const dispositivos = dsDispositivos.getLista()
                commit('setDispositivos', dispositivos)
                return Promise.resolve(dispositivos)
            } catch (error) {
                commit('setError', error.message)
                return Promise.reject(error)
            } finally {
                commit('setLoading', false)
            }
        }
    },
    getters: {
        getDispositivos: state => state.dispositivos
    }
})