class DSDispositivos {
    getListaDataStore() {
            return []
        }
        /*
        Estos metodos implementan una capa de abstraccion entre el almacen de datos y la UI
        Sella a la data store local o a la API Rest.
        */
        // Data Store local 
    getLista() {
        return this.getListaDataStore()
    }

    init() {
        // Initialize if needed
        return this.getListaDataStore()
    }
}

export default new DSDispositivos()