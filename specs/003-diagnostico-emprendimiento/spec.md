# Diagnóstico de emprendimiento (módulo 2)

**Origen**: Excel del CEIS "Diagnostico Emprendimiento.xlsx" (versión junio 2019): hojas de preguntas, radar, dimensiones con plan de acción y fuentes. **Alcance pedido**: implementar el módulo con la misma lógica y apariencia del módulo de perfil emprendedor (001/002), con un botón en el menú lateral e información en el inicio.

## Qué hace

- **Entrada** (`/emprendimiento`): explica qué se evalúa (15 dimensiones, 124 afirmaciones, unos 25 minutos), define las tres etapas, muestra el último resultado guardado (con "Ver mi resultado") y pide el **nombre del emprendimiento** (el Excel lo pedía; queda guardado con el resultado) para empezar o rehacer.
- **Diagnóstico** (`/emprendimiento/test/:dimension`): una dimensión por pantalla, barra de progreso "Dimensión n de 15", instrucciones del Excel al empezar, descripción desplegable de la dimensión, no se avanza con afirmaciones sin responder y las respuestas se conservan entre pantallas.
- **Resultado** (`/emprendimiento/resultado`): radar de 15 ejes (promedio de 1 a 4), tabla equivalente, resumen por etapa, una ficha por dimensión con su descripción y el plan de acción de la etapa en que está (más el de las otras etapas), fuentes y "Repetir el diagnóstico".
- **Guardado por usuario**: igual que el módulo 1 (historial por cuenta, último resultado al volver a ingresar, rehacer sin perder lo anterior).

## Reglas (del Excel)

- Escala por afirmación: 1 Desconocimiento, 2 Conocimiento básico, 3 Conocimiento intermedio, 4 Experto.
- **Puntaje de una dimensión = promedio de sus afirmaciones** (hoja de preguntas: `AVERAGE`). Afirmaciones por dimensión: 6, 6, 6, 4, 17, 14, 7, 6, 13, 7, 6, 12, 8, 6, 6 (124).
- **Etapa** (hoja del radar): promedio < 2,6 → **Preincubación**; de 2,6 a menos de 3,5 → **Incubación**; 3,5 o más → **Aceleración**. El Excel escribe los umbrales como `≤ 2,59`, `> 2,6 y < 3,49` y `≥ 3,5`, que deja huecos sin etapa; con 4 a 17 afirmaciones por dimensión ningún promedio alcanzable cae en esos huecos, así que la regla simplificada da el mismo resultado. Se calcula con enteros (sin errores de punto flotante).
- El Excel no calcula un puntaje global ni una etapa global del emprendimiento: tampoco se calcula aquí (solo el conteo de dimensiones por etapa).

## Decisiones propias (el Excel no las define)

- El radar numera los ejes (1 a 15) y el nombre de cada dimensión va en la tabla, en la tarjeta al pasar el cursor y en la ficha; con 15 nombres largos el radar sería ilegible en móvil.
- Las etapas se distinguen por texto y por color (pastel ámbar, azul y verde, con acento de alto contraste); el color nunca es la única señal.
- Los textos del Excel se transcribieron tal cual, **con sus erratas** ("las siguiente frases", "califiquela", "mas", "asi", "particialmente"…); `tools/extract-venture.py` solo normaliza espacios.
- El menú lateral conserva "Test Diagnóstico" (perfil emprendedor) y añade "Diagnóstico de emprendimiento" debajo. En el inicio hay una tarjeta por herramienta.

## Datos y contratos

- Contenido editable: `packages/core/content/venture.json` (se valida al arrancar: 15 dimensiones, ids `d.n` consecutivos, plan para las tres etapas, 3 referencias).
- Código compartido: `packages/core/src/venture.ts` (contenido, `scoreVenture`, `stageFor`, validación del envío).
- API: `POST /api/venture-submissions`, mismo patrón que `/api/submissions`: exige la sesión de Supabase (`Authorization: Bearer`), valida `{ ventureName, answers }` (124 respuestas enteras de 1 a 4; nombre de 2 a 120 caracteres), recalcula con `scoreVenture` e inserta con el JWT de la persona (RLS). Respuestas: 201 `{ id, ventureName, dimensions, createdAt }`, 400, 401, 405, 500.
- Base de datos: `supabase/migrations/20261202_diagnosticos_emprendimiento.sql` crea `diagnosticos_emprendimiento` (`id`, `user_id`, `venture_name`, `answers` jsonb con 124 claves, `result` jsonb con 15 elementos `{ id, average, stage }`, `created_at`), con RLS: cada persona solo inserta y lee lo suyo; sin update ni delete.

## Pendiente del solicitante

- Ejecutar la migración nueva en el proyecto de Supabase (prueba y producción). Sin ella el diagnóstico funciona pero no guarda.
- Revisar los textos del Excel que se muestran en pantalla y decidir si se corrigen las erratas.
- Confirmar si el nombre del emprendimiento debe ser obligatorio (hoy lo es) y si se necesita guardar algún dato más del Excel (cédula y nombre del emprendedor no se piden: salen de la cuenta).
