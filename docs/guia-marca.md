# Guía de marca de Banco Raíz

Usamos **Banco Raíz**, el nombre que ya aparece en la pantalla de inicio de sesión. El nombre del repositorio sigue siendo sistema-bancario-popular. Queda pendiente confirmar con el equipo el banco de referencia y la aprobación de esta guía.

| Uso | Color | Aplicación |
| --- | --- | --- |
| Primario | `#0B5394` | Enlaces, foco visible y acciones de marca |
| Primario oscuro | `#073763` | Encabezado, tarjeta de saldo y texto de acciones |
| Acento | `#F1C232` | Monograma y subrayado de la página activa |
| Fondo | `#F5F7FA` | Fondo de la aplicación |
| Superficie | `#FFFFFF` | Tarjetas, controles y tabla |
| Ingresos | `#166534` | Importe positivo con el texto «Ingreso» |
| Egresos | `#A51B2B` | Importe negativo con el texto «Egreso» |
| Avisos | `#854D0E` sobre `#FEF3C7` | Estado «Bloqueada» |

La tipografía principal es Inter si está instalada, con la pila de fuentes del sistema como respaldo. El archivo común `css/styles.css` declara la paleta principal en `@theme` para usar clases Tailwind como `bg-primario-oscuro`, `text-primario` y `font-sans`. Los componentes de banca personal reutilizan esos colores y definen tonos semánticos para texto dentro de `.finanzas`.

La marca combina un monograma «R» en azul oscuro sobre amarillo y el nombre Banco Raíz. El nombre visible identifica el destino del enlace. Conserva esa composición al reutilizar el encabezado en otros módulos.

En móvil, permite que la navegación, las tarjetas y los filtros cambien de fila. La región de la tabla tiene desplazamiento horizontal propio y admite foco de teclado. Mantén las etiquetas de los controles visibles y acompaña los colores de estado con texto.

