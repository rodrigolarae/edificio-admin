# Pruebas automáticas de Vecinoo

Cargan el sitio real en un navegador simulado, con una base de datos falsa, y revisan los flujos
principales (asistente de nueva comunidad, edificios, Excel/CSV, pantallas y service worker).

    cd tests
    npm install
    npm test

Para probar otra copia del sitio: `SITIO=/ruta/a/otra/copia node run.js`.
Estas pruebas no sustituyen una prueba con personas reales en un navegador real.
