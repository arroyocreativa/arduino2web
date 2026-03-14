const http = require("http");
const { SerialPort } = require("serialport");
const { ReadlineParser } = require("serialport");
const { WebSocketServer } = require("ws");

// --- Configuracion ---
const SERIAL_PORT = process.env.SERIAL_PORT || "COM8";
const BAUD_RATE = 9600;
const PORT = process.env.PORT || 8080;

// --- Puerto serial ---
const serial = new SerialPort({
  path: SERIAL_PORT,
  baudRate: BAUD_RATE,
});

const parser = serial.pipe(new ReadlineParser({ delimiter: "\n" }));

serial.on("open", () => {
  console.log(`Serial conectado en ${SERIAL_PORT} a ${BAUD_RATE} baudios`);
});

serial.on("error", (err) => {
  console.error("Error serial:", err.message);
});

// --- Servidor HTTP + WebSocket ---
const httpServer = http.createServer((req, res) => {
  if (req.url === "/data") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify(ultimoDato || {}));
    return;
  }

  res.writeHead(200, { "Content-Type": "text/html" });
  res.end(`<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>arduino2web</title>
  <style>
    body { font-family: monospace; background: #1a1a2e; color: #eee; padding: 2rem; }
    h1 { color: #0f0; }
    #data { font-size: 1.4rem; background: #16213e; padding: 1rem; border-radius: 8px; }
    .label { color: #888; }
    .value { color: #0f0; font-weight: bold; }
    .led { display: inline-block; width: 20px; height: 20px; border-radius: 50%; margin-right: 5px; }
    #status { color: #888; margin-top: 1rem; }
    button { padding: 0.5rem 1rem; margin: 0.25rem; border: none; border-radius: 4px; cursor: pointer; font-size: 1rem; }
    .btn-on { background: #0f0; color: #000; }
    .btn-off { background: #333; color: #888; }
    #controls { margin-top: 1rem; }
  </style>
</head>
<body>
  <h1>arduino2web</h1>
  <div id="data">Conectando...</div>
  <div id="controls">
    <h3>Control LED RGB</h3>
    <button id="btnR" class="btn-off" onclick="toggleLed('R')">R</button>
    <button id="btnG" class="btn-off" onclick="toggleLed('G')">G</button>
    <button id="btnB" class="btn-off" onclick="toggleLed('B')">B</button>
  </div>
  <div id="status"></div>
  <script>
    const ledState = { R: "off", G: "off", B: "off" };
    const wsUrl = location.protocol === "https:"
      ? "wss://" + location.host
      : "ws://" + location.host;
    let ws;

    function connect() {
      ws = new WebSocket(wsUrl);
      ws.onopen = () => { document.getElementById("status").textContent = "Conectado"; };
      ws.onclose = () => {
        document.getElementById("status").textContent = "Desconectado. Reconectando...";
        setTimeout(connect, 2000);
      };
      ws.onmessage = (e) => {
        const d = JSON.parse(e.data);
        document.getElementById("data").innerHTML =
          '<span class="label">Fotocelda:</span> <span class="value">' + d.fotocelda + '</span><br>' +
          '<span class="label">Potenciometro:</span> <span class="value">' + d.potenciometro + '</span><br>' +
          '<span class="label">LED R:</span> <span class="led" style="background:' + (d.ledR ? "red" : "#333") + '"></span>' +
          '<span class="label">G:</span> <span class="led" style="background:' + (d.ledG ? "lime" : "#333") + '"></span>' +
          '<span class="label">B:</span> <span class="led" style="background:' + (d.ledB ? "blue" : "#333") + '"></span>';
      };
    }

    function toggleLed(color) {
      ledState[color] = ledState[color] === "on" ? "off" : "on";
      document.getElementById("btn" + color).className = ledState[color] === "on" ? "btn-on" : "btn-off";
      if (ws && ws.readyState === 1) {
        ws.send(JSON.stringify(ledState));
      }
    }

    connect();
  </script>
</body>
</html>`);
});

const wss = new WebSocketServer({ server: httpServer });

httpServer.listen(PORT, () => {
  console.log(`Servidor HTTP+WebSocket en http://localhost:${PORT}`);
});

// Ultimo dato recibido del Arduino
let ultimoDato = null;

// Cuando llega data del Arduino, enviar a todos los clientes WebSocket
parser.on("data", (line) => {
  try {
    const data = JSON.parse(line.trim());
    ultimoDato = data;

    const mensaje = JSON.stringify(data);
    wss.clients.forEach((client) => {
      if (client.readyState === 1) {
        client.send(mensaje);
      }
    });
  } catch (err) {
    // Linea no es JSON valido, ignorar
  }
});

// Cuando un cliente WebSocket se conecta
wss.on("connection", (ws) => {
  console.log("Cliente WebSocket conectado");

  // Enviar ultimo dato conocido al conectarse
  if (ultimoDato) {
    ws.send(JSON.stringify(ultimoDato));
  }

  // Recibir comandos del cliente para controlar el LED RGB
  // Formato esperado: {"R":"on","G":"off","B":"on"}
  ws.on("message", (msg) => {
    const comando = msg.toString().trim();
    console.log("Comando recibido:", comando);

    // Reenviar al Arduino por serial
    serial.write(comando + "\n", (err) => {
      if (err) {
        console.error("Error enviando al serial:", err.message);
      }
    });
  });

  ws.on("close", () => {
    console.log("Cliente WebSocket desconectado");
  });
});
