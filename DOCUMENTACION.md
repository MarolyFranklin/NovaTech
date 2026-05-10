# Documentación Técnica: Proyecto NovaTech

## 1. Descripción General
**NovaTech** es una plataforma de comercio electrónico (e-commerce) desarrollada como un proyecto de interfaces web. El sitio permite a los usuarios navegar por un catálogo de productos tecnológicos, gestionar un carrito de compras, registrarse como usuarios y completar un flujo de pago realista con validación de direcciones y métodos de pago.

## 2. Tecnologías Utilizadas
*   **Estructura**: HTML5 semántico.
*   **Estilos**: CSS3 (Vanilla CSS) con diseño responsivo (Mobile First).
*   **Lógica**: JavaScript (Vanilla JS, ES6+).
*   **Iconografía**: FontAwesome 6.5.1.
*   **Persistencia**: Web Storage API (LocalStorage y SessionStorage).

## 3. Arquitectura del Proyecto
La estructura de archivos se organiza de la siguiente manera:

*   `/index.html`: Página principal con carruseles y secciones destacadas.
*   `/productos.html`: Catálogo interactivo con filtros por categoría, precio y marca.
*   `/producto-detalle.html`: Ficha técnica y selección de variantes (colores/almacenamiento).
*   `/carrito.html`: Gestión de productos añadidos y flujo de checkout.
*   `/sobre-nosotros.html`: Información corporativa, FAQ y contacto.
*   `/iniciar-sesion.html` y `/registro.html`: Formularios de autenticación.
*   `/js/app.js`: Lógica principal del sitio, manejo de eventos y DOM.
*   `/js/novatech-store.js`: Módulo de gestión de datos y persistencia.
*   `/js/catalogo-fichas.js`: Base de datos de productos simulada.
*   `/css/estilos.css`: Estilos globales y componentes.
*   `/css/responsive.css`: Media queries para la adaptación a dispositivos móviles.

## 4. Funcionalidades Clave

### 4.1. Sistema de Almacenamiento (NovaTechStore)
El proyecto utiliza un sistema de persistencia personalizado basado en `localStorage` para datos permanentes (usuarios, direcciones, pedidos) y `sessionStorage` para la sesión activa del usuario.

### 4.2. Carrito de Compras
*   Cálculo dinámico de subtotales y totales.
*   Manejo de promociones y etiquetas de descuento.
*   **Lógica de Envío**: Costo base de $15.000 COP; envío gratuito para compras superiores a $400.000 COP.

### 4.3. Flujo de Pago (Checkout)
*   **Validación de Dirección**: Es obligatorio tener al menos una dirección registrada en el perfil para poder proceder al pago.
*   **Selección Dinámica**: El usuario puede elegir entre sus direcciones guardadas en el momento del pago.
*   **Métodos de Pago**: Soporte para tarjetas y transferencias (Nequi, Daviplata, etc.).
*   **Comprobantes**: Para métodos de transferencia, se integra un campo de carga de archivos para adjuntar el comprobante de pago.

### 4.4. Notificaciones Personalizadas
Se ha reemplazado el uso de `window.alert` por un sistema de notificaciones estilo **Toast**, integrado visualmente con la paleta de colores de la marca para una experiencia más fluida.

## 5. Guía de Uso y Ejecución

### Requisito de Seguridad (CORS/file://)
Debido a las políticas de seguridad de los navegadores modernos sobre el protocolo `file://`, algunas funcionalidades (como el acceso a `localStorage` en entornos de previsualización) pueden verse restringidas.

**Se recomienda encarecidamente ejecutar el proyecto usando un servidor local:**
1.  En VS Code, utiliza la extensión **"Live Server"**.
2.  Haz clic derecho en `index.html` -> `Open with Live Server`.
3.  Accede a través de `http://127.0.0.1:5500`.

## 6. Autores
*   **Desarrollador**: Maroly Franklin Lemus
*   **Proyecto**: Aula Interfaces II
