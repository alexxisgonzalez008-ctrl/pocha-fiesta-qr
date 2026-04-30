# 🎉 Fiesta QR Fotos

Aplicación web para que los invitados de una fiesta suban y compartan fotos del evento escaneando un código QR. Sin registro, sin complicaciones.

## ✨ Funcionalidades

- 📸 **Subir fotos** desde cámara o galería del celular
- 🖼️ **Galería masonry** con todas las fotos compartidas
- 🔍 **Vista ampliada** con lightbox
- ⬇️ **Descargar** fotos individuales
- 📤 **Compartir** fotos (Web Share API)
- 📱 **QR Code** generador con cartel A4 imprimible
- 🔒 **Panel admin** para gestionar fotos y subidas
- 📱 **Mobile-first** diseño optimizado para celulares

## 🛠️ Stack

- **Next.js 16** (App Router)
- **TypeScript**
- **Tailwind CSS v4**
- **Firebase Storage** + **Cloud Firestore**
- **Deploy en Vercel**

---

## 🚀 Instalación

### 1. Clonar e instalar

```bash
cd pocha
npm install
```

### 2. Crear proyecto en Firebase

1. Ir a [Firebase Console](https://console.firebase.google.com/)
2. Crear un proyecto nuevo (o usar uno existente)
3. Activar **Cloud Firestore** (modo producción)
4. Activar **Firebase Storage**
5. Crear una **app web** en el proyecto

### 3. Obtener credenciales

#### Credenciales del cliente (públicas)
En Firebase Console → Configuración del proyecto → General → Tu app web:
- Copiar `apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, `appId`

#### Credenciales del Admin SDK (privadas)
En Firebase Console → Configuración del proyecto → Cuentas de servicio:
- Click en "Generar nueva clave privada"
- Del JSON descargado necesitás: `project_id`, `client_email`, `private_key`

### 4. Configurar variables de entorno

Copiar `.env.example` a `.env.local` y completar:

```bash
cp .env.example .env.local
```

Completar los valores:

```env
# Firebase Client (público)
NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSy...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=tu-proyecto.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=tu-proyecto
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=tu-proyecto.firebasestorage.app
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abc123

# Firebase Admin (privado - del JSON descargado)
FIREBASE_PROJECT_ID=tu-proyecto
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@tu-proyecto.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"

# Admin
ADMIN_PASSWORD=tu-contraseña-segura

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_EVENT_NAME=La Fiesta de Pocha
```

### 5. Configurar reglas de Firebase

En Firebase Console:

#### Storage Rules
Copiar el contenido de `storage.rules` en Firebase Console → Storage → Reglas

#### Firestore Rules
Copiar el contenido de `firestore.rules` en Firebase Console → Firestore → Reglas

### 6. Correr localmente

```bash
npm run dev
```

Abrir [http://localhost:3000](http://localhost:3000)

---

## 📱 Generar el QR final

1. Desplegá la app en Vercel (ver abajo)
2. Ir a `/qr` en la app
3. Cambiar la URL a tu dominio de Vercel (ej: `https://fiesta-fotos.vercel.app`)
4. Descargar el QR como PNG
5. O imprimir directamente el cartel A4 con el botón "Imprimir cartel"

---

## 🚀 Deploy en Vercel

### 1. Subir a GitHub

```bash
git add .
git commit -m "Fiesta QR Fotos"
git remote add origin https://github.com/tu-usuario/fiesta-qr-fotos.git
git push -u origin main
```

### 2. Deploy en Vercel

1. Ir a [vercel.com](https://vercel.com)
2. Importar el repositorio de GitHub
3. En "Environment Variables", agregar **todas** las variables de `.env.local`
4. Deploy!

### 3. Actualizar la URL

Después del deploy, actualizar:
- `NEXT_PUBLIC_APP_URL` en Vercel → Settings → Environment Variables
- Redesplegar

---

## ⚙️ Personalización

### Cambiar nombre del evento

Opción 1: Variable de entorno
```env
NEXT_PUBLIC_EVENT_NAME=Mi Fiesta Increíble
```

Opción 2: Editar `src/lib/config.ts`
```ts
name: "Mi Fiesta Increíble",
```

### Cambiar contraseña admin

```env
ADMIN_PASSWORD=nueva-contraseña
```

### Cambiar límite de tamaño de archivo

Editar `src/lib/config.ts`:
```ts
maxFileSize: 20 * 1024 * 1024, // 20MB
```

### Cambiar textos del cartel QR

Editar `src/lib/config.ts`:
```ts
qrPoster: {
  line1: "Tu texto personalizado",
  line2: "Otra línea",
  footer: "🎉 ¡A divertirse!",
},
```

---

## 📁 Estructura del proyecto

```
src/
├── app/
│   ├── layout.tsx          # Layout raíz
│   ├── page.tsx            # Página principal
│   ├── globals.css         # Estilos globales
│   ├── subir/page.tsx      # Subir fotos
│   ├── galeria/page.tsx    # Galería de fotos
│   ├── admin/page.tsx      # Panel de admin
│   ├── qr/page.tsx         # Generador de QR
│   └── api/
│       ├── upload/route.ts     # API: subir fotos
│       ├── photos/route.ts     # API: listar/eliminar fotos
│       ├── download/route.ts   # API: descargar fotos
│       └── admin/
│           ├── login/route.ts  # API: login admin
│           └── config/route.ts # API: configuración
└── lib/
    ├── config.ts           # Configuración del evento
    ├── firebase-client.ts  # Firebase (cliente)
    └── firebase-admin.ts   # Firebase Admin (servidor)
```

## 🔒 Seguridad

- ✅ Validación de tipo de archivo (solo imágenes)
- ✅ Límite de tamaño por archivo (15MB)
- ✅ Nombres de archivo sanitizados (UUID)
- ✅ Admin protegido por contraseña
- ✅ Firebase Security Rules
- ✅ Subidas controlables desde el panel admin

---

## 📋 Checklist del invitado

1. ✅ Escanear QR
2. ✅ Entrar a la página
3. ✅ Subir fotos desde el celular
4. ✅ Ver fotos en la galería
5. ✅ Descargar una foto
6. ✅ Todo sin registrarse
