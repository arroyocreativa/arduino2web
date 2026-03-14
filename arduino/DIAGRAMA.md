# Diagrama de conexion

## Componentes

| Componente                          | Cantidad |
|-------------------------------------|----------|
| Arduino UNO                         | 1        |
| Fotocelda (LDR)                     | 1        |
| Potenciometro 10k                   | 1        |
| LED RGB (catodo comun)              | 1        |
| Resistencia 10k ohm (para fotocelda) | 1      |
| Resistencias 220 ohm (para LED RGB)| 3        |

## Conexiones

### 1. Fotocelda (divisor de voltaje con resistencia fija)

La fotocelda forma un divisor de voltaje con una **resistencia fija de 10k ohm**.
No se usa potenciometro aqui.

```
5V ──── [Fotocelda (LDR)] ──┬── A0 (Arduino)
                              │
                          [10k ohm]  ← resistencia fija
                              │
                             GND
```

- Un terminal de la fotocelda a **5V**
- El otro terminal al nodo central
- Resistencia fija de **10k ohm** del nodo a **GND**
- El nodo se conecta a **A0**

> La resistencia de 10k ohm es adecuada para LDRs tipicas (rango ~1k-100k ohm).
> Si tu LDR tiene otro rango, el valor optimo de la resistencia es
> la media geometrica del rango: sqrt(R_min * R_max).

### 2. Potenciometro 10k (circuito independiente)

El potenciometro es un sensor aparte, no tiene relacion con la fotocelda.

```
5V ──── [Terminal 1]
         [Wiper] ──── A1 (Arduino)
GND ─── [Terminal 3]
```

- Terminal 1 a **5V**
- Terminal 3 a **GND**
- Wiper (terminal central) a **A1**

### 3. LED RGB (catodo comun, controlado desde la web)

```
Pin 9  ── [220 ohm] ── R (Rojo)
Pin 10 ── [220 ohm] ── G (Verde)
Pin 11 ── [220 ohm] ── B (Azul)
                        Catodo ── GND
```

- Pin **9** con resistencia de 220 ohm al pin **Rojo**
- Pin **10** con resistencia de 220 ohm al pin **Verde**
- Pin **11** con resistencia de 220 ohm al pin **Azul**
- **Catodo** (pata mas larga) a **GND**

## Esquema general

```
            Arduino UNO
           ┌───────────────┐
  5V ──────┤ 5V            ├── Pin 9  ──[220Ω]── LED R
 GND ──────┤ GND           ├── Pin 10 ──[220Ω]── LED G
           ├ A0  ◄─────────┤── Pin 11 ──[220Ω]── LED B
           ├ A1  ◄─────────┤                      LED Catodo ── GND
           └───────────────┘
            │         │
            │         └── Potenciometro (wiper) - sensor independiente
            └── Fotocelda + resistencia fija 10k (divisor de voltaje)
```
