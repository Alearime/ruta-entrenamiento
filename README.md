# Ruta entrenamiento

App web del plan de 20 semanas (recomposición → definición → ajuste final).

## Archivos

| Archivo | Qué hace |
| --- | --- |
| `index.html` | Estructura de la app (pestañas Hoy, Rutina, Progreso, Plan) |
| `styles.css` | Diseño oscuro, pensado para el celular |
| `datos.js` | El plan: fases, rutina por día, comida, reglas y ajustes. Edita aquí para cambiar ejercicios o cifras |
| `app.js` | Lógica: semana actual, series marcadas, cargas por ejercicio, registro de peso y cintura con gráfica |

## Diseño

Blanco y negro, inspirado en mirror3D: cabecera negra con muesca (anillo de avance del plan), títulos serif grandes en mayúsculas, un anillo de series como héroe con flechas y deslizar entre días, y una barra inferior en pastilla.

- **Temporizador** (botón izquierdo de la barra): toca para iniciar o pausar, doble toque para reiniciar. Arranca solo al marcar una serie. La duración se cambia en Plan → Ajustes.
- **Cámara** (botón negro): genera una imagen PNG de tu semana para guardar o compartir.

## Cómo usarla

1. Descarga los cuatro archivos a una misma carpeta.
2. Abre `index.html` en el navegador.
3. En **Plan → Fecha de inicio**, pon el lunes en que empiezas.

Los datos (series hechas, cargas, registros de peso) se guardan en el navegador del dispositivo donde abras la app.

## Datos de partida (1 dic 2026)

67 kg · 1,70 m · 36 años · 4 años entrenando · 4 días de gimnasio + running y natación.
