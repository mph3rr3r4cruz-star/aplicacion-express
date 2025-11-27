const express = require('express');
const bodyParser = require('body-parser');
const sqlite3 = require('sqlite3').verbose();

const app = express();
const jsonParser = bodyParser.json();

// Abre la base de datos
let db = new sqlite3.Database('./base.sqlite3', (err) => {
    if (err) {
        console.error(err.message);
    }
    console.log('Conectado a la base de datos SQLite.');

    db.run(`CREATE TABLE IF NOT EXISTS todos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        todo TEXT NOT NULL,
        created_at INTEGER
    )`, (err) => {
        if (err) {
            console.error("Error creando tabla:", err.message);
        } else {
            console.log('Tabla tareas lista.');
        }
    });
});

// Endpoint para AGREGAR (POST) - Ya lo tenías
app.post('/agrega_todo', jsonParser, function (req, res) {
    const { todo } = req.body;

    if (!todo) {
        res.status(400).json({ error: 'Falta el campo "todo"' });
        return;
    }

    const stmt = db.prepare('INSERT INTO todos (todo, created_at) VALUES (?, CURRENT_TIMESTAMP)');
    stmt.run(todo, function(err) {
        if (err) {
            res.status(500).send("Error en la base de datos");
        } else {
            res.status(201).json({
                status: 'ok',
                id: this.lastID,
                mensaje: 'Tarea guardada correctamente'
            });
        }
    });
    stmt.finalize();
});

// a) NUEVO ENDPOINT: Obtener lista (GET) usando SELECT
app.get('/obtener_todos', function (req, res) {
    // Consulta SQL para seleccionar todo de la tabla 'todos'
    const sql = "SELECT * FROM todos";

    // db.all recupera todas las filas que coincidan
    db.all(sql, [], (err, rows) => {
        if (err) {
            console.error(err.message);
            res.status(500).json({ error: "Error al consultar la base de datos" });
            return;
        }
        
        // Devolvemos las filas (rows) en formato JSON
        res.json({
            status: 'ok',
            data: rows
        });
    });
});

app.get('/', function (req, res) {
    res.json({ 'status': 'Servidor funcionando' });
});

const port = 3000;
app.listen(port, () => {
    console.log(`Aplicación corriendo en http://localhost:${port}`);
});