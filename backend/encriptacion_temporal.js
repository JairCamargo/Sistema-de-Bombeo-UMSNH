const { Pool } = require('pg');
const bcrypt = require('bcrypt');

const pool = new Pool({
    user: 'adminuno',
    host: 'localhost',
    database: 'simulacion',
    password: 'pwod.2025',
    port: 5432,
});

async function encryptPasswords() {
    const users = await pool.query('SELECT id, password FROM seguridad.usuarios');
    for (const user of users.rows) {
        // Si ya está encriptada, puedes saltar (opcional: verifica longitud o patrón)
        if (user.password.length > 30) continue;
        const hash = await bcrypt.hash(user.password, 10);
        await pool.query('UPDATE seguridad.usuarios SET password = $1 WHERE id = $2', [hash, user.id]);
        console.log(`Usuario ${user.id} actualizado`);
    }
    console.log('Contraseñas encriptadas');
    process.exit();
}

encryptPasswords();