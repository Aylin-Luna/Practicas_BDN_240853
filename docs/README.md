# Documentación interactiva de `db_test`

Abre `index.html` localmente o publícala con GitHub Pages seleccionando la rama `main` y la carpeta `/docs`. La página es estática; los estilos, iconos y el diagrama ER se cargan desde CDN.

## Actualizar el inventario

La fuente analizada es `../Practica04/backups/211126.sql` (en este repositorio no existe un `211126.sql` en la raíz). Desde la raíz del repositorio ejecuta:

```bash
python docs/parse_schema.py
```

El script inserta los datos extraídos dentro de `index.html`; no requiere servidor ni dependencias de Python externas. También acepta una ruta SQL como primer argumento.

## Alcance de esta extracción

El inventario incluye tablas, columnas, PK, FK, índices únicos/secundarios, CHECK, operaciones ALTER TABLE, vistas, triggers, procedimientos y funciones. El respaldo MySQL contiene 28 definiciones temporales de vistas con columnas proyectadas como `SELECT 1`; conserva nombres y alias de salida, pero no incluye el SQL original de las consultas.

Los conteos distinguen índices `PRIMARY KEY`, `UNIQUE KEY` y `KEY`/`INDEX` secundarios declarados explícitamente. Las tablas `tbc_*` se contabilizan por separado como catálogos.
