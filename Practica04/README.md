# Práctica 04: Pruebas Transaccionales, Auditoría de Flujos E-Commerce y Trazabilidad en Bases de Datos
## Ing. en Tecnologías de la Información e Innovación Digital
### Docente: M.T.I Marco A. Ramírez Hernández
Periodo: Septiembre - Diciembre 2026

## 📌 Descripción del Proyecto
Este repositorio contiene la implementación, validación transaccional, respaldo completo (`211126.sql`) y documentación técnica interactiva correspondiente a la **Práctica 04: Bases de Datos en la Nube**.

En este proyecto se ejecuta y audita el ciclo de vida completo de operaciones de **E-Commerce** sobre la base de datos `db_test` (integrada por tablas maestras `tb_*` y tablas detalle/dependientes `tbd_*`), validando **5 casos de prueba end-to-end** (compra exitosa sin modificaciones, compra a Meses Sin Intereses con devolución y reposición, cancelación parcial con ajuste y reembolso parcial, compra del mismo proveedor con recolección en punto de entrega, y compra fallida por falta de inventario con reasignación de cupón), respaldados mediante bitácora transaccional en `tb_logs` y **5 vistas especializadas de trazabilidad** (`vw_trazabilidad_caso_1` a `vw_trazabilidad_caso_5`).

---

## 🌐 Enlaces Rápidos (GitHub Pages)

Consulta la documentación técnica interactiva y animada del sistema desplegada directamente desde la raíz mediante GitHub Pages:

- 📖 **[Diccionario de Datos Interactivo (HTML)](https://aylin-luna.github.io/Practicas_BDN_240853/)** *(Estructura detallada de tablas maestras y detalle, tipos de datos, restricciones $PK$/$FK$, dominio de valores y muestra de registros reales)*
- 🗺️ **[Modelo Entidad-Relación Extendido (MERE / EER)](https://aylin-luna.github.io/Practicas_BDN_240853/)** *(Diagrama relacional interactivo con conteo exacto de registros insertados por tabla, flujo animado de dependencias y simulador de los 5 casos de prueba)*

---

## 🛠️ Estructura del Repositorio

```text
├── index.html                      # Portal web unificado (Dashboard, Diccionario de Datos y Modelo EER Interactivo)
├── schema-data.js                  # Metadata estructurada, contabilidad exacta y muestras extraídas de 211126.sql
├── .nojekyll                       # Configuración para servir archivos estáticos directamente en GitHub Pages
├── assets/
│   ├── style.css                   # Estilos del portal (Tema Oscuro/Claro, animaciones y reporte imprimible)
│   └── app.js                      # Motor de búsqueda, gráficos animados y simulador interactivo del Modelo EER
├── 211126.sql                      # Respaldo completo (DDL + DML + Vistas de Trazabilidad) de la BD db_test
└── README.md                       # Documentación general y reporte de evidencias de la Práctica 04
```

---

## 📐 Modelo Entidad-Relación Extendido (MERE / EER)

El modelo relacional de `db_test` organiza la lógica del comercio electrónico separando **tablas maestras (`tb_*`)**, **tablas detalle o dependientes (`tbd_*`)**, **bitácora de auditoría (`tb_logs`)** y **vistas de trazabilidad (`vw_*`)**, incluyendo el conteo exacto de registros poblados por entidad.

*Para explorar el diagrama navegable con físicas, filtrar por módulo funcional o simular paso a paso la ruta de tablas de cada caso de prueba, visita el [Modelo EER Interactivo en GitHub Pages](https://aylin-luna.github.io/Practicas_BDN_240853/).*

---

## 📊 Resumen de la Arquitectura y Casos de Prueba

### 1. Arquitectura de Datos (`tb_*`, `tbd_*` y `tb_logs`)
- **Tablas Maestras / Principales (`tb_*`):** `tb_people`, `tb_users`, `tb_user_roles`, `tb_products`, `tb_carts`, `tb_orders`, `tb_buyer_orders`, `tb_user_addresses`, `tb_payment_methods`, `tb_payments`, `tb_payment_transaction`, `tb_shipments`, `tb_returns`, `tb_order_cancellations`.
- **Tablas Detalle / Dependientes (`tbd_*`):** `tbd_cart_items`, `tbd_order_items`, `tbd_address_components`, `tbd_user_payment_methods`, `tbd_return_items`.
- **Bitácora de Auditoría (`tb_logs`):** Registra cada operación (`Create`, `Update`, `Delete`), tabla afectada, fase del flujo (`Carrito`, `Compra`, `Pago`, `Procesamiento`, `Cancelación / Reembolso`, `Devolución`, `Envío`), rol activo (`common`, `buyer`, `seller`), usuario de conexión y marca temporal exacta.

### 2. Matriz de Casos de Prueba Auditados (5 Vistas de Trazabilidad)

| Caso de Prueba | Escenario Transaccional | Parámetros Auditados | Vista de Trazabilidad | Estado |
| :--- | :--- | :--- | :--- | :---: |
| **Caso 1** | **Compra exitosa sin modificaciones:** Registro de persona y usuario nuevo (`common`), carrito con 3 productos (1–5 uds.), orden de compra, domicilio en hogar, tarjeta de débito (16 dígitos), activación de rol `buyer`, pago autorizado, procesamiento (`Attended`) y entrega en hogar. | `user_ID = 10224`<br>`cart_id = 2`<br>`order_ID = 2` | `vw_trazabilidad_caso_1` | ✅ Cumple (11 pasos) |
| **Caso 2** | **Compra a MSI y devolución:** Usuario registrado crea carrito de 2 productos (5–10 uds.), tarjeta de crédito (16 dígitos) a Meses Sin Intereses, pago MSI autorizado, entrega en domicilio, devolución de 1 producto dañado (`return_ID=1`) y reenvío por reposición entregado en buenas condiciones. | `user_ID = 10`<br>`cart_id = 3`<br>`order_ID = 3`<br>`return_ID = 1` | `vw_trazabilidad_caso_2` | ✅ Cumple (10 pasos) |
| **Caso 3** | **Cancelación parcial, ajuste y reembolso parcial:** Carrito de 3 productos de la misma categoría (1–10 uds.), domicilio alternativo (*"Casa Papas"*), tarjeta digital Spin (16 dígitos), pago único en efectivo, orden atendida, cancelación de 1 producto, recálculo de orden, reembolso parcial y entrega en casa. | `user_ID = 331`<br>`cart_id = 4`<br>`order_ID = 4`<br>`shipment_ID = 5` | `vw_trazabilidad_caso_3` | ✅ Cumple (11 pasos) |
| **Caso 4** | **Compra mismo proveedor con punto de recolección:** Carrito de 3 productos del mismo proveedor (1–3 uds.), domicilio en hogar, cuenta de transferencia SPEI (16 dígitos), pago único en efectivo, orden atendida, intento de entrega sin destinatario y recolección exitosa en punto de entrega. | `user_ID = 100`<br>`cart_id = 5`<br>`order_ID = 5`<br>`shipment_ID = 6` | `vw_trazabilidad_caso_4` | ✅ Cumple (8 pasos) |
| **Caso 5** | **Compra fallida por falta de inventario y cupón:** Carrito de 1 producto del mismo proveedor (1–5 uds.), domicilio en hogar, método de pago con cupón de regalo, orden marcada como no atendida (`Unattended`) por falta de inventario, cancelación de la orden y reasignación del cupón al usuario. | `user_ID = 20`<br>`cart_id = 6`<br>`order_ID = 6` | `vw_trazabilidad_caso_5` | ✅ Cumple (6 pasos) |

---

## 📚 Diccionario de Datos y Auditoría de Volumetría

El Diccionario de Datos interactivo refleja con precisión forense la estructura y el contenido de `211126.sql`:

- Especificación completa de claves primarias ($PK$), foráneas ($FK$) y restricciones ($UNIQUE$, `NOT NULL`, `AUTO_INCREMENT`).
- Tipos de datos, longitudes, valores por defecto, dominios de estado y reglas de negocio por columna.
- Contabilización exacta de **registros insertados (`INSERT INTO`) por tabla** y vista previa de datos reales.

Accede a la versión interactiva completa en el [Diccionario de Datos y Modelo EER en GitHub Pages](https://aylin-luna.github.io/Practicas_BDN_240853/).

---

## ⚡ Guía de Instalación y Replicación

Sigue estos pasos para desplegar y validar la base de datos en tu entorno MySQL remoto o local:

1. **Clonar el repositorio:**
```bash
git clone https://github.com/Aylin-Luna/Practicas_BDN_240853.git
cd Practicas_BDN_240853
```

2. **Restaurar el respaldo completo en el servidor MySQL:**
```bash
mysql -u root -p -h TU_IP_VPS < 211126.sql
```

3. **Consultar y auditar las 5 vistas de trazabilidad:**
```sql
USE db_test;

SELECT * FROM vw_trazabilidad_caso_1 ORDER BY fecha_evento ASC;
SELECT * FROM vw_trazabilidad_caso_2 ORDER BY fecha_evento ASC;
SELECT * FROM vw_trazabilidad_caso_3 ORDER BY fecha_evento ASC;
SELECT * FROM vw_trazabilidad_caso_4 ORDER BY fecha_evento ASC;
SELECT * FROM vw_trazabilidad_caso_5 ORDER BY fecha_evento ASC;
```

4. **Visualizar el portal web localmente:**
```bash
python3 -m http.server 8080
# Abrir en navegador: http://localhost:8080
```

---

## 👥 Integrantes y Roles

- **Aylin Esteban Luna** - *Administradora de Base de Datos / Desarrollo SQL y Auditoría*