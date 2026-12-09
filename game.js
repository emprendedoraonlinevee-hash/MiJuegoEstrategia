const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Ajustar el canvas al tamaño de la pantalla
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

// Configuración del mapa
const TAMANO_CUADRO = 40;
const FILAS = 20;
const COLUMNAS = 30;

// El jugador (un cuadrado por ahora)
const jugador = {
    x: 15, // Columna inicial (centro)
    y: 10, // Fila inicial (centro)
    velocidad: 5, // Píxeles por frame
    ancho: 30,
    alto: 30
};

// Mapa (0 = pasto, 1 = camino, 2 = edificio)
let mapa = [];
for (let f = 0; f < FILAS; f++) {
    let fila = [];
    for (let c = 0; c < COLUMNAS; c++) {
        fila.push(0); // Todo pasto por defecto
    }
    mapa.push(fila);
}

// Colocar el Ayuntamiento en el centro (3x3)
const centroFila = Math.floor(FILAS / 2);
const centroCol = Math.floor(COLUMNAS / 2);
for (let f = centroFila - 1; f <= centroFila + 1; f++) {
    for (let c = centroCol - 1; c <= centroCol + 1; c++) {
        mapa[f][c] = 2; // 2 = Edificio
    }
}

// Variables de movimiento
let destinoToque = null; // Para clics
const teclas = {};

// Escuchar teclado
window.addEventListener('keydown', (e) => {
    teclas[e.key.toLowerCase()] = true;
});
window.addEventListener('keyup', (e) => {
    teclas[e.key.toLowerCase()] = false;
});

// Escuchar clics para mover al jugador
canvas.addEventListener('mousedown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    // Convertir clic a coordenadas del mapa
    const col = Math.floor(mouseX / TAMANO_CUADRO);
    const fila = Math.floor(mouseY / TAMANO_CUADRO);

    if (col >= 0 && col < COLUMNAS && fila >= 0 && fila < FILAS) {
        destinoToque = { x: col * TAMANO_CUADRO + TAMANO_CUADRO/2, y: fila * TAMANO_CUADRO + TAMANO_CUADRO/2 };
    }
});
// --- LÓGICA DE ACTUALIZACIÓN ---
function actualizar() {
    let dx = 0;
    let dy = 0;

    // Movimiento con teclado
    if (teclas['arrowleft'] || teclas['a']) dx -= 1;
    if (teclas['arrowright'] || teclas['d']) dx += 1;
    if (teclas['arrowup'] || teclas['w']) dy -= 1;
    if (teclas['arrowdown'] || teclas['s']) dy += 1;

    if (dx !== 0 || dy !== 0) {
        // Si el jugador usa teclado, cancelamos el destino por clic
        destinoToque = null;
        const magnitud = Math.hypot(dx, dy);
        jugador.x += (dx / magnitud) * jugador.velocidad;
        jugador.y += (dy / magnitud) * jugador.velocidad;
    } else if (destinoToque) {
        // Movimiento hacia el destino (clic)
        const diffX = destinoToque.x - (jugador.x * TAMANO_CUADRO + TAMANO_CUADRO/2);
        const diffY = destinoToque.y - (jugador.y * TAMANO_CUADRO + TAMANO_CUADRO/2);
        const distancia = Math.hypot(diffX, diffY);

        if (distancia > 5) {
            jugador.x += (diffX / distancia) * (jugador.velocidad / TAMANO_CUADRO);
            jugador.y += (diffY / distancia) * (jugador.velocidad / TAMANO_CUADRO);
        } else {
            destinoToque = null; // Llegó al destino
        }
    }

    // Limitar al jugador dentro del mapa
    jugador.x = Math.max(0, Math.min(COLUMNAS - 1, jugador.x));
    jugador.y = Math.max(0, Math.min(FILAS - 1, jugador.y));
}

// --- DIBUJADO ---
function dibujar() {
    // Limpiar pantalla (fondo de pasto)
    ctx.fillStyle = "#7cb342";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Dibujar cuadrícula (opcional, para referencia visual)
    ctx.strokeStyle = "rgba(0,0,0,0.1)";
    ctx.lineWidth = 1;
    for (let c = 0; c <= COLUMNAS; c++) {
        ctx.beginPath();
        ctx.moveTo(c * TAMANO_CUADRO, 0);
        ctx.lineTo(c * TAMANO_CUADRO, FILAS * TAMANO_CUADRO);
        ctx.stroke();
    }
    for (let f = 0; f <= FILAS; f++) {
        ctx.beginPath();
        ctx.moveTo(0, f * TAMANO_CUADRO);
        ctx.lineTo(COLUMNAS * TAMANO_CUADRO, f * TAMANO_CUADRO);
        ctx.stroke();
    }

    // Dibujar mapa
    for (let f = 0; f < FILAS; f++) {
        for (let c = 0; c < COLUMNAS; c++) {
            let tipo = mapa[f][c];
            let x = c * TAMANO_CUADRO;
            let y = f * TAMANO_CUADRO;

            if (tipo === 1) {
                ctx.fillStyle = "#d4b483"; // Camino
                ctx.fillRect(x, y, TAMANO_CUADRO, TAMANO_CUADRO);
            } else if (tipo === 2) {
                ctx.fillStyle = "#8d6e63"; // Edificio
                ctx.fillRect(x, y, TAMANO_CUADRO, TAMANO_CUADRO);
                ctx.strokeStyle = "#5d4037";
                ctx.strokeRect(x, y, TAMANO_CUADRO, TAMANO_CUADRO);
                // Icono del Ayuntamiento
                ctx.fillStyle = "#f1c40f";
                ctx.font = "bold 20px Arial";
                ctx.textAlign = "center";
                ctx.textBaseline = "middle";
                ctx.fillText("🏛️", x + TAMANO_CUADRO/2, y + TAMANO_CUADRO/2);
            }
        }
    }

    // Dibujar jugador (cuadrado por ahora)
    ctx.fillStyle = "#3498db";
    ctx.fillRect(jugador.x * TAMANO_CUADRO + 5, jugador.y * TAMANO_CUADRO + 5, jugador.ancho, jugador.alto);
    ctx.strokeStyle = "#2980b9";
    ctx.strokeRect(jugador.x * TAMANO_CUADRO + 5, jugador.y * TAMANO_CUADRO + 5, jugador.ancho, jugador.alto);
}

// --- BUCLE PRINCIPAL ---
function gameLoop() {
    actualizar();
    dibujar();
    requestAnimationFrame(gameLoop);
}

// Iniciar
gameLoop();
