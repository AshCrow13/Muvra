# Wireframes MVP — Proyecto 7

> Especificación estructural y de flujos UX para las **5 pestañas principales** (`Rutinas`, `Calendario`, `Biblioteca`, `Progreso`, `Ajustes`), Planes (`/plans`), entrenamiento activo, detalle de ejercicio y ajustes. Paleta **Gris Oscuro (`#09090B` / `#18181B`) + Verde Esmeralda (`#10B981`)**, diseñada para **operación con una mano en el gimnasio** y **100% offline**.

---

## Principios de UX en gimnasio
1. **Zona inferior prioritaria (alcance del pulgar):** Los botones de acción principal (*Iniciar rutina*, *✓ Serie completada*, *-15s / +15s / Saltar*) viven en el tercio inferior de la pantalla.
2. **Mínimos toques por serie:** Al abrir un ejercicio, los inputs ya vienen prellenados con los valores de la sesión anterior o la sugerencia de progresión (`80 kg × 10`). Completar una serie toma **1 toque** en el botón `✓`.
3. **Transparencia:** Toda métrica de fatiga o recuperación se etiqueta explícitamente como *"Carga estimada (96h)"* / *"Recuperación orientativa"*.

---

## 1. Inicio / Hoy (`app/(tabs)/index.tsx`)

```text
+------------------------------------------+
| HOY                        [Lun, 15 Dic] |
+------------------------------------------+
| [!] Tienes una sesión sin finalizar      |  <-- Solo si finished_at IS NULL
|     "Empuje A" (hace 18 min) [Reanudar]  |
+------------------------------------------+
| CHECK-IN DIARIO                          |
| Energía:  [1] [2] [3*] [4] [5]           |
| Tiempo:   [30m] [45m] [60m*] [75m+]      |
| -> Plan: "Volumen estándar (60 min)"     |
+------------------------------------------+
| PRÓXIMA RUTINA                           |
| Empuje A • ~55 min • Pecho, Hombro, Tríc |
| [        INICIAR ENTRENAMIENTO         ] |
+------------------------------------------+
| [ + Entrenamiento libre ]                |
+------------------------------------------+
| ESTADO ORIENTATIVO (96h)                 |
| [Mini vista rápida / enlace a Progreso]  |
+------------------------------------------+
| [Rut.]  [Cal.]  [Bibl.]  [Prog.]  [Ajust.] |
+------------------------------------------+
```

- **Estado vacío (primer uso sin rutinas):** Reemplaza *Próxima Rutina* por un CTA claro: *"Crea tu primera rutina"* + *"Iniciar entrenamiento libre"*.

---

## 2. Biblioteca y Rutinas (`app/(tabs)/library.tsx`)

```text
+------------------------------------------+
| BIBLIOTECA                               |
| [   Mis Rutinas   ] [   Ejercicios*   ]  |
+------------------------------------------+
| [🔍 Buscar (ES / EN, sin tildes)...   ]  |
| Músculo: [Todos*] [Pecho] [Espalda] ...  |
| Equipo:  [Todos*] [Barra] [Manc.] ...    |
+------------------------------------------+
| Press de banca plano con barra           |
| Pecho • Barra • Compuesto            [>] |
+------------------------------------------+
| Sentadilla búlgara con mancuernas        |
| Cuádriceps, Glúteos • Mancuerna      [>] |
+------------------------------------------+
| ...                                      |
|                        [ + Crear ejercicio ]
+------------------------------------------+
| [Rut.]  [Cal.]  [Bibl.*] [Prog.]  [Ajust.] |
+------------------------------------------+
```

- **Segmento Mis Rutinas:** Tarjetas ordenables con duración estimada, músculos primarios, botones `[Editar]` / `[Iniciar]` y FAB `[ + Nueva rutina ]`.
- **Ejercicios personalizados:** Muestran un badge discreto `Personalizado` (`is_custom = 1`).

---

## 3. Entrenamiento Activo (`app/workout/[sessionId].tsx`) — Modal sin Tabs

```text
+------------------------------------------+
| Empuje A         00:24:12    [Finalizar] |  <-- Cabecera fija
+------------------------------------------+
| Press de banca plano con barra     [•••] |  <-- Menú: Sustituir/Nota/Superserie
| Anterior: 80 kg × 10, 10, 9   [+2.5 kg?] |  <-- Badge progresión (si aplica)
|                                          |
| Serie | Anterior |  kg   | Reps | RIR |✓ |
|   W   | 40 × 10  |  40   |  10  |  -  |✓ |
|   1   | 80 × 10  |  80   |  10  | [2] |✓*|
|   2   | 80 × 10  |  80   |  10  | [2] |[_]|
| [ + Añadir serie ]                       |
+------------------------------------------+
| Press inclinado con mancuernas     [•••] |
| Unidad: kg / manc.                       |  <-- Etiqueta según load_input_mode
| ...                                      |
+------------------------------------------+
| DESCANSO: 01:14   [-15s] [+15s] [Saltar] |  <-- Barra inferior persistente
+------------------------------------------+
```

- **Unilaterales (`per_side`):** Muestra etiqueta `por lado` y aclara con un microcopy breve que `✓` registra ambos lados.
- **Ejercicios por tiempo (`duration`):** Reemplaza columnas `kg / Reps` por `Segundos` (`45 s`) + botón rápido de cronómetro local.
- **Modal de Sustitución:** Lista alternativas ordenadas por similitud (músculo primario, `mechanic`, `force`, equipo disponible) + microcopy no médico si se sustituye por molestia.

---

## 4. Detalle de Ejercicio (`app/exercise/[id].tsx`)

```text
+------------------------------------------+
| [<] Sentadilla búlgara con mancuernas    |
+------------------------------------------+
| +--------------------------------------+ |
| |        [ Silueta 0 / 1 (1.4s) ]      | |  <-- Fondo gris oscuro #18181B
| |  [1/2 Inicio]           [Pausar / ↔] | |  <-- Respeta Reduce Motion
| +--------------------------------------+ |
| Cuádriceps, Glúteos • Por lado           |
+------------------------------------------+
| [ Técnica ]   [ Historial ]   [ PRs ]    |
+------------------------------------------+
| INSTRUCCIONES                            |
| 1. Colócate de espaldas a un banco...    |
| 2. Sostén las mancuernas...              |
|                                          |
| ERRORES FRECUENTES                       |
| • Colapsar la rodilla delantera → ...    |
+------------------------------------------+
```

---

## 5. Progreso y Mapa Corporal (`app/(tabs)/progress.tsx`)

```text
+------------------------------------------+
| PROGRESO                                 |
| [ Carga estimada (96h)* ] [ Vol. Sem. ]  |
+------------------------------------------+
| Vista: [Frontal*] [Posterior]   [H] [M]  |
|                                          |
|          ( Mapa Muscular SVG )           |
|     [Verde] [Amarillo] [Naranja] [Rojo]  |
| *Estimación orientativa; zonas agrupadas |
+------------------------------------------+
| Toca un músculo:                         |
| Cuádriceps • Carga estimada: 62%         |
| Recuperación orientativa: ~28 h rest.    |
| Último: Sentadilla trasera (hace 16 h)   |
+------------------------------------------+
| GRÁFICOS E HISTORIAL                     |
| • Progresión 1RM estimado (Epley ≤12 r)  |
| • Sesiones pasadas                       |
+------------------------------------------+
| [Rut.]  [Cal.]  [Bibl.]  [Prog.*] [Ajust.] |
+------------------------------------------+
```

---

## 6. Ajustes (`app/settings/index.tsx` y `licenses.tsx`)

- **Preferencias de entrenamiento:** Unidad (`kg` / `lb`), descanso global por defecto (`90 s`), factor de recuperación (`0.7`–`1.4`), género del mapa (`male` / `female`), equipamiento disponible.
- **Respaldo local:** Exportar JSON (`schema_version: 1`) / Importar JSON (reemplazo atómico en transacción).
- **Transparencia y legal:**
  - **Aviso de uso deportivo (no médico)** (texto completo).
  - **Licencias de código abierto** (`licenses.tsx` — atribuciones MIT / Unlicense).
  - Enlace a **Política de Privacidad** pública.
