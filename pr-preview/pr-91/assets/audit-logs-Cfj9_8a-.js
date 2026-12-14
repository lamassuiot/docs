import{j as e}from"./index-DqgIL_Rv.js";let d=`

Lamassu instruments the mutable operations of its services with audit events. Each event describes the operation, the principals that matched, the input, the result and whether it ended in error.

What an event contains [#what-an-event-contains]

The audit body includes:

* <code>input</code>: data received by the operation;
* <code>has\\_error</code>: whether the service returned an error;
* <code>output</code>: produced result or error message;
* <code>principals</code>: identifiers of the principals that matched the request.
* <code>principals</code>: who the operation is attributed to. The field is always populated: the matching principal id for authorized requests; <code>system:</code>-prefixed values for internal service calls, background jobs and event-bus handlers; <code>x509:\\<CN>/\\<serial></code> for EST client-certificate authentication (<code>x509-unverified:</code> when authentication failed); <code>webhook:\\<name></code> (or <code>webhook:\\<host></code> when the webhook has no name) for EST webhook authentication; <code>anonymous</code> for unauthenticated EST; and <code>unknown</code> when no identity is available. Combined EST authentication can list several principals.

Successful operations <del className="lm-diff-del">use a </del><ins className="lm-diff-ins">publish the operation </ins>type prefixed with <code>audit.</code>. Failures publish the <del className="lm-diff-del">operation type suffixed </del><ins className="lm-diff-ins">same type </ins>with <ins className="lm-diff-ins">a </ins><code>.error</code><ins className="lm-diff-ins"> suffix: a successful <code>audit.dms.create</code> corresponds to the failure type <code>audit.dms.create.error</code></ins>. The CloudEvents event additionally adds source, identifier, date and type<ins className="lm-diff-ins">. Its <code>subject</code> names the affected resource, for example <code>ca/\\<id></code>, <code>certificate/\\<serial></code>, <code>profile/\\<id></code>, <code>kms/\\<uuid></code>, <code>device/\\<id></code>, <code>device-group/\\<id></code>, <code>dms/\\<id></code> or <code>crl/\\<ca-id></code>. A failed creation that produces no output has no subject. Records of the same operation across services also share the same CloudEvents <code>traceid</code>, so you can follow one operation end to end</ins>.

<div className="lm-diff-ins lm-diff-block">
  <Callout type="warn" title="Update consumers that match .error types">
    The failure type changed shape: it is now prefixed with <code>audit.</code> instead of being the bare operation type with a <code>.error</code> suffix. Consumers or stored subscriptions that match operation types ending in <code>.error</code> must be updated by hand to match <code>audit.\\<type>.error</code>; no automatic rename occurs.
  </Callout>
</div>

<Callout type="info" title="Failed attempts are audited too">
  The middlewares publish the record after executing the operation, whether it succeeded or returned an error. This lets you investigate attempts as well as confirmed changes.
</Callout>

Coverage [#coverage]

The backend applies auditing to mutations of:

* authorities, certificates and issuance profiles;
* keys and KMS engines;
* devices and identities;
* DMSs and enrollment operations;
* validation functions and CRL;
* principals, policies and authorization grants.

Do not confuse these events with domain events. A domain event announces that a resource changed so another component can react; the audit event keeps input, output and principal context for investigation.

Publication and persistence [#publication-and-persistence]

Services publish audit records to the event bus when their PublisherEventBus is enabled. The backend code does not, by itself, implement a queryable, durable audit file.

<Callout type="warn" title="The bus does not replace a compliance archive">
  If you need retention, search, tamper protection or regulatory export, connect a consumer that persists the events into the system approved by your organization.
</Callout>

Design the consumer to:

* subscribe to the <code>audit.#</code> types<del className="lm-diff-del"> and also to operation types ending in <code>.error</code></del><ins className="lm-diff-ins">, which cover both successful records and <code>audit.\\<type>.error</code> failure records</ins>;
* keep the complete CloudEvent unmodified;
* record the ingestion time and detect duplicates by ID;
* encrypt in transit and at rest;
* restrict reading and deletion to a role separate from the PKI operator;
* apply an explicit retention and legal hold policy;
* alert if it stops consuming or the pending queue grows.

Sensitive data [#sensitive-data]

The input and output fields can contain subjects, metadata, public material, configuration or error messages. Evaluate their classification before sending them to an external platform.

<div className="lm-diff-ins lm-diff-block">
  <Callout type="warn" title="DMS records can include webhook credentials">
    Audit records for DMS operations (such as <code>dms.create</code>, <code>dms.update</code>, <code>dms.metadata.update</code> and <code>dms.bind-device-id</code>) currently include the full DMS input and output, which can contain webhook credentials. Restrict who can consume the audit stream and apply redaction at the destination.
  </Callout>
</div>

Do not log private keys, provider secrets or full tokens in automations around Lamassu. Restrict export and apply redaction at the destination without destroying the fields needed for attribution.

A reproducible investigation [#a-reproducible-investigation]

<Steps>
  <Step>
    Bound the interval [#bound-the-interval]

    Start from the reported time and normalize every source to UTC.
  </Step>

  <Step>
    Identify the operation [#identify-the-operation]

    Filter by event type, service source and resource identifier.
  </Step>

  <Step>
    Attribute the principal [#attribute-the-principal]

    Review principals and correlate them with the OIDC provider or the X.509 identity valid at that moment.
  </Step>

  <Step>
    Compare intent and result [#compare-intent-and-result]

    Contrast input, has\\_error and output. A failed attempt does not mean the resource changed.
  </Step>

  <Step>
    Follow the effect [#follow-the-effect]

    Look for the domain events and service records that share resource and time window. In a CA revocation, include the cascading operations.
  </Step>
</Steps>

Periodic verification [#periodic-verification]

Generate a controlled mutation in a test environment and check that:

1. a successful audit event appears;
2. the principal matches the identity used;
3. the consumer persists it exactly once;
4. it can be retrieved by resource, actor and period;
5. a consumer outage raises an alert.

For metrics, traces and technical logs of the deployment, see [Troubleshooting](/docs/deployment/troubleshooting). Audit answers "who tried to change what"; observability explains how the system behaved.
`,c={title:"Audit logs",description:"Understand which audit events Lamassu generates and how to turn them into a durable trail."},l={isNew:!1,changes:10,title:void 0,description:void 0},h={contents:[{heading:void 0,content:"Lamassu instruments the mutable operations of its services with audit events. Each event describes the operation, the principals that matched, the input, the result and whether it ended in error."},{heading:"what-an-event-contains",content:"The audit body includes:"},{heading:"what-an-event-contains",content:"input: data received by the operation;"},{heading:"what-an-event-contains",content:"has\\_error: whether the service returned an error;"},{heading:"what-an-event-contains",content:"output: produced result or error message;"},{heading:"what-an-event-contains",content:"principals: who the operation is attributed to. The field is always populated: the matching principal id for authorized requests; system:-prefixed values for internal service calls, background jobs and event-bus handlers; x509:\\<CN>/\\<serial> for EST client-certificate authentication (x509-unverified: when authentication failed); webhook:\\<name> (or webhook:\\<host> when the webhook has no name) for EST webhook authentication; anonymous for unauthenticated EST; and unknown when no identity is available. Combined EST authentication can list several principals."},{heading:"what-an-event-contains",content:"Successful operations publish the operation type prefixed with audit.. Failures publish the same type with a .error suffix: a successful audit.dms.create corresponds to the failure type audit.dms.create.error. The CloudEvents event additionally adds source, identifier, date and type. Its subject names the affected resource, for example ca/\\<id>, certificate/\\<serial>, profile/\\<id>, kms/\\<uuid>, device/\\<id>, device-group/\\<id>, dms/\\<id> or crl/\\<ca-id>. A failed creation that produces no output has no subject. Records of the same operation across services also share the same CloudEvents traceid, so you can follow one operation end to end."},{heading:"what-an-event-contains",content:"The failure type changed shape: it is now prefixed with audit. instead of being the bare operation type with a .error suffix. Consumers or stored subscriptions that match operation types ending in .error must be updated by hand to match audit.\\<type>.error; no automatic rename occurs."},{heading:"what-an-event-contains",content:"The middlewares publish the record after executing the operation, whether it succeeded or returned an error. This lets you investigate attempts as well as confirmed changes."},{heading:"coverage",content:"The backend applies auditing to mutations of:"},{heading:"coverage",content:"authorities, certificates and issuance profiles;"},{heading:"coverage",content:"keys and KMS engines;"},{heading:"coverage",content:"devices and identities;"},{heading:"coverage",content:"DMSs and enrollment operations;"},{heading:"coverage",content:"validation functions and CRL;"},{heading:"coverage",content:"principals, policies and authorization grants."},{heading:"coverage",content:"Do not confuse these events with domain events. A domain event announces that a resource changed so another component can react; the audit event keeps input, output and principal context for investigation."},{heading:"publication-and-persistence",content:"Services publish audit records to the event bus when their PublisherEventBus is enabled. The backend code does not, by itself, implement a queryable, durable audit file."},{heading:"publication-and-persistence",content:"If you need retention, search, tamper protection or regulatory export, connect a consumer that persists the events into the system approved by your organization."},{heading:"publication-and-persistence",content:"Design the consumer to:"},{heading:"publication-and-persistence",content:"subscribe to the audit.# types, which cover both successful records and audit.\\<type>.error failure records;"},{heading:"publication-and-persistence",content:"keep the complete CloudEvent unmodified;"},{heading:"publication-and-persistence",content:"record the ingestion time and detect duplicates by ID;"},{heading:"publication-and-persistence",content:"encrypt in transit and at rest;"},{heading:"publication-and-persistence",content:"restrict reading and deletion to a role separate from the PKI operator;"},{heading:"publication-and-persistence",content:"apply an explicit retention and legal hold policy;"},{heading:"publication-and-persistence",content:"alert if it stops consuming or the pending queue grows."},{heading:"sensitive-data",content:"The input and output fields can contain subjects, metadata, public material, configuration or error messages. Evaluate their classification before sending them to an external platform."},{heading:"sensitive-data",content:"Audit records for DMS operations (such as dms.create, dms.update, dms.metadata.update and dms.bind-device-id) currently include the full DMS input and output, which can contain webhook credentials. Restrict who can consume the audit stream and apply redaction at the destination."},{heading:"sensitive-data",content:"Do not log private keys, provider secrets or full tokens in automations around Lamassu. Restrict export and apply redaction at the destination without destroying the fields needed for attribution."},{heading:"bound-the-interval",content:"Start from the reported time and normalize every source to UTC."},{heading:"identify-the-operation",content:"Filter by event type, service source and resource identifier."},{heading:"attribute-the-principal",content:"Review principals and correlate them with the OIDC provider or the X.509 identity valid at that moment."},{heading:"compare-intent-and-result",content:"Contrast input, has\\_error and output. A failed attempt does not mean the resource changed."},{heading:"follow-the-effect",content:"Look for the domain events and service records that share resource and time window. In a CA revocation, include the cascading operations."},{heading:"periodic-verification",content:"Generate a controlled mutation in a test environment and check that:"},{heading:"periodic-verification",content:"a successful audit event appears;"},{heading:"periodic-verification",content:"the principal matches the identity used;"},{heading:"periodic-verification",content:"the consumer persists it exactly once;"},{heading:"periodic-verification",content:"it can be retrieved by resource, actor and period;"},{heading:"periodic-verification",content:"a consumer outage raises an alert."},{heading:"periodic-verification",content:'For metrics, traces and technical logs of the deployment, see Troubleshooting. Audit answers "who tried to change what"; observability explains how the system behaved.'}],headings:[{id:"what-an-event-contains",content:"What an event contains"},{id:"coverage",content:"Coverage"},{id:"publication-and-persistence",content:"Publication and persistence"},{id:"sensitive-data",content:"Sensitive data"},{id:"a-reproducible-investigation",content:"A reproducible investigation"},{id:"bound-the-interval",content:"Bound the interval"},{id:"identify-the-operation",content:"Identify the operation"},{id:"attribute-the-principal",content:"Attribute the principal"},{id:"compare-intent-and-result",content:"Compare intent and result"},{id:"follow-the-effect",content:"Follow the effect"},{id:"periodic-verification",content:"Periodic verification"}]};const u=[{depth:2,url:"#what-an-event-contains",title:e.jsx(e.Fragment,{children:"What an event contains"})},{depth:2,url:"#coverage",title:e.jsx(e.Fragment,{children:"Coverage"})},{depth:2,url:"#publication-and-persistence",title:e.jsx(e.Fragment,{children:"Publication and persistence"})},{depth:2,url:"#sensitive-data",title:e.jsx(e.Fragment,{children:"Sensitive data"})},{depth:2,url:"#a-reproducible-investigation",title:e.jsx(e.Fragment,{children:"A reproducible investigation"})},{depth:3,url:"#bound-the-interval",title:e.jsx(e.Fragment,{children:"Bound the interval"})},{depth:3,url:"#identify-the-operation",title:e.jsx(e.Fragment,{children:"Identify the operation"})},{depth:3,url:"#attribute-the-principal",title:e.jsx(e.Fragment,{children:"Attribute the principal"})},{depth:3,url:"#compare-intent-and-result",title:e.jsx(e.Fragment,{children:"Compare intent and result"})},{depth:3,url:"#follow-the-effect",title:e.jsx(e.Fragment,{children:"Follow the effect"})},{depth:2,url:"#periodic-verification",title:e.jsx(e.Fragment,{children:"Periodic verification"})}];function s(n){const t={a:"a",code:"code",del:"del",div:"div",h2:"h2",h3:"h3",ins:"ins",li:"li",ol:"ol",p:"p",ul:"ul",...n.components},{Callout:a,Step:i,Steps:r}=t;return a||o("Callout"),i||o("Step"),r||o("Steps"),e.jsxs(e.Fragment,{children:[e.jsx(t.p,{children:"Lamassu instruments the mutable operations of its services with audit events. Each event describes the operation, the principals that matched, the input, the result and whether it ended in error."}),`
`,e.jsx(t.h2,{id:"what-an-event-contains",children:"What an event contains"}),`
`,e.jsx(t.p,{children:"The audit body includes:"}),`
`,e.jsxs(t.ul,{children:[`
`,e.jsxs(t.li,{children:[e.jsx("code",{children:"input"}),": data received by the operation;"]}),`
`,e.jsxs(t.li,{children:[e.jsx("code",{children:"has_error"}),": whether the service returned an error;"]}),`
`,e.jsxs(t.li,{children:[e.jsx("code",{children:"output"}),": produced result or error message;"]}),`
`,e.jsxs(t.li,{className:"lm-diff-del lm-diff-block",children:[e.jsx(t.code,{children:"principals"}),": identifiers of the principals that matched the request."]}),`
`,e.jsxs(t.li,{className:"lm-diff-ins lm-diff-block",children:[e.jsx("code",{children:"principals"}),": who the operation is attributed to. The field is always populated: the matching principal id for authorized requests; ",e.jsx("code",{children:"system:"}),"-prefixed values for internal service calls, background jobs and event-bus handlers; ",e.jsx("code",{children:"x509:<CN>/<serial>"})," for EST client-certificate authentication (",e.jsx("code",{children:"x509-unverified:"})," when authentication failed); ",e.jsx("code",{children:"webhook:<name>"})," (or ",e.jsx("code",{children:"webhook:<host>"})," when the webhook has no name) for EST webhook authentication; ",e.jsx("code",{children:"anonymous"})," for unauthenticated EST; and ",e.jsx("code",{children:"unknown"})," when no identity is available. Combined EST authentication can list several principals."]}),`
`]}),`
`,e.jsxs(t.p,{children:["Successful operations ",e.jsx(t.del,{className:"lm-diff-del",children:"use a "}),e.jsx(t.ins,{className:"lm-diff-ins",children:"publish the operation "}),"type prefixed with ",e.jsx("code",{children:"audit."}),". Failures publish the ",e.jsx(t.del,{className:"lm-diff-del",children:"operation type suffixed "}),e.jsx(t.ins,{className:"lm-diff-ins",children:"same type "}),"with ",e.jsx(t.ins,{className:"lm-diff-ins",children:"a "}),e.jsx("code",{children:".error"}),e.jsxs(t.ins,{className:"lm-diff-ins",children:[" suffix: a successful ",e.jsx("code",{children:"audit.dms.create"})," corresponds to the failure type ",e.jsx("code",{children:"audit.dms.create.error"})]}),". The CloudEvents event additionally adds source, identifier, date and type",e.jsxs(t.ins,{className:"lm-diff-ins",children:[". Its ",e.jsx("code",{children:"subject"})," names the affected resource, for example ",e.jsx("code",{children:"ca/<id>"}),", ",e.jsx("code",{children:"certificate/<serial>"}),", ",e.jsx("code",{children:"profile/<id>"}),", ",e.jsx("code",{children:"kms/<uuid>"}),", ",e.jsx("code",{children:"device/<id>"}),", ",e.jsx("code",{children:"device-group/<id>"}),", ",e.jsx("code",{children:"dms/<id>"})," or ",e.jsx("code",{children:"crl/<ca-id>"}),". A failed creation that produces no output has no subject. Records of the same operation across services also share the same CloudEvents ",e.jsx("code",{children:"traceid"}),", so you can follow one operation end to end"]}),"."]}),`
`,e.jsx(t.div,{className:"lm-diff-ins lm-diff-block",children:e.jsx(a,{type:"warn",title:"Update consumers that match .error types",children:e.jsxs(t.p,{children:["The failure type changed shape: it is now prefixed with ",e.jsx("code",{children:"audit."})," instead of being the bare operation type with a ",e.jsx("code",{children:".error"})," suffix. Consumers or stored subscriptions that match operation types ending in ",e.jsx("code",{children:".error"})," must be updated by hand to match ",e.jsx("code",{children:"audit.<type>.error"}),"; no automatic rename occurs."]})})}),`
`,e.jsx(a,{type:"info",title:"Failed attempts are audited too",children:e.jsx(t.p,{children:"The middlewares publish the record after executing the operation, whether it succeeded or returned an error. This lets you investigate attempts as well as confirmed changes."})}),`
`,e.jsx(t.h2,{id:"coverage",children:"Coverage"}),`
`,e.jsx(t.p,{children:"The backend applies auditing to mutations of:"}),`
`,e.jsxs(t.ul,{children:[`
`,e.jsx(t.li,{children:"authorities, certificates and issuance profiles;"}),`
`,e.jsx(t.li,{children:"keys and KMS engines;"}),`
`,e.jsx(t.li,{children:"devices and identities;"}),`
`,e.jsx(t.li,{children:"DMSs and enrollment operations;"}),`
`,e.jsx(t.li,{children:"validation functions and CRL;"}),`
`,e.jsx(t.li,{children:"principals, policies and authorization grants."}),`
`]}),`
`,e.jsx(t.p,{children:"Do not confuse these events with domain events. A domain event announces that a resource changed so another component can react; the audit event keeps input, output and principal context for investigation."}),`
`,e.jsx(t.h2,{id:"publication-and-persistence",children:"Publication and persistence"}),`
`,e.jsx(t.p,{children:"Services publish audit records to the event bus when their PublisherEventBus is enabled. The backend code does not, by itself, implement a queryable, durable audit file."}),`
`,e.jsx(a,{type:"warn",title:"The bus does not replace a compliance archive",children:e.jsx(t.p,{children:"If you need retention, search, tamper protection or regulatory export, connect a consumer that persists the events into the system approved by your organization."})}),`
`,e.jsx(t.p,{children:"Design the consumer to:"}),`
`,e.jsxs(t.ul,{children:[`
`,e.jsxs(t.li,{children:["subscribe to the ",e.jsx("code",{children:"audit.#"})," types",e.jsxs(t.del,{className:"lm-diff-del",children:[" and also to operation types ending in ",e.jsx(t.code,{children:".error"})]}),e.jsxs(t.ins,{className:"lm-diff-ins",children:[", which cover both successful records and ",e.jsx("code",{children:"audit.<type>.error"})," failure records"]}),";"]}),`
`,e.jsx(t.li,{children:"keep the complete CloudEvent unmodified;"}),`
`,e.jsx(t.li,{children:"record the ingestion time and detect duplicates by ID;"}),`
`,e.jsx(t.li,{children:"encrypt in transit and at rest;"}),`
`,e.jsx(t.li,{children:"restrict reading and deletion to a role separate from the PKI operator;"}),`
`,e.jsx(t.li,{children:"apply an explicit retention and legal hold policy;"}),`
`,e.jsx(t.li,{children:"alert if it stops consuming or the pending queue grows."}),`
`]}),`
`,e.jsx(t.h2,{id:"sensitive-data",children:"Sensitive data"}),`
`,e.jsx(t.p,{children:"The input and output fields can contain subjects, metadata, public material, configuration or error messages. Evaluate their classification before sending them to an external platform."}),`
`,e.jsx(t.div,{className:"lm-diff-ins lm-diff-block",children:e.jsx(a,{type:"warn",title:"DMS records can include webhook credentials",children:e.jsxs(t.p,{children:["Audit records for DMS operations (such as ",e.jsx("code",{children:"dms.create"}),", ",e.jsx("code",{children:"dms.update"}),", ",e.jsx("code",{children:"dms.metadata.update"})," and ",e.jsx("code",{children:"dms.bind-device-id"}),") currently include the full DMS input and output, which can contain webhook credentials. Restrict who can consume the audit stream and apply redaction at the destination."]})})}),`
`,e.jsx(t.p,{children:"Do not log private keys, provider secrets or full tokens in automations around Lamassu. Restrict export and apply redaction at the destination without destroying the fields needed for attribution."}),`
`,e.jsx(t.h2,{id:"a-reproducible-investigation",children:"A reproducible investigation"}),`
`,e.jsxs(r,{children:[e.jsxs(i,{children:[e.jsx(t.h3,{id:"bound-the-interval",children:"Bound the interval"}),e.jsx(t.p,{children:"Start from the reported time and normalize every source to UTC."})]}),e.jsxs(i,{children:[e.jsx(t.h3,{id:"identify-the-operation",children:"Identify the operation"}),e.jsx(t.p,{children:"Filter by event type, service source and resource identifier."})]}),e.jsxs(i,{children:[e.jsx(t.h3,{id:"attribute-the-principal",children:"Attribute the principal"}),e.jsx(t.p,{children:"Review principals and correlate them with the OIDC provider or the X.509 identity valid at that moment."})]}),e.jsxs(i,{children:[e.jsx(t.h3,{id:"compare-intent-and-result",children:"Compare intent and result"}),e.jsx(t.p,{children:"Contrast input, has_error and output. A failed attempt does not mean the resource changed."})]}),e.jsxs(i,{children:[e.jsx(t.h3,{id:"follow-the-effect",children:"Follow the effect"}),e.jsx(t.p,{children:"Look for the domain events and service records that share resource and time window. In a CA revocation, include the cascading operations."})]})]}),`
`,e.jsx(t.h2,{id:"periodic-verification",children:"Periodic verification"}),`
`,e.jsx(t.p,{children:"Generate a controlled mutation in a test environment and check that:"}),`
`,e.jsxs(t.ol,{children:[`
`,e.jsx(t.li,{children:"a successful audit event appears;"}),`
`,e.jsx(t.li,{children:"the principal matches the identity used;"}),`
`,e.jsx(t.li,{children:"the consumer persists it exactly once;"}),`
`,e.jsx(t.li,{children:"it can be retrieved by resource, actor and period;"}),`
`,e.jsx(t.li,{children:"a consumer outage raises an alert."}),`
`]}),`
`,e.jsxs(t.p,{children:["For metrics, traces and technical logs of the deployment, see ",e.jsx(t.a,{href:"/docs/deployment/troubleshooting",children:"Troubleshooting"}),'. Audit answers "who tried to change what"; observability explains how the system behaved.']})]})}function p(n={}){const{wrapper:t}=n.components||{};return t?e.jsx(t,{...n,children:e.jsx(s,{...n})}):s(n)}function o(n,t){throw new Error("Expected component `"+n+"` to be defined: you likely forgot to import, pass, or provide it.")}const f=Object.freeze(Object.defineProperty({__proto__:null,_markdown:d,default:p,frontmatter:c,lmDiff:l,structuredData:h,toc:u},Symbol.toStringTag,{value:"Module"}));export{f as _};
