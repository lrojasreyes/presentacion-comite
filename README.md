# Presentación a Comité · Expansión BAFAR

App web para armar el PDF de presentación de sitios a Comité y Dirección (Carnemart / La Pastora).

- Es un sitio estático: no necesita base de datos ni instalación. Se publica tal cual en Vercel.
- Los Excel, imágenes y PDF se procesan **dentro del navegador**; nada se sube a un servidor.
- Los borradores se guardan en el navegador de cada persona. Para pasar una presentación a otra computadora: **Guardar archivo** → **Abrir archivo**.

## Estructura
- `index.html` — pantalla principal
- `js/slides.js` — diseño de cada lámina
- `js/importers.js` — lectura de la Ficha Potencial y del Formato de Levantamiento
- `js/schema.js` — casillas del levantamiento, logos y plantillas de construcción (Terreno / Local)
- `css/slides.css` — estilos de las láminas · `css/app.css` — estilos del formulario
- `assets/` — logos y fondo de portada
