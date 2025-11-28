# Hamster: Detección de ✌️ con Webcam

## ✨✨✨ [Pruebalo aqui](https://holasoymalva.github.io/hamster/) ✨✨✨

Proyecto web simple que muestra dos secciones: una para visualizar una imagen y otra para la webcam. Usando MediaPipe Hands, detecta la seña ✌️ (índice y medio extendidos) y, según el gesto, cambia entre dos imágenes de un hámster.

## Requisitos
- Navegador moderno con soporte para `getUserMedia`.
- Permitir acceso a la cámara al abrir la página.
- Python 3 (para iniciar un servidor local rápidamente) o cualquier servidor estático.

## Ejecución rápida
1. Abre una terminal en el directorio del proyecto.
2. Inicia un servidor local:
   - `python3 -m http.server 8000`
3. Abre `http://localhost:8000/` en el navegador.
4. Acepta el permiso de la cámara.

## Uso
- Sitúa tu mano frente a la webcam y realiza la seña ✌️.
- Si se detecta ✌️, se mostrará `hamster-1.jpg` en la sección “Imagen”.
- Si no se detecta o no hay mano, se mostrará `hamster-0.jpg`.

## Estructura del proyecto
- `index.html`: Página principal con dos paneles (Imagen y Webcam) y carga de librerías.
- `styles.css`: Estilos del layout y adaptación responsive.
- `script.js`: Lógica de cámara, detección de mano y conmutación de imagen.
- `hamster-0.jpg` y `hamster-1.jpg`: Imágenes utilizadas para el estado sin ✌️ y con ✌️.

## ¿Cómo funciona la detección?
- Se utiliza `MediaPipe Hands` vía CDN para obtener 21 landmarks de la mano en tiempo real.
- Heurística de ✌️ aplicada sobre los landmarks:
  - Índice y medio “extendidos” respecto a la muñeca.
  - Anular y meñique “no extendidos”.
  - Las puntas del índice (8) y medio (12) están relativamente cercanas.
- Cuando la condición se cumple, se cambia la imagen a `hamster-1.jpg`; en caso contrario, `hamster-0.jpg`.

## Tecnologías
- MediaPipe Hands (CDN: `@mediapipe/hands`).
- `getUserMedia` y `<video>` para obtener frames de la webcam.
- `<canvas>` para dibujar el video y los puntos/conexiones de la mano.

## Solución de problemas
- La cámara no aparece: revisa permisos del navegador y que otro programa no esté usando la cámara.
- La detección falla: mejora la iluminación, acerca la mano y orienta los dedos hacia la cámara.
- Las imágenes no cargan: asegúrate de que `hamster-0.jpg` y `hamster-1.jpg` estén en la raíz del proyecto.

## Licencia
Uso personal y educativo. Ajusta según tus necesidades.
