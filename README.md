# Decision Hub

Aplicación web multicriterio inspirada en Total Decision, construida con Next.js, React, TypeScript, Tailwind CSS y Zustand.

## Instalación

Requisitos:

- Node.js 20 o superior
- npm

Instala dependencias:

```bash
npm install
```

## Ejecución local

Inicia el servidor de desarrollo:

```bash
npm run dev
```

La aplicación quedará disponible normalmente en:

```bash
http://localhost:3000
```

## Build de producción

Verifica que el proyecto compile correctamente:

```bash
npm run build
```

Opcionalmente puedes revisar lint y tipos:

```bash
npm run lint
npm run typecheck
```

## Deploy en Vercel

1. Sube el repositorio a GitHub.
2. Entra a [Vercel](https://vercel.com/).
3. Crea un nuevo proyecto importando este repositorio.
4. Vercel detectará automáticamente Next.js.
5. Usa la configuración por defecto:
   - Build Command: `npm run build`
   - Output: `.next`
6. Despliega.

## Variables de entorno

La versión actual no requiere variables de entorno para funcionar.

Existe un archivo `.env.example` como referencia para futuras integraciones con backend, autenticación o servicios externos.

Si más adelante agregas variables:

1. defínelas localmente en `.env.local`
2. cárgalas también en la sección `Environment Variables` de Vercel
3. no subas claves privadas al repositorio

## Advertencia para usuarios de prueba

Esta aplicación está en fase de prueba.

- No ingresar información confidencial.
- La persistencia actual es principalmente local/offline.
- Los datos pueden cambiar durante iteraciones de prueba y validación.

## Scripts disponibles

```bash
npm run dev
npm run dev:turbo
npm run build
npm run start
npm run lint
npm run typecheck
```
