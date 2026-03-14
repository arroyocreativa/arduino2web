# Arduino2Web

Proyecto educativo que conecta un **Arduino UNO** a la web en tiempo real mediante WebSockets.

## Circuito

Arduino UNO con los siguientes componentes:

- **Fotocelda** (sensor de luz)
- **Potenciometro de 10k**
- **LED RGB**

Los datos de los sensores se envian por puerto serial desde el Arduino.

## Estructura del proyecto

```
arduino2web/
├── arduino/          # Codigo del circuito y diagrama de conexion
└── server/           # Servicio Node.js (serial + WebSocket)
```

### `arduino/`

Contiene el sketch de Arduino y el diagrama del circuito con las conexiones de la fotocelda, el potenciometro y el LED RGB.

### `server/`

Servicio Node.js que:

1. Lee los datos del puerto serial enviados por el Arduino
2. Los expone en tiempo real a traves de un WebSocket

## Acceso remoto

El servidor WebSocket se publica a internet mediante un **tunnel de Cloudflare**, permitiendo que los estudiantes accedan a los datos del circuito en tiempo real desde cualquier lugar.
