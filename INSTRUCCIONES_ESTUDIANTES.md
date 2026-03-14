# Actividad: Experiencia interactiva con p5.js y Arduino en tiempo real

## Objetivo

Crear una pieza visual/interactiva en p5.js que responda en tiempo real a los datos de un circuito Arduino (fotocelda y potenciometro) y que permita controlar un LED RGB fisico desde el navegador.

## Conexion

El Arduino esta transmitiendo datos en vivo a traves de un WebSocket. Para conectarte usa la siguiente URL:

```
wss://URL_DEL_TUNNEL
```

> Tu profesor te proporcionara la URL exacta del tunnel de Cloudflare.

## Datos que recibes del Arduino

Cada ~100ms recibiras un JSON con esta estructura:

```json
{
  "fotocelda": 512,
  "potenciometro": 700,
  "ledR": 1,
  "ledG": 0,
  "ledB": 0
}
```

| Campo           | Rango    | Descripcion                          |
|-----------------|----------|--------------------------------------|
| fotocelda       | 0 - 1023 | Sensor de luz (0 = oscuro, 1023 = mucha luz) |
| potenciometro   | 0 - 1023 | Posicion de la perilla               |
| ledR            | 0 o 1    | Estado actual del LED rojo           |
| ledG            | 0 o 1    | Estado actual del LED verde          |
| ledB            | 0 o 1    | Estado actual del LED azul           |

## Comandos que puedes enviar al Arduino

Puedes encender o apagar cada canal del LED RGB enviando un JSON por el WebSocket:

```json
{"R":"on","G":"off","B":"on"}
```

Los valores posibles para cada canal son `"on"` o `"off"`.

## Plantilla base en p5.js

Puedes trabajar en el editor online: https://editor.p5js.org/

Copia esta plantilla como punto de partida:

```javascript
let ws;
let datos = { fotocelda: 0, potenciometro: 0, ledR: 0, ledG: 0, ledB: 0 };
let conectado = false;

function setup() {
  createCanvas(windowWidth, windowHeight);

  // Conectar al WebSocket del Arduino
  ws = new WebSocket("wss://URL_DEL_TUNNEL");

  ws.onopen = () => {
    conectado = true;
    console.log("Conectado al Arduino");
  };

  ws.onmessage = (evento) => {
    datos = JSON.parse(evento.data);
  };

  ws.onclose = () => {
    conectado = false;
    console.log("Desconectado");
  };
}

function draw() {
  background(20);

  // --- Usa los datos del Arduino para dibujar ---

  // Ejemplo: tamano del circulo segun la fotocelda
  let tamano = map(datos.fotocelda, 0, 1023, 10, 400);

  // Ejemplo: color segun el potenciometro
  let hue = map(datos.potenciometro, 0, 1023, 0, 360);

  colorMode(HSB, 360, 100, 100);
  fill(hue, 80, 90);
  noStroke();
  ellipse(width / 2, height / 2, tamano);

  // Indicador de conexion
  fill(conectado ? "lime" : "red");
  textSize(14);
  textAlign(LEFT, TOP);
  text(conectado ? "EN VIVO" : "DESCONECTADO", 10, 10);

  // Mostrar valores
  fill(255);
  textSize(12);
  text("Fotocelda: " + datos.fotocelda, 10, 40);
  text("Potenciometro: " + datos.potenciometro, 10, 60);
}

// --- Ejemplo: controlar el LED con el teclado ---
function keyPressed() {
  if (!ws || ws.readyState !== 1) return;

  if (key === "r" || key === "R") {
    ws.send(JSON.stringify({ R: "on", G: "off", B: "off" }));
  }
  if (key === "g" || key === "G") {
    ws.send(JSON.stringify({ R: "off", G: "on", B: "off" }));
  }
  if (key === "b" || key === "B") {
    ws.send(JSON.stringify({ R: "off", G: "off", B: "on" }));
  }
  if (key === "x" || key === "X") {
    ws.send(JSON.stringify({ R: "off", G: "off", B: "off" }));
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}
```

## Que hacer

1. Abre https://editor.p5js.org/ y pega la plantilla
2. Reemplaza `wss://URL_DEL_TUNNEL` con la URL que te proporcione tu profesor
3. Dale play y verifica que se conecta y ves datos en vivo
4. Modifica el sketch para crear tu propia experiencia. Algunas ideas:

### Ideas para usar los sensores

- **Fotocelda**: controlar tamano, opacidad, velocidad de animacion, numero de particulas, volumen de sonido
- **Potenciometro**: controlar color, rotacion, posicion, escala, frecuencia

### Ideas para controlar el LED

- Cambiar el color del LED segun la posicion del mouse
- Activar colores con botones en pantalla
- Hacer que el LED parpadee al ritmo de una animacion
- Sincronizar el LED con eventos visuales (colision, click, etc.)

### Ideas de proyectos

- Visualizador de datos tipo dashboard
- Particulas que reaccionan a la luz
- Instrumento musical visual (con p5.sound)
- Juego controlado por la perilla del potenciometro
- Arte generativo que cambia con la luz ambiente

## Criterios de evaluacion

- La pieza se conecta al WebSocket y usa los datos en tiempo real
- Se utilizan al menos los dos sensores (fotocelda y potenciometro) de forma creativa
- Se envia al menos un comando al LED RGB
- El codigo esta limpio y comentado

## Referencia rapida

| Funcion p5.js | Uso con Arduino |
|---------------|-----------------|
| `map(datos.fotocelda, 0, 1023, min, max)` | Convertir rango del sensor a cualquier valor |
| `ws.send(JSON.stringify({R:"on",G:"off",B:"off"}))` | Enviar comando al LED |
| `datos.fotocelda` | Leer valor actual de la fotocelda |
| `datos.potenciometro` | Leer valor actual del potenciometro |
