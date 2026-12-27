# Juntamos

Lee `ESTADO.md` antes de nada: tiene el estado, las decisiones del dueño y la tabla de qué archivo abrir para cada tarea. No recorras la carpeta entera.

- Añadir o cambiar un juego: `docs/ARQUITECTURA.md`. Aspecto: `docs/DISEÑO.md`.
- Las reglas y el azar viven en el motor (servidor). La vista solo recibe lo que esa persona puede saber.
- Prueba cada cambio en el motor (`npm test`) y en el navegador, en 1366×768 y 375×667.
- Al terminar, actualiza `ESTADO.md`. Si creas o mueves notas, regenera el mapa del vault (ver `../../AGENTS.md`).
