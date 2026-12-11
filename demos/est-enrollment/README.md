# Demo: enrolamiento inicial de un dispositivo con EST

Muestra el dashboard de Lamassu (administrador) y una terminal de dispositivo.
Integrada en el quickstart
`content/docs/platform/iot-fleets/quickstarts/enroll-device(.es).mdx`.

| Qué | Dónde |
| --- | --- |
| Flow editable | `../est-enrollment.flow.json` |
| Datos sintéticos | Datos de ejemplo de monolithic, con el DMS `sample-dms-01` |
| Demo exportada y guías | `../../public/demos/est-enrollment/` (`en/es.json`, `guide.*.json`, `assets/`) |
| Componente | `app/components/est-enrollment-demo.tsx` (registrado en `app/routes/docs.tsx`) |

## Volver a grabar

La grabación actual usa la terminal integrada de la UI, habilitada con
`EXPERIMENTAL_WBTERM=true`. El flow guarda la URL y la dirección de red de la
ejecución original; vuelve a descubrirlas antes de grabar. Sigue
`.agents/skills/lamassu-ui-showcase/SKILL.md` y su referencia `runtime.md`
para preparar y verificar el entorno y la conectividad de la terminal.

Para esta grabación se configuró el DMS de ejemplo con JITP, `NO_AUTH`,
verificación de la firma de la CSR y el perfil `Device Certificates`. Sus
intervalos de renovación se fijaron en 30, 14 y 7 días. La clave del dispositivo
es P-384. Usa un identificador nuevo para cada ejecución de `inspect` y
`record`. `seed.sh` conserva la preparación de una versión anterior con otro
DMS y no prepara por sí solo esta grabación.

La grabación publicada usa autenticación inicial `NO_AUTH` por HTTP; el
quickstart utiliza `CLIENT_CERTIFICATE` sobre HTTPS.

Se grabó con OpenShowcase 0.6.2 sobre el clon temporal de `v4` en la revisión
`86717734` y la imagen local `ghcr.io/lamassuiot/lamassu-ui:dev`. Se aplicaron
las dos adaptaciones temporales de captura 1× descritas en la guía de la skill.
