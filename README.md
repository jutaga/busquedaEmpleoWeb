# devJobs

Bolsa de trabajo para desarrolladores web. Las empresas publican vacantes y las personas se postulan enviando su hoja de vida en PDF.

El proyecto está dividido en dos partes:

- **Backend:** una API REST con Node.js, Express y MongoDB.
- **Frontend:** una aplicación de React, en la carpeta `web/`.

## Qué se puede hacer

**Sin cuenta**
- Ver las vacantes publicadas, de la más reciente a la más antigua.
- Buscar por puesto, tecnología, empresa o ciudad. Los resultados salen por relevancia.
- Ver el detalle de una vacante: descripción, salario, tecnologías y tipo de contrato.
- Postularse con nombre, correo y hoja de vida en PDF.

**Con cuenta**
- Publicar vacantes con un editor de texto enriquecido.
- Editar o eliminar las vacantes propias.
- Ver los candidatos de cada vacante y descargar sus hojas de vida.
- Cambiar los datos del perfil y la contraseña.
- Restablecer la contraseña por correo si se olvida.

## Tecnologías

| Parte | Tecnologías |
|---|---|
| Backend | Node.js, Express 5, MongoDB con Mongoose, Passport (sesiones), bcrypt, express-validator, Multer, Nodemailer, sanitize-html |
| Frontend | React 19, Vite, React Router, TanStack Query, React Hook Form, Tiptap |
| Calidad | ESLint en el backend, Oxlint en el frontend |

## Requisitos

- Node.js 22 o posterior.
- Una base de datos MongoDB, en MongoDB Atlas o instalada en tu equipo.
- Una cuenta SMTP para enviar correos. En desarrollo sirve un buzón de pruebas como Mailtrap Sandbox.

## Instalación

1. Instala las dependencias del backend y del frontend:

   ```bash
   npm install
   npm --prefix web install
   ```

2. Copia la plantilla de variables de entorno y llena los valores:

   ```bash
   cp variables.env.example variables.env
   ```

3. En una terminal, levanta la API:

   ```bash
   npm start
   ```

4. En otra terminal, levanta el frontend:

   ```bash
   npm run web
   ```

5. Abre en el navegador la dirección que muestra Vite. Por defecto es `http://localhost:5173`.

En desarrollo, Vite reenvía las peticiones a `/api` hacia el backend. Así el navegador ve un solo sitio, no hace falta configurar CORS y las cookies de sesión funcionan.

## Variables de entorno

Todas van en `variables.env`, que no se sube al repositorio. La plantilla con los nombres está en `variables.env.example`.

| Variable | Para qué sirve |
|---|---|
| `PUERTO` | Puerto de la API. Por defecto, 5000. |
| `NODE_ENV` | `development` o `production`. |
| `FRONT_URL` | Dirección del frontend. Se usa para armar los enlaces de los correos. |
| `DATABASE` | Cadena de conexión de MongoDB, con el nombre de la base al final. |
| `SESSION_SECRET` | Clave para firmar la cookie de sesión. Usa una cadena larga y aleatoria. |
| `SESSION_KEY` | Nombre de la cookie de sesión. |
| `EMAIL_HOST`, `EMAIL_PORT` | Servidor SMTP. |
| `EMAIL_USER`, `EMAIL_PASS` | Usuario y contraseña del SMTP. |
| `EMAIL_FROM` | Remitente que ven las personas en los correos. |

## Scripts

Se ejecutan desde la raíz del proyecto.

| Comando | Qué hace |
|---|---|
| `npm start` | Levanta la API con nodemon, que la reinicia al guardar cambios. |
| `npm run web` | Levanta el frontend con Vite. |
| `npm run build` | Compila el frontend en `web/dist`. |
| `npm run lint` | Revisa el código del backend con ESLint. |
| `npm run lint:fix` | Corrige lo que ESLint puede arreglar solo. |

## Producción

1. Compila el frontend con `npm run build`.
2. Pon `NODE_ENV=production` en `variables.env`.
3. Arranca la API con `node index.js`.

Cuando existe la carpeta `web/dist`, Express sirve también el frontend, así que todo queda en un solo servidor y un solo puerto.

Para producción, cambia el SMTP de pruebas por uno real y apunta `FRONT_URL` al dominio público.

## Estructura

```
config/        conexión a MongoDB, Passport y correo
controllers/   lógica de cada endpoint
emails/        plantillas HTML de los correos
helpers/       funciones de apoyo: tokens, limpieza de HTML, archivos
middleware/    validaciones, sesión, subida de archivos y manejo de errores
models/        esquemas de Mongoose: usuarios y vacantes
routes/        rutas de la API
uploads/       hojas de vida subidas (no se sube al repositorio)
web/           frontend en React
  src/api/         llamadas a la API
  src/components/  piezas de la interfaz
  src/pages/       una página por ruta
  src/styles/      estilos
index.js       arranque del servidor
```

## Seguridad

- Las contraseñas se guardan con bcrypt, nunca en texto plano.
- Las sesiones se guardan en MongoDB, y la cookie es `httpOnly`.
- Todo lo que llega a la API se valida con express-validator. Mongoose tiene activado `sanitizeFilter` para bloquear la inyección de operadores en las consultas.
- La descripción de las vacantes se limpia con sanitize-html antes de guardarse, para que no se pueda inyectar código.
- Los enlaces para restablecer la contraseña vencen en una hora y sirven una sola vez. En la base solo se guarda su hash.
- Las hojas de vida no se sirven públicamente. Solo puede descargarlas la cuenta que publicó la vacante.
- Las respuestas públicas nunca incluyen los datos de los candidatos.

## Licencia

ISC
