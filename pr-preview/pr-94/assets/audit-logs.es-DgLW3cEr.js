import{j as e}from"./index-DqgIL_Rv.js";let r=`

Lamassu instrumenta las operaciones mutables de sus servicios con eventos de auditoría. Cada evento describe la operación, los principales que coincidieron, la <del className="lm-diff-del">entrada</del><ins className="lm-diff-ins">petición</ins>, el resultado<del className="lm-diff-del"> y si terminó con</del><ins className="lm-diff-ins">, el desenlace y, en caso de fallo, el</ins> error.

Qué contiene un evento [#qué-contiene-un-evento]

El cuerpo de auditoría incluye:

* <code>input</code>: datos recibidos por la operación;
* <code>has\\_error</code>: indica si el servicio devolvió un error;
* <code>output</code>: resultado producido o mensaje de error;
* <code>principals</code>: a quién se atribuye la operación. El campo siempre está poblado: el identificador del principal que coincidió en peticiones autorizadas; valores con prefijo <code>system:</code> para llamadas internas entre servicios, tareas en segundo plano y gestores del bus de eventos; <code>x509:\\<CN>/\\<serial></code> para la autenticación EST con certificado de cliente (<code>x509-unverified:</code> cuando la autenticación falló); <code>webhook:\\<nombre></code> (o <code>webhook:\\<host></code> cuando el webhook no tiene nombre) para la autenticación EST por webhook; <code>anonymous</code> para EST sin autenticación; y <code>unknown</code> cuando no hay identidad disponible. La autenticación EST combinada puede listar varios principales.
* <code>action</code>: la operación auditada, por ejemplo <code>ca.create</code>;
* <code>outcome</code>: si la operación terminó con éxito o con fallo;
* <code>error</code>: presente solo en caso de fallo. Un objeto con <code>code</code> y <code>message</code>;
* <code>request</code>: copia redactada de la entrada. Ausente cuando la redacción no pudo completarse;
* <code>result</code>: copia redactada de la salida. Presente solo con éxito, y solo cuando la operación produjo salida.

<del className="lm-diff-del">Las operaciones correctas publican el tipo de operación con prefijo <code>audit.</code>. Los fallos publican el mismo tipo con sufijo <code>.error</code>: un <code>audit.dms.create</code> correcto corresponde al tipo de fallo <code>audit.dms.create.error</code></del><ins className="lm-diff-ins">Cada registro de una acción publica un único tipo, <code>audit.\\<action></code> (por ejemplo <code>audit.dms.create</code>). Los fallos publican el mismo tipo, diferenciado por <code>outcome</code> y el campo <code>error</code>; los antiguos tipos de fallo <code>audit.\\<action>.error</code> ya no existen</ins>. El evento CloudEvents añade, además, fuente, identificador, fecha y tipo. Su <code>subject</code> nombra el recurso afectado, por ejemplo <code>ca/\\<id></code>, <code>certificate/\\<serial></code>, <code>profile/\\<id></code>, <code>kms/\\<uuid></code>, <code>device/\\<id></code>, <code>device-group/\\<id></code>, <code>dms/\\<id></code> o <code>crl/\\<ca-id></code>. Un fallo de creación sin salida no tiene subject. Los registros de una misma operación en distintos servicios comparten además el mismo <code>traceid</code> de CloudEvents, de modo que puedes seguir una operación de extremo a extremo.

<div className="lm-diff-del lm-diff-block">
  <Callout type="warn" title="Actualiza los consumidores que filtran por tipos .error">
    El tipo de fallo cambió de forma: ahora lleva el prefijo <code>audit.</code> en lugar de ser el tipo de operación sin más con sufijo <code>.error</code>. Los consumidores o suscripciones almacenadas que filtran por tipos de operación terminados en <code>.error</code> deben actualizarse a mano para coincidir con <code>audit.\\<tipo>.error</code>; no se produce ningún renombrado automático.
  </Callout>
</div>

<div className="lm-diff-ins lm-diff-block">
  <Callout type="warn" title="Cambio disruptivo: los tipos de fallo .error desaparecen">
    Los registros de fallo antes llevaban su propio tipo de evento <code>audit.\\<type>.error</code>. Esos tipos ya no existen. Las suscripciones almacenadas en Alerts y los consumidores directos del bus de eventos que coincidan con <code>audit.\\<type>.error</code> (o con un <code>\\<type>.error</code> sin más) deben actualizarse a mano para que coincidan con <code>audit.\\<type></code> y comprueben <code>outcome</code> para detectar los fallos. Las condiciones que dependan de los antiguos campos <code>has\\_error</code>, <code>input</code> y <code>output</code> dejan de comportarse como antes y también deben actualizarse a mano; no existe migración automática.
  </Callout>
</div>

<Callout type="info" title="Se auditan también los intentos fallidos">
  Los middlewares publican el registro después de ejecutar la operación, tanto si tuvo éxito como si devolvió un error. Esto permite investigar intentos además de cambios confirmados.
</Callout>

<div className="lm-diff-ins lm-diff-block">
  En caso de fallo, <code>error.code</code> vale uno de: <code>validation</code> (entrada incorrecta, HTTP 400/422), <code>unauthorized</code> (401), <code>forbidden</code> (403), <code>not\\_found</code> (404), <code>conflict</code> (409) o <code>unavailable</code> (503). Cualquier otro caso, incluidas por ahora las rechazadas EST, es <code>internal</code>; el texto legible queda en <code>error.message</code>.
</div>

Cobertura [#cobertura]

El backend aplica auditoría a mutaciones de:

* autoridades, certificados y perfiles de emisión;
* claves y motores KMS;
* dispositivos e identidades;
* DMS y operaciones de enrolamiento;
* funciones de validación y CRL;
* principales, políticas y concesiones de autorización.

No confundas estos eventos con los eventos de dominio. Un evento de dominio comunica que un recurso cambió para que otro componente reaccione; el evento de auditoría conserva contexto de entrada, salida y principal para investigación.

Publicación y persistencia [#publicación-y-persistencia]

Los servicios publican auditoría en el bus de eventos cuando su PublisherEventBus está habilitado. El código del backend no implementa un archivo de auditoría consultable y durable por sí solo.

<Callout type="warn" title="El bus no sustituye a un archivo de cumplimiento">
  Si necesitas retención, búsquedas, protección contra alteraciones o exportación regulatoria, conecta un consumidor que persista los eventos en el sistema aprobado por tu organización.
</Callout>

Diseña el consumidor para:

* suscribirse a los tipos <code>audit.#</code>, que cubren <del className="lm-diff-del">tanto</del><ins className="lm-diff-ins">todos</ins> los registros <del className="lm-diff-del">correctos como los registros de fallo <code>audit.\\<tipo>.error</code></del><ins className="lm-diff-ins">de todas las acciones, tanto de éxito como de fallo</ins>;
* conservar el CloudEvent completo sin modificar;
* registrar el momento de ingestión y detectar duplicados por ID;
* cifrar en tránsito y en reposo;
* limitar lectura y borrado a un rol separado del operador de PKI;
* aplicar una política explícita de retención y legal hold;
* alertar si deja de consumir o aumenta la cola pendiente.

Datos sensibles [#datos-sensibles]

Los campos <del className="lm-diff-del">input y output</del><ins className="lm-diff-ins"><code>request</code> y <code>result</code></ins> pueden contener sujetos, metadatos, material público, configuración o mensajes de error. Evalúa su clasificación antes de enviarlos a una plataforma externa.

<div className="lm-diff-del lm-diff-block">
  <Callout type="warn" title="Los registros de DMS pueden incluir credenciales de webhook">
    Los registros de auditoría de operaciones de DMS (como <code>dms.create</code>, <code>dms.update</code>, <code>dms.metadata.update</code> y <code>dms.bind-device-id</code>) incluyen actualmente la entrada y salida completas del DMS, que pueden contener credenciales de webhook. Restringe quién puede consumir el flujo de auditoría y aplica redacción en el destino.
  </Callout>
</div>

<div className="lm-diff-ins lm-diff-block">
  <Callout type="warn" title="Las credenciales conocidas se eliminan antes de publicar, de forma fail-closed">
    Las credenciales conocidas se eliminan de <code>request</code> y <code>result</code> antes de su publicación: secretos de cliente de webhook, claves mTLS y API keys, claves de CA importadas, claves privadas importadas y claves mTLS de clientes EST. Si la eliminación no puede completarse, el registro se publica igualmente sin <code>request</code> ni <code>result</code> y con <code>redacted</code> con valor <code>failed</code>.
  </Callout>
</div>

No registres claves privadas, secretos de proveedores ni tokens completos en automatizaciones que rodean a Lamassu. Restringe la exportación y aplica redacción en el destino sin destruir los campos necesarios para atribución.

Una investigación reproducible [#una-investigación-reproducible]

<Steps>
  <Step>
    Acota el intervalo [#acota-el-intervalo]

    Parte de la hora reportada y normaliza todas las fuentes a UTC.
  </Step>

  <Step>
    Identifica la operación [#identifica-la-operación]

    Filtra por tipo de evento, fuente de servicio e identificador del recurso.
  </Step>

  <Step>
    Atribuye el principal [#atribuye-el-principal]

    Revisa principals y correlaciónalo con el proveedor OIDC o la identidad X.509 vigente en ese momento.
  </Step>

  <Step>
    Compara intención y resultado [#compara-intención-y-resultado]

    Contrasta <del className="lm-diff-del">input, has\\_error y output</del><ins className="lm-diff-ins"><code>request</code>, <code>outcome</code>/<code>error</code> y <code>result</code></ins>. Un intento fallido no <del className="lm-diff-del">implica</del><ins className="lm-diff-ins">significa</ins> que el recurso haya cambiado.
  </Step>

  <Step>
    Sigue el efecto [#sigue-el-efecto]

    Busca los eventos de dominio y registros del servicio que compartan recurso y ventana temporal. En una revocación de CA, incluye las operaciones en cascada.
  </Step>
</Steps>

Verificación periódica [#verificación-periódica]

Genera una mutación controlada en un entorno de prueba y comprueba que:

1. aparece un evento de auditoría correcto;
2. el principal coincide con la identidad utilizada;
3. el consumidor lo persiste una sola vez;
4. puede recuperarse por recurso, actor y periodo;
5. una interrupción del consumidor produce una alerta.

Para métricas, trazas y logs técnicos del despliegue, consulta [Resolución de problemas](/docs/deployment/troubleshooting). La auditoría responde a “quién intentó cambiar qué”; la observabilidad explica cómo se comportó el sistema.
`,t={title:"Registros de auditoría",description:"Entiende qué eventos de auditoría genera Lamassu y cómo convertirlos en una pista durable."},l={isNew:!1,changes:21,title:void 0,description:void 0},u={contents:[{heading:void 0,content:"Lamassu instrumenta las operaciones mutables de sus servicios con eventos de auditoría. Cada evento describe la operación, los principales que coincidieron, la petición, el resultado, el desenlace y, en caso de fallo, el error."},{heading:"qué-contiene-un-evento",content:"El cuerpo de auditoría incluye:"},{heading:"qué-contiene-un-evento",content:"principals: a quién se atribuye la operación. El campo siempre está poblado: el identificador del principal que coincidió en peticiones autorizadas; valores con prefijo system: para llamadas internas entre servicios, tareas en segundo plano y gestores del bus de eventos; x509:\\<CN>/\\<serial> para la autenticación EST con certificado de cliente (x509-unverified: cuando la autenticación falló); webhook:\\<nombre> (o webhook:\\<host> cuando el webhook no tiene nombre) para la autenticación EST por webhook; anonymous para EST sin autenticación; y unknown cuando no hay identidad disponible. La autenticación EST combinada puede listar varios principales."},{heading:"qué-contiene-un-evento",content:"action: la operación auditada, por ejemplo ca.create;"},{heading:"qué-contiene-un-evento",content:"outcome: si la operación terminó con éxito o con fallo;"},{heading:"qué-contiene-un-evento",content:"error: presente solo en caso de fallo. Un objeto con code y message;"},{heading:"qué-contiene-un-evento",content:"request: copia redactada de la entrada. Ausente cuando la redacción no pudo completarse;"},{heading:"qué-contiene-un-evento",content:"result: copia redactada de la salida. Presente solo con éxito, y solo cuando la operación produjo salida."},{heading:"qué-contiene-un-evento",content:"Cada registro de una acción publica un único tipo, audit.\\<action> (por ejemplo audit.dms.create). Los fallos publican el mismo tipo, diferenciado por outcome y el campo error; los antiguos tipos de fallo audit.\\<action>.error ya no existen. El evento CloudEvents añade, además, fuente, identificador, fecha y tipo. Su subject nombra el recurso afectado, por ejemplo ca/\\<id>, certificate/\\<serial>, profile/\\<id>, kms/\\<uuid>, device/\\<id>, device-group/\\<id>, dms/\\<id> o crl/\\<ca-id>. Un fallo de creación sin salida no tiene subject. Los registros de una misma operación en distintos servicios comparten además el mismo traceid de CloudEvents, de modo que puedes seguir una operación de extremo a extremo."},{heading:"qué-contiene-un-evento",content:"Los registros de fallo antes llevaban su propio tipo de evento audit.\\<type>.error. Esos tipos ya no existen. Las suscripciones almacenadas en Alerts y los consumidores directos del bus de eventos que coincidan con audit.\\<type>.error (o con un \\<type>.error sin más) deben actualizarse a mano para que coincidan con audit.\\<type> y comprueben outcome para detectar los fallos. Las condiciones que dependan de los antiguos campos has\\_error, input y output dejan de comportarse como antes y también deben actualizarse a mano; no existe migración automática."},{heading:"qué-contiene-un-evento",content:"Los middlewares publican el registro después de ejecutar la operación, tanto si tuvo éxito como si devolvió un error. Esto permite investigar intentos además de cambios confirmados."},{heading:"qué-contiene-un-evento",content:"En caso de fallo, error.code vale uno de: validation (entrada incorrecta, HTTP 400/422), unauthorized (401), forbidden (403), not\\_found (404), conflict (409) o unavailable (503). Cualquier otro caso, incluidas por ahora las rechazadas EST, es internal; el texto legible queda en error.message."},{heading:"cobertura",content:"El backend aplica auditoría a mutaciones de:"},{heading:"cobertura",content:"autoridades, certificados y perfiles de emisión;"},{heading:"cobertura",content:"claves y motores KMS;"},{heading:"cobertura",content:"dispositivos e identidades;"},{heading:"cobertura",content:"DMS y operaciones de enrolamiento;"},{heading:"cobertura",content:"funciones de validación y CRL;"},{heading:"cobertura",content:"principales, políticas y concesiones de autorización."},{heading:"cobertura",content:"No confundas estos eventos con los eventos de dominio. Un evento de dominio comunica que un recurso cambió para que otro componente reaccione; el evento de auditoría conserva contexto de entrada, salida y principal para investigación."},{heading:"publicación-y-persistencia",content:"Los servicios publican auditoría en el bus de eventos cuando su PublisherEventBus está habilitado. El código del backend no implementa un archivo de auditoría consultable y durable por sí solo."},{heading:"publicación-y-persistencia",content:"Si necesitas retención, búsquedas, protección contra alteraciones o exportación regulatoria, conecta un consumidor que persista los eventos en el sistema aprobado por tu organización."},{heading:"publicación-y-persistencia",content:"Diseña el consumidor para:"},{heading:"publicación-y-persistencia",content:"suscribirse a los tipos audit.#, que cubren todos los registros de todas las acciones, tanto de éxito como de fallo;"},{heading:"publicación-y-persistencia",content:"conservar el CloudEvent completo sin modificar;"},{heading:"publicación-y-persistencia",content:"registrar el momento de ingestión y detectar duplicados por ID;"},{heading:"publicación-y-persistencia",content:"cifrar en tránsito y en reposo;"},{heading:"publicación-y-persistencia",content:"limitar lectura y borrado a un rol separado del operador de PKI;"},{heading:"publicación-y-persistencia",content:"aplicar una política explícita de retención y legal hold;"},{heading:"publicación-y-persistencia",content:"alertar si deja de consumir o aumenta la cola pendiente."},{heading:"datos-sensibles",content:"Los campos request y result pueden contener sujetos, metadatos, material público, configuración o mensajes de error. Evalúa su clasificación antes de enviarlos a una plataforma externa."},{heading:"datos-sensibles",content:"Las credenciales conocidas se eliminan de request y result antes de su publicación: secretos de cliente de webhook, claves mTLS y API keys, claves de CA importadas, claves privadas importadas y claves mTLS de clientes EST. Si la eliminación no puede completarse, el registro se publica igualmente sin request ni result y con redacted con valor failed."},{heading:"datos-sensibles",content:"No registres claves privadas, secretos de proveedores ni tokens completos en automatizaciones que rodean a Lamassu. Restringe la exportación y aplica redacción en el destino sin destruir los campos necesarios para atribución."},{heading:"acota-el-intervalo",content:"Parte de la hora reportada y normaliza todas las fuentes a UTC."},{heading:"identifica-la-operación",content:"Filtra por tipo de evento, fuente de servicio e identificador del recurso."},{heading:"atribuye-el-principal",content:"Revisa principals y correlaciónalo con el proveedor OIDC o la identidad X.509 vigente en ese momento."},{heading:"compara-intención-y-resultado",content:"Contrasta request, outcome/error y result. Un intento fallido no significa que el recurso haya cambiado."},{heading:"sigue-el-efecto",content:"Busca los eventos de dominio y registros del servicio que compartan recurso y ventana temporal. En una revocación de CA, incluye las operaciones en cascada."},{heading:"verificación-periódica",content:"Genera una mutación controlada en un entorno de prueba y comprueba que:"},{heading:"verificación-periódica",content:"aparece un evento de auditoría correcto;"},{heading:"verificación-periódica",content:"el principal coincide con la identidad utilizada;"},{heading:"verificación-periódica",content:"el consumidor lo persiste una sola vez;"},{heading:"verificación-periódica",content:"puede recuperarse por recurso, actor y periodo;"},{heading:"verificación-periódica",content:"una interrupción del consumidor produce una alerta."},{heading:"verificación-periódica",content:"Para métricas, trazas y logs técnicos del despliegue, consulta Resolución de problemas. La auditoría responde a “quién intentó cambiar qué”; la observabilidad explica cómo se comportó el sistema."}],headings:[{id:"qué-contiene-un-evento",content:"Qué contiene un evento"},{id:"cobertura",content:"Cobertura"},{id:"publicación-y-persistencia",content:"Publicación y persistencia"},{id:"datos-sensibles",content:"Datos sensibles"},{id:"una-investigación-reproducible",content:"Una investigación reproducible"},{id:"acota-el-intervalo",content:"Acota el intervalo"},{id:"identifica-la-operación",content:"Identifica la operación"},{id:"atribuye-el-principal",content:"Atribuye el principal"},{id:"compara-intención-y-resultado",content:"Compara intención y resultado"},{id:"sigue-el-efecto",content:"Sigue el efecto"},{id:"verificación-periódica",content:"Verificación periódica"}]};const p=[{depth:2,url:"#qué-contiene-un-evento",title:e.jsx(e.Fragment,{children:"Qué contiene un evento"})},{depth:2,url:"#cobertura",title:e.jsx(e.Fragment,{children:"Cobertura"})},{depth:2,url:"#publicación-y-persistencia",title:e.jsx(e.Fragment,{children:"Publicación y persistencia"})},{depth:2,url:"#datos-sensibles",title:e.jsx(e.Fragment,{children:"Datos sensibles"})},{depth:2,url:"#una-investigación-reproducible",title:e.jsx(e.Fragment,{children:"Una investigación reproducible"})},{depth:3,url:"#acota-el-intervalo",title:e.jsx(e.Fragment,{children:"Acota el intervalo"})},{depth:3,url:"#identifica-la-operación",title:e.jsx(e.Fragment,{children:"Identifica la operación"})},{depth:3,url:"#atribuye-el-principal",title:e.jsx(e.Fragment,{children:"Atribuye el principal"})},{depth:3,url:"#compara-intención-y-resultado",title:e.jsx(e.Fragment,{children:"Compara intención y resultado"})},{depth:3,url:"#sigue-el-efecto",title:e.jsx(e.Fragment,{children:"Sigue el efecto"})},{depth:2,url:"#verificación-periódica",title:e.jsx(e.Fragment,{children:"Verificación periódica"})}];function d(o){const i={a:"a",code:"code",del:"del",div:"div",h2:"h2",h3:"h3",ins:"ins",li:"li",ol:"ol",p:"p",ul:"ul",...o.components},{Callout:n,Step:a,Steps:s}=i;return n||c("Callout"),a||c("Step"),s||c("Steps"),e.jsxs(e.Fragment,{children:[e.jsxs(i.p,{children:["Lamassu instrumenta las operaciones mutables de sus servicios con eventos de auditoría. Cada evento describe la operación, los principales que coincidieron, la ",e.jsx(i.del,{className:"lm-diff-del",children:"entrada"}),e.jsx(i.ins,{className:"lm-diff-ins",children:"petición"}),", el resultado",e.jsx(i.del,{className:"lm-diff-del",children:" y si terminó con"}),e.jsx(i.ins,{className:"lm-diff-ins",children:", el desenlace y, en caso de fallo, el"})," error."]}),`
`,e.jsx(i.h2,{id:"qué-contiene-un-evento",children:"Qué contiene un evento"}),`
`,e.jsx(i.p,{children:"El cuerpo de auditoría incluye:"}),`
`,e.jsxs(i.ul,{children:[`
`,e.jsxs(i.li,{className:"lm-diff-del lm-diff-block",children:[e.jsx(i.code,{children:"input"}),": datos recibidos por la operación;"]}),`
`,e.jsxs(i.li,{className:"lm-diff-del lm-diff-block",children:[e.jsx(i.code,{children:"has_error"}),": indica si el servicio devolvió un error;"]}),`
`,e.jsxs(i.li,{className:"lm-diff-del lm-diff-block",children:[e.jsx(i.code,{children:"output"}),": resultado producido o mensaje de error;"]}),`
`,e.jsxs(i.li,{children:[e.jsx("code",{children:"principals"}),": a quién se atribuye la operación. El campo siempre está poblado: el identificador del principal que coincidió en peticiones autorizadas; valores con prefijo ",e.jsx("code",{children:"system:"})," para llamadas internas entre servicios, tareas en segundo plano y gestores del bus de eventos; ",e.jsx("code",{children:"x509:<CN>/<serial>"})," para la autenticación EST con certificado de cliente (",e.jsx("code",{children:"x509-unverified:"})," cuando la autenticación falló); ",e.jsx("code",{children:"webhook:<nombre>"})," (o ",e.jsx("code",{children:"webhook:<host>"})," cuando el webhook no tiene nombre) para la autenticación EST por webhook; ",e.jsx("code",{children:"anonymous"})," para EST sin autenticación; y ",e.jsx("code",{children:"unknown"})," cuando no hay identidad disponible. La autenticación EST combinada puede listar varios principales."]}),`
`,e.jsxs(i.li,{className:"lm-diff-ins lm-diff-block",children:[e.jsx("code",{children:"action"}),": la operación auditada, por ejemplo ",e.jsx("code",{children:"ca.create"}),";"]}),`
`,e.jsxs(i.li,{className:"lm-diff-ins lm-diff-block",children:[e.jsx("code",{children:"outcome"}),": si la operación terminó con éxito o con fallo;"]}),`
`,e.jsxs(i.li,{className:"lm-diff-ins lm-diff-block",children:[e.jsx("code",{children:"error"}),": presente solo en caso de fallo. Un objeto con ",e.jsx("code",{children:"code"})," y ",e.jsx("code",{children:"message"}),";"]}),`
`,e.jsxs(i.li,{className:"lm-diff-ins lm-diff-block",children:[e.jsx("code",{children:"request"}),": copia redactada de la entrada. Ausente cuando la redacción no pudo completarse;"]}),`
`,e.jsxs(i.li,{className:"lm-diff-ins lm-diff-block",children:[e.jsx("code",{children:"result"}),": copia redactada de la salida. Presente solo con éxito, y solo cuando la operación produjo salida."]}),`
`]}),`
`,e.jsxs(i.p,{children:[e.jsxs(i.del,{className:"lm-diff-del",children:["Las operaciones correctas publican el tipo de operación con prefijo ",e.jsx(i.code,{children:"audit."}),". Los fallos publican el mismo tipo con sufijo ",e.jsx(i.code,{children:".error"}),": un ",e.jsx(i.code,{children:"audit.dms.create"})," correcto corresponde al tipo de fallo ",e.jsx(i.code,{children:"audit.dms.create.error"})]}),e.jsxs(i.ins,{className:"lm-diff-ins",children:["Cada registro de una acción publica un único tipo, ",e.jsx("code",{children:"audit.<action>"})," (por ejemplo ",e.jsx("code",{children:"audit.dms.create"}),"). Los fallos publican el mismo tipo, diferenciado por ",e.jsx("code",{children:"outcome"})," y el campo ",e.jsx("code",{children:"error"}),"; los antiguos tipos de fallo ",e.jsx("code",{children:"audit.<action>.error"})," ya no existen"]}),". El evento CloudEvents añade, además, fuente, identificador, fecha y tipo. Su ",e.jsx("code",{children:"subject"})," nombra el recurso afectado, por ejemplo ",e.jsx("code",{children:"ca/<id>"}),", ",e.jsx("code",{children:"certificate/<serial>"}),", ",e.jsx("code",{children:"profile/<id>"}),", ",e.jsx("code",{children:"kms/<uuid>"}),", ",e.jsx("code",{children:"device/<id>"}),", ",e.jsx("code",{children:"device-group/<id>"}),", ",e.jsx("code",{children:"dms/<id>"})," o ",e.jsx("code",{children:"crl/<ca-id>"}),". Un fallo de creación sin salida no tiene subject. Los registros de una misma operación en distintos servicios comparten además el mismo ",e.jsx("code",{children:"traceid"})," de CloudEvents, de modo que puedes seguir una operación de extremo a extremo."]}),`
`,e.jsx(i.div,{className:"lm-diff-del lm-diff-block",children:e.jsx(n,{type:"warn",title:"Actualiza los consumidores que filtran por tipos .error",children:e.jsxs(i.p,{children:["El tipo de fallo cambió de forma: ahora lleva el prefijo ",e.jsx(i.code,{children:"audit."})," en lugar de ser el tipo de operación sin más con sufijo ",e.jsx(i.code,{children:".error"}),". Los consumidores o suscripciones almacenadas que filtran por tipos de operación terminados en ",e.jsx(i.code,{children:".error"})," deben actualizarse a mano para coincidir con ",e.jsx(i.code,{children:"audit.<tipo>.error"}),"; no se produce ningún renombrado automático."]})})}),`
`,e.jsx(i.div,{className:"lm-diff-ins lm-diff-block",children:e.jsx(n,{type:"warn",title:"Cambio disruptivo: los tipos de fallo .error desaparecen",children:e.jsxs(i.p,{children:["Los registros de fallo antes llevaban su propio tipo de evento ",e.jsx("code",{children:"audit.<type>.error"}),". Esos tipos ya no existen. Las suscripciones almacenadas en Alerts y los consumidores directos del bus de eventos que coincidan con ",e.jsx("code",{children:"audit.<type>.error"})," (o con un ",e.jsx("code",{children:"<type>.error"})," sin más) deben actualizarse a mano para que coincidan con ",e.jsx("code",{children:"audit.<type>"})," y comprueben ",e.jsx("code",{children:"outcome"})," para detectar los fallos. Las condiciones que dependan de los antiguos campos ",e.jsx("code",{children:"has_error"}),", ",e.jsx("code",{children:"input"})," y ",e.jsx("code",{children:"output"})," dejan de comportarse como antes y también deben actualizarse a mano; no existe migración automática."]})})}),`
`,e.jsx(n,{type:"info",title:"Se auditan también los intentos fallidos",children:e.jsx(i.p,{children:"Los middlewares publican el registro después de ejecutar la operación, tanto si tuvo éxito como si devolvió un error. Esto permite investigar intentos además de cambios confirmados."})}),`
`,e.jsx(i.div,{className:"lm-diff-ins lm-diff-block",children:e.jsxs(i.p,{children:["En caso de fallo, ",e.jsx("code",{children:"error.code"})," vale uno de: ",e.jsx("code",{children:"validation"})," (entrada incorrecta, HTTP 400/422), ",e.jsx("code",{children:"unauthorized"})," (401), ",e.jsx("code",{children:"forbidden"})," (403), ",e.jsx("code",{children:"not_found"})," (404), ",e.jsx("code",{children:"conflict"})," (409) o ",e.jsx("code",{children:"unavailable"})," (503). Cualquier otro caso, incluidas por ahora las rechazadas EST, es ",e.jsx("code",{children:"internal"}),"; el texto legible queda en ",e.jsx("code",{children:"error.message"}),"."]})}),`
`,e.jsx(i.h2,{id:"cobertura",children:"Cobertura"}),`
`,e.jsx(i.p,{children:"El backend aplica auditoría a mutaciones de:"}),`
`,e.jsxs(i.ul,{children:[`
`,e.jsx(i.li,{children:"autoridades, certificados y perfiles de emisión;"}),`
`,e.jsx(i.li,{children:"claves y motores KMS;"}),`
`,e.jsx(i.li,{children:"dispositivos e identidades;"}),`
`,e.jsx(i.li,{children:"DMS y operaciones de enrolamiento;"}),`
`,e.jsx(i.li,{children:"funciones de validación y CRL;"}),`
`,e.jsx(i.li,{children:"principales, políticas y concesiones de autorización."}),`
`]}),`
`,e.jsx(i.p,{children:"No confundas estos eventos con los eventos de dominio. Un evento de dominio comunica que un recurso cambió para que otro componente reaccione; el evento de auditoría conserva contexto de entrada, salida y principal para investigación."}),`
`,e.jsx(i.h2,{id:"publicación-y-persistencia",children:"Publicación y persistencia"}),`
`,e.jsx(i.p,{children:"Los servicios publican auditoría en el bus de eventos cuando su PublisherEventBus está habilitado. El código del backend no implementa un archivo de auditoría consultable y durable por sí solo."}),`
`,e.jsx(n,{type:"warn",title:"El bus no sustituye a un archivo de cumplimiento",children:e.jsx(i.p,{children:"Si necesitas retención, búsquedas, protección contra alteraciones o exportación regulatoria, conecta un consumidor que persista los eventos en el sistema aprobado por tu organización."})}),`
`,e.jsx(i.p,{children:"Diseña el consumidor para:"}),`
`,e.jsxs(i.ul,{children:[`
`,e.jsxs(i.li,{children:["suscribirse a los tipos ",e.jsx("code",{children:"audit.#"}),", que cubren ",e.jsx(i.del,{className:"lm-diff-del",children:"tanto"}),e.jsx(i.ins,{className:"lm-diff-ins",children:"todos"})," los registros ",e.jsxs(i.del,{className:"lm-diff-del",children:["correctos como los registros de fallo ",e.jsx(i.code,{children:"audit.<tipo>.error"})]}),e.jsx(i.ins,{className:"lm-diff-ins",children:"de todas las acciones, tanto de éxito como de fallo"}),";"]}),`
`,e.jsx(i.li,{children:"conservar el CloudEvent completo sin modificar;"}),`
`,e.jsx(i.li,{children:"registrar el momento de ingestión y detectar duplicados por ID;"}),`
`,e.jsx(i.li,{children:"cifrar en tránsito y en reposo;"}),`
`,e.jsx(i.li,{children:"limitar lectura y borrado a un rol separado del operador de PKI;"}),`
`,e.jsx(i.li,{children:"aplicar una política explícita de retención y legal hold;"}),`
`,e.jsx(i.li,{children:"alertar si deja de consumir o aumenta la cola pendiente."}),`
`]}),`
`,e.jsx(i.h2,{id:"datos-sensibles",children:"Datos sensibles"}),`
`,e.jsxs(i.p,{children:["Los campos ",e.jsx(i.del,{className:"lm-diff-del",children:"input y output"}),e.jsxs(i.ins,{className:"lm-diff-ins",children:[e.jsx("code",{children:"request"})," y ",e.jsx("code",{children:"result"})]})," pueden contener sujetos, metadatos, material público, configuración o mensajes de error. Evalúa su clasificación antes de enviarlos a una plataforma externa."]}),`
`,e.jsx(i.div,{className:"lm-diff-del lm-diff-block",children:e.jsx(n,{type:"warn",title:"Los registros de DMS pueden incluir credenciales de webhook",children:e.jsxs(i.p,{children:["Los registros de auditoría de operaciones de DMS (como ",e.jsx(i.code,{children:"dms.create"}),", ",e.jsx(i.code,{children:"dms.update"}),", ",e.jsx(i.code,{children:"dms.metadata.update"})," y ",e.jsx(i.code,{children:"dms.bind-device-id"}),") incluyen actualmente la entrada y salida completas del DMS, que pueden contener credenciales de webhook. Restringe quién puede consumir el flujo de auditoría y aplica redacción en el destino."]})})}),`
`,e.jsx(i.div,{className:"lm-diff-ins lm-diff-block",children:e.jsx(n,{type:"warn",title:"Las credenciales conocidas se eliminan antes de publicar, de forma fail-closed",children:e.jsxs(i.p,{children:["Las credenciales conocidas se eliminan de ",e.jsx("code",{children:"request"})," y ",e.jsx("code",{children:"result"})," antes de su publicación: secretos de cliente de webhook, claves mTLS y API keys, claves de CA importadas, claves privadas importadas y claves mTLS de clientes EST. Si la eliminación no puede completarse, el registro se publica igualmente sin ",e.jsx("code",{children:"request"})," ni ",e.jsx("code",{children:"result"})," y con ",e.jsx("code",{children:"redacted"})," con valor ",e.jsx("code",{children:"failed"}),"."]})})}),`
`,e.jsx(i.p,{children:"No registres claves privadas, secretos de proveedores ni tokens completos en automatizaciones que rodean a Lamassu. Restringe la exportación y aplica redacción en el destino sin destruir los campos necesarios para atribución."}),`
`,e.jsx(i.h2,{id:"una-investigación-reproducible",children:"Una investigación reproducible"}),`
`,e.jsxs(s,{children:[e.jsxs(a,{children:[e.jsx(i.h3,{id:"acota-el-intervalo",children:"Acota el intervalo"}),e.jsx(i.p,{children:"Parte de la hora reportada y normaliza todas las fuentes a UTC."})]}),e.jsxs(a,{children:[e.jsx(i.h3,{id:"identifica-la-operación",children:"Identifica la operación"}),e.jsx(i.p,{children:"Filtra por tipo de evento, fuente de servicio e identificador del recurso."})]}),e.jsxs(a,{children:[e.jsx(i.h3,{id:"atribuye-el-principal",children:"Atribuye el principal"}),e.jsx(i.p,{children:"Revisa principals y correlaciónalo con el proveedor OIDC o la identidad X.509 vigente en ese momento."})]}),e.jsxs(a,{children:[e.jsx(i.h3,{id:"compara-intención-y-resultado",children:"Compara intención y resultado"}),e.jsxs(i.p,{children:["Contrasta ",e.jsx(i.del,{className:"lm-diff-del",children:"input, has_error y output"}),e.jsxs(i.ins,{className:"lm-diff-ins",children:[e.jsx("code",{children:"request"}),", ",e.jsx("code",{children:"outcome"}),"/",e.jsx("code",{children:"error"})," y ",e.jsx("code",{children:"result"})]}),". Un intento fallido no ",e.jsx(i.del,{className:"lm-diff-del",children:"implica"}),e.jsx(i.ins,{className:"lm-diff-ins",children:"significa"})," que el recurso haya cambiado."]})]}),e.jsxs(a,{children:[e.jsx(i.h3,{id:"sigue-el-efecto",children:"Sigue el efecto"}),e.jsx(i.p,{children:"Busca los eventos de dominio y registros del servicio que compartan recurso y ventana temporal. En una revocación de CA, incluye las operaciones en cascada."})]})]}),`
`,e.jsx(i.h2,{id:"verificación-periódica",children:"Verificación periódica"}),`
`,e.jsx(i.p,{children:"Genera una mutación controlada en un entorno de prueba y comprueba que:"}),`
`,e.jsxs(i.ol,{children:[`
`,e.jsx(i.li,{children:"aparece un evento de auditoría correcto;"}),`
`,e.jsx(i.li,{children:"el principal coincide con la identidad utilizada;"}),`
`,e.jsx(i.li,{children:"el consumidor lo persiste una sola vez;"}),`
`,e.jsx(i.li,{children:"puede recuperarse por recurso, actor y periodo;"}),`
`,e.jsx(i.li,{children:"una interrupción del consumidor produce una alerta."}),`
`]}),`
`,e.jsxs(i.p,{children:["Para métricas, trazas y logs técnicos del despliegue, consulta ",e.jsx(i.a,{href:"/docs/deployment/troubleshooting",children:"Resolución de problemas"}),". La auditoría responde a “quién intentó cambiar qué”; la observabilidad explica cómo se comportó el sistema."]})]})}function m(o={}){const{wrapper:i}=o.components||{};return i?e.jsx(i,{...o,children:e.jsx(d,{...o})}):d(o)}function c(o,i){throw new Error("Expected component `"+o+"` to be defined: you likely forgot to import, pass, or provide it.")}const h=Object.freeze(Object.defineProperty({__proto__:null,_markdown:r,default:m,frontmatter:t,lmDiff:l,structuredData:u,toc:p},Symbol.toStringTag,{value:"Module"}));export{h as _};
