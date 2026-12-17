# Guía de marca de Banco Raíz

La página de Banco Popular de Colombia, compartida como captura de referencia por el equipo, inspira la combinación de azul petróleo, verde vivo, naranja y superficies claras. Banco Raíz utiliza un monograma propio con la letra «R» junto al nombre de la aplicación.

| Color | Valor | Uso |
| --- | --- | --- |
| Azul petróleo | `#104F61` | Encabezado y foco de teclado |
| Azul petróleo oscuro | `#0B3540` | Texto principal y panel de saldo |
| Verde vivo | `#2BD600` | Monograma y acento del panel de saldo |
| Naranja | `#FF9B32` | Indicador de navegación activa y foco sobre el encabezado oscuro |
| Gris claro | `#F4F8F8` | Fondo de la aplicación |
| Blanco | `#FFFFFF` | Superficies de tarjetas y texto sobre azul oscuro |

El verde y el naranja se aplican como acentos. Para texto sobre esos colores, usa el azul petróleo oscuro. Mantén las etiquetas visibles y un indicador de foco al navegar con el teclado.

La tipografía es Inter cuando está instalada, con la fuente del sistema como alternativa. Los colores y la tipografía se centralizan en `css/styles.css` mediante `@theme` de Tailwind. Usa clases como `bg-primario`, `bg-acento` y `text-primario-oscuro` para reutilizar la paleta.

## Referencia visual y logotipo

- Banco de referencia: [Banco Popular de Colombia](https://www.bancopopular.com.co/).
- Identidad utilizada en el prototipo: Banco Raíz.
- Archivo del logotipo usado en la navegación: [icono-nav-bar.png](../assets/img/icono-nav-bar.png).

![Logotipo de Banco Raíz](../assets/img/icono-nav-bar.png)

## Aplicación de la identidad visual

La configuración de Tailwind CSS 4 se encuentra en [css/styles.css](../css/styles.css), mediante `@theme`:

| Variable CSS | Valor | Clase de ejemplo |
| --- | --- | --- |
| `--color-primario` | `#104F61` | `bg-primario` |
| `--color-primario-oscuro` | `#0B3540` | `text-primario-oscuro` |
| `--color-secundario` | `#FF9B32` | `bg-secundario` |
| `--color-acento` | `#2BD600` | `bg-acento` |
| `--color-fondo` | `#F4F8F8` | `bg-fondo` |
| `--color-exito` | `#146B28` | `text-exito` |
| `--color-error` | `#B91C1C` | `text-error` |
| `--color-advertencia` | `#A54E00` | `text-advertencia` |

Banco Raíz es un prototipo educativo independiente y no debe confundirse con un sitio oficial de la entidad financiera.
