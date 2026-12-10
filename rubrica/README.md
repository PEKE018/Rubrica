# Rubrica — Gestión de contactos y listas

[Next.js](https://nextjs.org) proyecto para organizar contactos y agruparlos en listas. Guarda los datos en `localStorage` del navegador, por lo que no requiere backend ni base de datos.

## 📋 Tabla de contenido

- [🛠️ Instalación](#-instalación)
- [🚀 Ejecución](#-ejecución)
- [📁 Estructura del proyecto](#-estructura-del-proyecto)
- [🔧 Variables de entorno](#-variables-de-entorno)

## 🛠️ Instalación

```bash
# Clona el repositorio
git clone <url-del-repositorio>
cd rubrica

# Instala las dependencias
npm install
# o
yarn install
# o
pnpm install
```

## 🚀 Ejecución

```bash
# Inicia el servidor de desarrollo
npm run dev
# o
yarn dev
# o
pnpm dev
# o
bun dev
```

Abre [http://localhost:3000](http://localhost:3000) en tu navegador para ver el resultado.

## 📁 Estructura del proyecto

```
rubrica/
├── .next/               # Build output (generado por Next.js)
├── app/                 # Rutas y páginas de Next.js 13+ (app router)
│   ├── contacto/        # CRUD de contactos
│   ├── listas/          # Gestión de listas de contactos
│   ├── acceso/          # Página de acceso
│   ├── contactoos/      # Listado de contactos
│   ├── nuevo/           # Formulario para crear contacto
│   ├── [id]/editar/     # Formulario de edición de contacto
│   └── page.tsx         # Página principal
├── components/          # Componentes de React reutilizables
│   └── ContactForm.tsx  # Formulario de contacto
├── lib/
│   ├── data.ts          # Tipos y funciones de datos (localStorage)
│   └── store.tsx        # Contexto de estado global
├── public/              # Archivos públicos (imágenes, etc.)
├── .env.example         # Variables de entorno de ejemplo
├── .gitignore           # Archivos y carpetas ignorados por Git
├── .prettierrc          # Configuración de Prettier
├── eslint.config.mjs    # Configuración de ESLint
├── next.config.ts       # Configuración de Next.js
├── package.json         # Dependencias y scripts
├── tsconfig.json        # Configuración de TypeScript
└── README.md            # Esta documentación
```

### Rutas principales

- `/` - Página principal con vista general
- `/contactos` - Listado y gestión de contactos
- `/listas` - Gestión de listas de contactos
- `/acceso` - Página de acceso
- `/contactos/nuevo` - Formulario para crear un nuevo contacto
- `/contactos/[id]/editar` - Formulario para editar un contacto existente

## 🔧 Variables de entorno

El proyecto usa `.env.example` para documentar las variables de entorno. Actualmente no requiere variables de entorno externas, ya que los datos se almacenan en `localStorage`. Si necesitas agregar alguna, crea un archivo `.env` en la raíz:

```
# .env.example (ya creado)
# NEXT_PUBLIC_EXAMPLE=
```

## 🛠️ Scripts disponibles

| Script | Descripción |
|--------|-------------|
| `npm run dev` | Inicia el servidor de desarrollo con Next.js |
| `npm run build` | Construye la aplicación para producción |
| `npm run start` | Inicia el servidor de producción |
| `npm run lint` | Ejecuta el linter ESLint |

## 📦 Dependencias principales

- `next` 16.5.1 - Framework de React
- `react` 19.3.1 - Biblioteca de UI
- `react-dom` 19.3.1 - Renderizado de React
- `tailwindcss` 4.3.3 - Framework de CSS
- `eslint` ^10 - Linter
- `prettier` ^3.10.2 - Formateador de código

## 🚀 Despliegue

El proyecto se puede desplegar fácilmente en [Vercel](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) desde los creadores de Next.js.