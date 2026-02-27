import express from 'express';
import pkg from 'pg';
const { Pool } = pkg;
import jwt from 'jsonwebtoken';
import cors from 'cors';
import bcrypt from 'bcrypt';

const app = express();
const PORT = 3000;

// Configuración de conexión a PostgreSQL
const pool = new Pool({
    user: 'adminuno',
    host: 'localhost',
    database: 'simulacion',
    password: 'pwod.2025',
    port: 5432,
});

// Middlewares
app.use(express.json());
app.use(cors());

// Endpoint de prueba
app.get('/', (req, res) => {
    res.send('¡Hola desde Express!');
});

// LOGIN: compara usando bcrypt
app.post('/login', async(req, res) => {
    const { username, password } = req.body;
    if (!username || !password) {
        return res.status(400).json({ message: 'Usuario y contraseña requeridos' });
    }
    try {
        const result = await pool.query(
            'SELECT * FROM seguridad.usuarios WHERE username = $1', [username]
        );
        if (result.rows.length === 0) {
            return res.status(401).json({ message: 'Usuario no encontrado' });
        }
        const user = result.rows[0];
        // Compara la contraseña encriptada
        const match = await bcrypt.compare(password, user.password);
        if (!match) {
            return res.status(401).json({ message: 'Contraseña incorrecta' });
        }
        const jwtSecret = process.env.JWT_SECRET || 'secreto_super_seguro';
        const token = jwt.sign({ id: user.id, username: user.username, roles: user.roles },
            jwtSecret, { expiresIn: '2h' }
        );
        res.json({ token, user: { id: user.id, nombre: user.nombre, roles: user.roles } });
    } catch (err) {
        res.status(500).json({ message: 'Error en el servidor', error: err.message });
    }
});

// REGISTER: encripta antes de guardar
app.post('/register', async(req, res) => {
    const { nombre, username, password } = req.body;
    if (!nombre || !username || !password) {
        return res.status(400).json({ message: 'Todos los campos son obligatorios' });
    }
    try {
        const exists = await pool.query(
            'SELECT id FROM seguridad.usuarios WHERE username = $1', [username]
        );
        if (exists.rows.length > 0) {
            return res.status(409).json({ message: 'El nombre de usuario ya existe' });
        }
        const nombreExists = await pool.query(
            'SELECT id FROM seguridad.usuarios WHERE nombre = $1', [nombre]
        );
        if (nombreExists.rows.length > 0) {
            return res.status(409).json({ message: 'El nombre ya está registrado' });
        }
        // ENCRIPTA LA CONTRASEÑA ANTES DE GUARDAR
        const hash = await bcrypt.hash(password, 10);
        const result = await pool.query(
            'INSERT INTO seguridad.usuarios (nombre, username, password, roles) VALUES ($1, $2, $3, $4) RETURNING id, nombre, username, roles', [nombre, username, hash, [1, 2]]
        );
        res.status(201).json({ user: result.rows[0] });
    } catch (err) {
        console.error('Error al registrar usuario:', err);
        if (err.code === '23505') {
            return res.status(409).json({ message: 'El nombre o usuario ya está registrado' });
        }
        res.status(500).json({ message: 'Error al registrar usuario', error: err.message });
    }
});

// Endpoint para crear dispositivos
app.post('/dispositivos', async(req, res) => {
    const { nombre, ubicacion, coordenadas, potencia, voltaje, corriente, caudal } = req.body;

    try {
        // Verifica que todos los campos necesarios estén presentes
        if (!nombre || !ubicacion || !coordenadas || !potencia || !voltaje || !corriente || !caudal) {
            return res.status(400).json({ message: 'Todos los campos son obligatorios' });
        }

        const result = await pool.query(
            `INSERT INTO sistemas.dispositivos 
            (nombre, ubicacion, coordenadas, potencia, voltaje, corriente, caudal, estado) 
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8) 
            RETURNING *`, [
                nombre,
                ubicacion,
                coordenadas,
                JSON.stringify(potencia),
                JSON.stringify(voltaje),
                JSON.stringify(corriente),
                JSON.stringify(caudal),
                1 // estado por defecto
            ]
        );

        res.status(201).json({
            message: 'Dispositivo creado exitosamente',
            dispositivo: result.rows[0]
        });

    } catch (err) {
        console.error('Error al crear dispositivo:', err);
        res.status(500).json({
            message: 'Error al crear dispositivo',
            error: err.message
        });
    }
});

// Endpoint para obtener todos los dispositivos
app.get('/dispositivos', async(req, res) => {
    try {
        const result = await pool.query('SELECT * FROM sistemas.dispositivos ORDER BY id ASC');
        console.log('Dispositivos encontrados:', result.rows); // Debug log
        res.json({
            dispositivos: result.rows
        });
    } catch (err) {
        console.error('Error al obtener dispositivos:', err);
        res.status(500).json({
            message: 'Error al obtener dispositivos',
            error: err.message
        });
    }
});

// Iniciar el servidor
app.listen(PORT, () => {
    console.log(`Servidor escuchando en http://localhost:${PORT}`);
});

async function registrarUsuario(formData) {
    const response = await fetch('http://localhost:3000/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
    });
    return response.json();
}

// En el método cargarTodosDispositivos
async function cargarTodosDispositivos() {
    try {
        this.loading = true;
        const response = await fetch('http://localhost:3000/dispositivos');
        const data = await response.json();

        console.log('Datos del backend:', data);

        if (data.dispositivos) {
            const dispositivosBackend = data.dispositivos.map(d => {
                console.log('Procesando dispositivo:', d);
                // ... mapping code ...
            });

            console.log('Dispositivos mapeados:', dispositivosBackend);

            const dispositivosLocales = this.$store.state.dispositivos;
            console.log('Dispositivos locales:', dispositivosLocales);

            const todosDispositivos = [...dispositivosBackend, ...dispositivosLocales];
            console.log('Todos los dispositivos:', todosDispositivos);

            this.$store.commit('setDispositivos', todosDispositivos);
        }
    } catch (error) {
        console.error('Error al cargar dispositivos:', error);
    } finally {
        this.loading = false;
    }
}

// Ejemplo de store (store/index.js)
export const store = {
    state: {
        dispositivos: []
    },
    mutations: {
        setDispositivos(state, dispositivos) {
            state.dispositivos = dispositivos
        },
        // Si tienes dispositivos locales que quieres agregar:
        agregarDispositivoLocal(state, dispositivo) {
            state.dispositivos.push(dispositivo)
        },
        actualizarOperacion(state, { index, operacion }) {
            if (state.dispositivos[index]) {
                state.dispositivos[index].opera = operacion
            }
        }
    }
};

export default app;