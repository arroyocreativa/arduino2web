// arduino2web - Sketch principal
// Lee fotocelda y potenciometro, controla LED RGB via serial,
// envia datos por serial en formato JSON.

// --- Pines analogicos (sensores) ---
const int PIN_FOTOCELDA = A0;
const int PIN_POT       = A1;

// --- Pines digitales (LED RGB, catodo comun) ---
const int PIN_LED_R = 9;
const int PIN_LED_G = 10;
const int PIN_LED_B = 11;

// --- Configuracion ---
const unsigned long INTERVALO_MS = 100; // envio cada 100 ms

unsigned long ultimoEnvio = 0;
String serialBuffer = "";

void setup() {
  Serial.begin(9600);

  pinMode(PIN_LED_R, OUTPUT);
  pinMode(PIN_LED_G, OUTPUT);
  pinMode(PIN_LED_B, OUTPUT);
}

void loop() {
  // --- Recibir comandos del servidor via serial ---
  // Formato esperado: {"R":"on","G":"off","B":"on"}
  while (Serial.available()) {
    char c = Serial.read();
    if (c == '\n') {
      procesarComando(serialBuffer);
      serialBuffer = "";
    } else {
      serialBuffer += c;
    }
  }

  // --- Lectura de sensores ---
  int valorFotocelda = analogRead(PIN_FOTOCELDA);
  int valorPot       = analogRead(PIN_POT);

  // --- Envio serial periodico ---
  unsigned long ahora = millis();
  if (ahora - ultimoEnvio >= INTERVALO_MS) {
    ultimoEnvio = ahora;

    // Formato JSON para facil parseo en Node.js
    Serial.print("{\"fotocelda\":");
    Serial.print(valorFotocelda);
    Serial.print(",\"potenciometro\":");
    Serial.print(valorPot);
    Serial.print(",\"ledR\":");
    Serial.print(digitalRead(PIN_LED_R));
    Serial.print(",\"ledG\":");
    Serial.print(digitalRead(PIN_LED_G));
    Serial.print(",\"ledB\":");
    Serial.print(digitalRead(PIN_LED_B));
    Serial.println("}");
  }
}

// Parsea un JSON simple y enciende/apaga cada canal del LED RGB
// Espera: {"R":"on","G":"off","B":"on"}
void procesarComando(String json) {
  json.trim();
  if (json.length() == 0) return;

  digitalWrite(PIN_LED_R, parseEstado(json, "\"R\":\"on\""));
  digitalWrite(PIN_LED_G, parseEstado(json, "\"G\":\"on\""));
  digitalWrite(PIN_LED_B, parseEstado(json, "\"B\":\"on\""));
}

// Retorna HIGH si el patron se encuentra en el json, LOW si no
int parseEstado(String json, String patron) {
  return json.indexOf(patron) >= 0 ? HIGH : LOW;
}
