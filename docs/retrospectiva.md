# Retrospectiva del proyecto Banco Raíz

## ¿Qué salió bien?

- El trabajo se dividió en seis módulos y se distribuyó entre ROA, Daniel, Pineda y Juan Pablo, con ramas de trabajo diferenciadas.
- Se empleó Jira para organizar las épicas, responsabilidades y sprints, y GitHub para integrar cambios mediante Pull Requests y revisiones.
- La API simulada y las funciones de acceso a datos se centralizaron, lo que permitió integrar los módulos sin replicar la URL del backend.
- La revisión de la copia del 16 de diciembre de 2026 confirmó que las cuatro pruebas automatizadas existentes de dashboard e historial pasan y que Vite compila el proyecto.

## ¿Qué salió mal o presentó dificultades?

- La captura del tablero del Sprint 2 no se tomó antes de cerrar el sprint. Se recuperó el informe de actividades completadas como evidencia alternativa.
- JSON Server no garantiza transacciones atómicas. Una interrupción de red durante una transferencia puede dejar escrituras parciales, lo que exige verificar y conciliar movimientos y saldos.
- La integración de varios módulos exige acordar contratos de datos, estados de cuenta y formatos de movimientos para evitar inconsistencias.

## ¿Qué mejoraríamos?

- Tomar y guardar las evidencias de Jira antes de cerrar cada sprint.
- Coordinar desde el comienzo las estructuras de datos y las funciones compartidas, y realizar integraciones frecuentes con revisión de código.
- Ampliar las pruebas de casos límite y fallos de API, especialmente en operaciones, autenticación y cuentas.
- Si se evoluciona el prototipo en el futuro, usar un backend con autenticación y autorización del servidor y transacciones atómicas para las operaciones monetarias.
