# Guía de Compilación (APK / AAB) y Preparación Play Store — Muvra

> Documento listo para generar un **APK instalable directamente** (uso personal o compartir con amigos/portafolio) o completar los formularios de **Google Play Console** con un **AAB de producción** si decides publicarla en el futuro.

---

## 1. Generar APK para uso personal (sin Play Store)

Con `eas.json` ya configurado (`profile: "preview"` → `android.buildType: "apk"`):

```bash
# 1. Instalar/verificar EAS CLI e iniciar sesión en Expo
npm install -g eas-cli
eas login

# 2. Compilar APK instalable en cualquier Android
npx eas build -p android --profile preview
```

Al finalizar la compilación en EAS, descarga el `.apk` desde el enlace generado o el código QR e instálalo directamente en tu teléfono Android.

### Alternativa 100% local (Android Studio / SDK local)
```bash
npx expo prebuild --platform android
cd android && ./gradlew assembleRelease
```

---

## 2. Publicar Política de Privacidad en GitHub Pages (opcional para tienda)

El archivo autónomo ya está creado en [`docs/privacy-policy.html`](privacy-policy.html):
1. En tu repositorio de GitHub: **Settings → Pages → Build and deployment → Branch `main` / `/docs`**.
2. Tu URL pública quedará lista en `https://<tu-usuario>.github.io/<tu-repo>/privacy-policy.html`.

---

## 3. Respuestas exactas para Google Play Console (si decides publicar)

### A. *Data Safety* (Seguridad de los datos)
- **¿Tu app recopila o comparte alguno de los tipos de datos de usuario obligatorios?** → **No** (100% *local-first*, almacenamiento exclusivo en SQLite del dispositivo, sin analíticas, cuentas ni servidores).
- **¿Los datos se cifran en tránsito?** → No aplica (no hay transmisión de datos).

### B. *Health Apps Declaration* (Declaración de apps de salud)
- **Categoría a declarar:** **Activity and Fitness** exclusivamente.
- **No declarar:** *Health Connect*, sensores médicos, diagnóstico clínico ni telemetría fisiológica.
- **Coherencia:** Las métricas mostradas en la app se presentan explícitamente como *"Carga estimada (96h)"* y *"Recuperación orientativa"* con aviso visible de uso deportivo no médico en **Ajustes → Política de privacidad** y en **Rutinas**.

### C. Ficha de tienda sugerida (Español)
- **Título (máx. 30 caracteres):** `Muvra: Fuerza y Cardio`
- **Descripción corta (máx. 80 caracteres):** `Rutinas 100% offline: calendario, mapa muscular, progresión y respaldo JSON.`
- **Descripción larga:**
  > Muvra es un diario de entrenamiento físico 100% offline (*local-first*), sin cuentas, sin publicidad y sin suscripciones.
  >
  > **Funciones principales:**
  > - **Catálogo propio de 120 ejercicios:** fuerza, aeróbico (Zona 2) y movilidad, con instrucciones técnicas en español, errores frecuentes y siluetas visuales propias.
  > - **Planes predefinidos y Asistente por objetivo:** 6 planes listos para adoptar o generación personalizada según objetivo (hipertrofia, fuerza, pérdida de grasa o salud), días por semana, equipo y cardio.
  > - **Calendario semanal y mensual:** control de días programados, sesiones completadas y metas semanales de actividad física.
  > - **Entrenamiento activo rápido:** registro de series (`W`, `Working`, `D`, `F`), RIR, sugerencias de doble progresión / progresión lineal, sustitución rápida y temporizador de descanso con notificaciones locales.
  > - **Mapa muscular orientativo y gráficos:** carga estimada (96h), volumen semanal fraccional (7d), historial y tendencia de 1RM estimado.
  > - **Tus datos son tuyos:** exportación e importación local en formato JSON versionado.
  >
  > *Aviso: Herramienta de registro y guía deportiva orientativa. No sustituye valoración médica ni kinesiológica.*

### D. Compilación de producción (AAB) y Pruebas cerradas
```bash
npx eas build -p android --profile production
```
- Si usas una cuenta personal nueva de Google Play Console, recuerda el requisito de **pruebas cerradas** (12 testers durante 14 días continuos) antes de pasar a producción.
