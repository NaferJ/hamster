# 🐹 Hamster Gestos

Proyecto web que usa la webcam para detectar gestos con las manos y mostrar distintas imágenes de un hámster según el gesto realizado.

## Gestos reconocidos

| Gesto | Imagen |
|---|---|
| Sin gesto (default) | 01 — sonriendo |
| ☝️ Índice solo extendido | 02 — beso |
| ✌️ Paz (una o dos manos) | 03 — amor y paz |
| 👄 Dedo cerca de la boca | 04 — boca abierta |
| 👍 Pulgar arriba | 05 — pulgar |
| 🖐️ Palma abierta (stop) | 06 — stop |
| 🙏 Manos juntas | 07 — pensativo |

## Ejecución

Abre `index.html` con cualquier servidor local (la cámara no funciona con `file://`). La extensión **Live Server** de VS Code es la opción más rápida.

## Tecnologías

- [MediaPipe Holistic](https://google.github.io/mediapipe/solutions/holistic) vía CDN
- `getUserMedia` + `<canvas>` para captura y visualización en tiempo real
