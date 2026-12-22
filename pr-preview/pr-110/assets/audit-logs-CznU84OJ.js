import{j as e}from"./index-DqgIL_Rv.js";let s=`

Lamassu instruments the mutable operations of its services with audit events. Each event describes the operation, the principals that matched, the request, the result, the outcome and, on failure, the error.

What an event contains [#what-an-event-contains]

The audit body includes:

* <code>principals</code>: who the operation is attributed to. The field is always populated: the matching principal id for authorized requests; <code>system:</code>-prefixed values for <del className="lm-diff-del">internal service calls, background jobs and event-bus handlers</del><ins className="lm-diff-ins">background jobs and event-bus handlers; internal service calls, when authorization is enabled, authenticate with a client certificate and attribute to the x509 principal that matches it (for example <code>x509:lms-monolithic-internal</code> in the monolithic — its shared internal certificate is named "Monolithic internal services"); when authorization is disabled (a development monolith without the authz service), they attribute to <code>system:authz-disabled</code>, suffixed with the caller's declared <code>x-lms-source</code> when present (for example <code>system:authz-disabled:service/ca</code>)</ins>; <code>x509:\\<CN>/\\<serial></code> for EST client-certificate authentication (<code>x509-unverified:</code> when authentication failed); <code>webhook:\\<name></code> (or <code>webhook:\\<host></code> when the webhook has no name) for EST webhook authentication; <code>anonymous</code> for unauthenticated EST; and <code>unknown</code> when no identity is available. Combined EST authentication can list several principals.
* <code>action</code>: the operation that was audited, for example <code>ca.create</code>;
* <code>source</code>: the <code>x-lms-source</code> the caller declared (for example <code>service/ca</code>). It is informative and unverified: it helps tell apart internal callers that share one principal, but it must never be treated as an identity. It is omitted when the caller did not declare a source; requests routed through the Gateway always have it empty because the gateway strips <code>X-Lms-Source</code>.
* <code>outcome</code>: whether the operation succeeded or failed;
* <code>error</code>: present only on failure. An object with <code>code</code> and <code>message</code>;
* <code>request</code>: redacted copy of the input. Absent when redaction could not complete;
* <code>result</code>: redacted copy of the output. Present only on success, and only when the operation produced output.

Every record of an action publishes one type, <code>audit.\\<action></code> (for example <code>audit.dms.create</code>). Failures publish the same type, distinguished by <code>outcome</code> and the <code>error</code> field; the former <code>audit.\\<action>.error</code> failure types no longer exist. The CloudEvents event additionally adds source, identifier, date and type. Its <code>subject</code> names the affected resource, for example <code>ca/\\<id></code>, <code>certificate/\\<serial></code>, <code>profile/\\<id></code>, <code>kms/\\<uuid></code>, <code>device/\\<id></code>, <code>device-group/\\<id></code>, <code>dms/\\<id></code> or <code>crl/\\<ca-id></code>. A failed creation that produces no output has no subject. Records of the same operation across services also share the same CloudEvents <code>traceid</code>, so you can follow one operation end to end.

<Callout type="warn" title="Breaking change: the .error failure types are gone">
  Failure records used to carry their own <code>audit.\\<type>.error</code> event types. Those types no longer exist. Stored Alerts subscriptions and direct event-bus consumers that match <code>audit.\\<type>.error</code> (or a bare <code>\\<type>.error</code>) must be updated by hand to match <code>audit.\\<type></code> and check <code>outcome</code> for failures. Conditions that rely on the former <code>has\\_error</code>, <code>input</code> and <code>output</code> fields no longer behave as before and must also be updated by hand; there is no automatic migration.
</Callout>

<Callout type="info" title="Failed attempts are audited too">
  The middlewares publish the record after executing the operation, whether it succeeded or returned an error. This lets you investigate attempts as well as confirmed changes.
</Callout>

On failure, <code>error.code</code> is one of <code>validation</code> (bad input, HTTP 400/422), <code>unauthorized</code> (401), <code>forbidden</code> (403), <code>not\\_found</code> (404), <code>conflict</code> (409) or <code>unavailable</code> (503). Anything else, including EST rejections for now, is <code>internal</code>; the human-readable text stays in <code>error.message</code>.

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

* subscribe to the <code>audit.#</code> types, which cover every record of every action, success and failure alike;
* keep the complete CloudEvent unmodified;
* record the ingestion time and detect duplicates by ID;
* encrypt in transit and at rest;
* restrict reading and deletion to a role separate from the PKI operator;
* apply an explicit retention and legal hold policy;
* alert if it stops consuming or the pending queue grows.

Sensitive data [#sensitive-data]

The <code>request</code> and <code>result</code> fields can contain subjects, metadata, public material, configuration or error messages. Evaluate their classification before sending them to an external platform.

<Callout type="warn" title="Known credentials are removed before publication, fail-closed">
  Known credentials are removed from <code>request</code> and <code>result</code> before publication: webhook client secrets, mTLS keys and API keys, imported CA keys, imported private keys and EST client mutual-TLS keys. If removal cannot complete, the record is still published without <code>request</code> and <code>result</code> and with <code>redacted</code> set to <code>failed</code>.
</Callout>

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

    Contrast <code>request</code>, <code>outcome</code>/<code>error</code> and <code>result</code>. A failed attempt does not mean the resource changed.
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
`,c={title:"Audit logs",description:"Understand which audit events Lamassu generates and how to turn them into a durable trail."},l={isNew:!1,changes:2,title:void 0,description:void 0},h={contents:[{heading:void 0,content:"Lamassu instruments the mutable operations of its services with audit events. Each event describes the operation, the principals that matched, the request, the result, the outcome and, on failure, the error."},{heading:"what-an-event-contains",content:"The audit body includes:"},{heading:"what-an-event-contains",content:`principals: who the operation is attributed to. The field is always populated: the matching principal id for authorized requests; system:-prefixed values for background jobs and event-bus handlers; internal service calls, when authorization is enabled, authenticate with a client certificate and attribute to the x509 principal that matches it (for example x509:lms-monolithic-internal in the monolithic — its shared internal certificate is named "Monolithic internal services"); when authorization is disabled (a development monolith without the authz service), they attribute to system:authz-disabled, suffixed with the caller's declared x-lms-source when present (for example system:authz-disabled:service/ca); x509:\\<CN>/\\<serial> for EST client-certificate authentication (x509-unverified: when authentication failed); webhook:\\<name> (or webhook:\\<host> when the webhook has no name) for EST webhook authentication; anonymous for unauthenticated EST; and unknown when no identity is available. Combined EST authentication can list several principals.`},{heading:"what-an-event-contains",content:"action: the operation that was audited, for example ca.create;"},{heading:"what-an-event-contains",content:"source: the x-lms-source the caller declared (for example service/ca). It is informative and unverified: it helps tell apart internal callers that share one principal, but it must never be treated as an identity. It is omitted when the caller did not declare a source; requests routed through the Gateway always have it empty because the gateway strips X-Lms-Source."},{heading:"what-an-event-contains",content:"outcome: whether the operation succeeded or failed;"},{heading:"what-an-event-contains",content:"error: present only on failure. An object with code and message;"},{heading:"what-an-event-contains",content:"request: redacted copy of the input. Absent when redaction could not complete;"},{heading:"what-an-event-contains",content:"result: redacted copy of the output. Present only on success, and only when the operation produced output."},{heading:"what-an-event-contains",content:"Every record of an action publishes one type, audit.\\<action> (for example audit.dms.create). Failures publish the same type, distinguished by outcome and the error field; the former audit.\\<action>.error failure types no longer exist. The CloudEvents event additionally adds source, identifier, date and type. Its subject names the affected resource, for example ca/\\<id>, certificate/\\<serial>, profile/\\<id>, kms/\\<uuid>, device/\\<id>, device-group/\\<id>, dms/\\<id> or crl/\\<ca-id>. A failed creation that produces no output has no subject. Records of the same operation across services also share the same CloudEvents traceid, so you can follow one operation end to end."},{heading:"what-an-event-contains",content:"Failure records used to carry their own audit.\\<type>.error event types. Those types no longer exist. Stored Alerts subscriptions and direct event-bus consumers that match audit.\\<type>.error (or a bare \\<type>.error) must be updated by hand to match audit.\\<type> and check outcome for failures. Conditions that rely on the former has\\_error, input and output fields no longer behave as before and must also be updated by hand; there is no automatic migration."},{heading:"what-an-event-contains",content:"The middlewares publish the record after executing the operation, whether it succeeded or returned an error. This lets you investigate attempts as well as confirmed changes."},{heading:"what-an-event-contains",content:"On failure, error.code is one of validation (bad input, HTTP 400/422), unauthorized (401), forbidden (403), not\\_found (404), conflict (409) or unavailable (503). Anything else, including EST rejections for now, is internal; the human-readable text stays in error.message."},{heading:"coverage",content:"The backend applies auditing to mutations of:"},{heading:"coverage",content:"authorities, certificates and issuance profiles;"},{heading:"coverage",content:"keys and KMS engines;"},{heading:"coverage",content:"devices and identities;"},{heading:"coverage",content:"DMSs and enrollment operations;"},{heading:"coverage",content:"validation functions and CRL;"},{heading:"coverage",content:"principals, policies and authorization grants."},{heading:"coverage",content:"Do not confuse these events with domain events. A domain event announces that a resource changed so another component can react; the audit event keeps input, output and principal context for investigation."},{heading:"publication-and-persistence",content:"Services publish audit records to the event bus when their PublisherEventBus is enabled. The backend code does not, by itself, implement a queryable, durable audit file."},{heading:"publication-and-persistence",content:"If you need retention, search, tamper protection or regulatory export, connect a consumer that persists the events into the system approved by your organization."},{heading:"publication-and-persistence",content:"Design the consumer to:"},{heading:"publication-and-persistence",content:"subscribe to the audit.# types, which cover every record of every action, success and failure alike;"},{heading:"publication-and-persistence",content:"keep the complete CloudEvent unmodified;"},{heading:"publication-and-persistence",content:"record the ingestion time and detect duplicates by ID;"},{heading:"publication-and-persistence",content:"encrypt in transit and at rest;"},{heading:"publication-and-persistence",content:"restrict reading and deletion to a role separate from the PKI operator;"},{heading:"publication-and-persistence",content:"apply an explicit retention and legal hold policy;"},{heading:"publication-and-persistence",content:"alert if it stops consuming or the pending queue grows."},{heading:"sensitive-data",content:"The request and result fields can contain subjects, metadata, public material, configuration or error messages. Evaluate their classification before sending them to an external platform."},{heading:"sensitive-data",content:"Known credentials are removed from request and result before publication: webhook client secrets, mTLS keys and API keys, imported CA keys, imported private keys and EST client mutual-TLS keys. If removal cannot complete, the record is still published without request and result and with redacted set to failed."},{heading:"sensitive-data",content:"Do not log private keys, provider secrets or full tokens in automations around Lamassu. Restrict export and apply redaction at the destination without destroying the fields needed for attribution."},{heading:"bound-the-interval",content:"Start from the reported time and normalize every source to UTC."},{heading:"identify-the-operation",content:"Filter by event type, service source and resource identifier."},{heading:"attribute-the-principal",content:"Review principals and correlate them with the OIDC provider or the X.509 identity valid at that moment."},{heading:"compare-intent-and-result",content:"Contrast request, outcome/error and result. A failed attempt does not mean the resource changed."},{heading:"follow-the-effect",content:"Look for the domain events and service records that share resource and time window. In a CA revocation, include the cascading operations."},{heading:"periodic-verification",content:"Generate a controlled mutation in a test environment and check that:"},{heading:"periodic-verification",content:"a successful audit event appears;"},{heading:"periodic-verification",content:"the principal matches the identity used;"},{heading:"periodic-verification",content:"the consumer persists it exactly once;"},{heading:"periodic-verification",content:"it can be retrieved by resource, actor and period;"},{heading:"periodic-verification",content:"a consumer outage raises an alert."},{heading:"periodic-verification",content:'For metrics, traces and technical logs of the deployment, see Troubleshooting. Audit answers "who tried to change what"; observability explains how the system behaved.'}],headings:[{id:"what-an-event-contains",content:"What an event contains"},{id:"coverage",content:"Coverage"},{id:"publication-and-persistence",content:"Publication and persistence"},{id:"sensitive-data",content:"Sensitive data"},{id:"a-reproducible-investigation",content:"A reproducible investigation"},{id:"bound-the-interval",content:"Bound the interval"},{id:"identify-the-operation",content:"Identify the operation"},{id:"attribute-the-principal",content:"Attribute the principal"},{id:"compare-intent-and-result",content:"Compare intent and result"},{id:"follow-the-effect",content:"Follow the effect"},{id:"periodic-verification",content:"Periodic verification"}]};const u=[{depth:2,url:"#what-an-event-contains",title:e.jsx(e.Fragment,{children:"What an event contains"})},{depth:2,url:"#coverage",title:e.jsx(e.Fragment,{children:"Coverage"})},{depth:2,url:"#publication-and-persistence",title:e.jsx(e.Fragment,{children:"Publication and persistence"})},{depth:2,url:"#sensitive-data",title:e.jsx(e.Fragment,{children:"Sensitive data"})},{depth:2,url:"#a-reproducible-investigation",title:e.jsx(e.Fragment,{children:"A reproducible investigation"})},{depth:3,url:"#bound-the-interval",title:e.jsx(e.Fragment,{children:"Bound the interval"})},{depth:3,url:"#identify-the-operation",title:e.jsx(e.Fragment,{children:"Identify the operation"})},{depth:3,url:"#attribute-the-principal",title:e.jsx(e.Fragment,{children:"Attribute the principal"})},{depth:3,url:"#compare-intent-and-result",title:e.jsx(e.Fragment,{children:"Compare intent and result"})},{depth:3,url:"#follow-the-effect",title:e.jsx(e.Fragment,{children:"Follow the effect"})},{depth:2,url:"#periodic-verification",title:e.jsx(e.Fragment,{children:"Periodic verification"})}];function d(n){const t={a:"a",del:"del",h2:"h2",h3:"h3",ins:"ins",li:"li",ol:"ol",p:"p",ul:"ul",...n.components},{Callout:o,Step:i,Steps:r}=t;return o||a("Callout"),i||a("Step"),r||a("Steps"),e.jsxs(e.Fragment,{children:[e.jsx(t.p,{children:"Lamassu instruments the mutable operations of its services with audit events. Each event describes the operation, the principals that matched, the request, the result, the outcome and, on failure, the error."}),`
`,e.jsx(t.h2,{id:"what-an-event-contains",children:"What an event contains"}),`
`,e.jsx(t.p,{children:"The audit body includes:"}),`
`,e.jsxs(t.ul,{children:[`
`,e.jsxs(t.li,{children:[e.jsx("code",{children:"principals"}),": who the operation is attributed to. The field is always populated: the matching principal id for authorized requests; ",e.jsx("code",{children:"system:"}),"-prefixed values for ",e.jsx(t.del,{className:"lm-diff-del",children:"internal service calls, background jobs and event-bus handlers"}),e.jsxs(t.ins,{className:"lm-diff-ins",children:["background jobs and event-bus handlers; internal service calls, when authorization is enabled, authenticate with a client certificate and attribute to the x509 principal that matches it (for example ",e.jsx("code",{children:"x509:lms-monolithic-internal"}),' in the monolithic — its shared internal certificate is named "Monolithic internal services"); when authorization is disabled (a development monolith without the authz service), they attribute to ',e.jsx("code",{children:"system:authz-disabled"}),", suffixed with the caller's declared ",e.jsx("code",{children:"x-lms-source"})," when present (for example ",e.jsx("code",{children:"system:authz-disabled:service/ca"}),")"]}),"; ",e.jsx("code",{children:"x509:<CN>/<serial>"})," for EST client-certificate authentication (",e.jsx("code",{children:"x509-unverified:"})," when authentication failed); ",e.jsx("code",{children:"webhook:<name>"})," (or ",e.jsx("code",{children:"webhook:<host>"})," when the webhook has no name) for EST webhook authentication; ",e.jsx("code",{children:"anonymous"})," for unauthenticated EST; and ",e.jsx("code",{children:"unknown"})," when no identity is available. Combined EST authentication can list several principals."]}),`
`,e.jsxs(t.li,{children:[e.jsx("code",{children:"action"}),": the operation that was audited, for example ",e.jsx("code",{children:"ca.create"}),";"]}),`
`,e.jsxs(t.li,{className:"lm-diff-ins lm-diff-block",children:[e.jsx("code",{children:"source"}),": the ",e.jsx("code",{children:"x-lms-source"})," the caller declared (for example ",e.jsx("code",{children:"service/ca"}),"). It is informative and unverified: it helps tell apart internal callers that share one principal, but it must never be treated as an identity. It is omitted when the caller did not declare a source; requests routed through the Gateway always have it empty because the gateway strips ",e.jsx("code",{children:"X-Lms-Source"}),"."]}),`
`,e.jsxs(t.li,{children:[e.jsx("code",{children:"outcome"}),": whether the operation succeeded or failed;"]}),`
`,e.jsxs(t.li,{children:[e.jsx("code",{children:"error"}),": present only on failure. An object with ",e.jsx("code",{children:"code"})," and ",e.jsx("code",{children:"message"}),";"]}),`
`,e.jsxs(t.li,{children:[e.jsx("code",{children:"request"}),": redacted copy of the input. Absent when redaction could not complete;"]}),`
`,e.jsxs(t.li,{children:[e.jsx("code",{children:"result"}),": redacted copy of the output. Present only on success, and only when the operation produced output."]}),`
`]}),`
`,e.jsxs(t.p,{children:["Every record of an action publishes one type, ",e.jsx("code",{children:"audit.<action>"})," (for example ",e.jsx("code",{children:"audit.dms.create"}),"). Failures publish the same type, distinguished by ",e.jsx("code",{children:"outcome"})," and the ",e.jsx("code",{children:"error"})," field; the former ",e.jsx("code",{children:"audit.<action>.error"})," failure types no longer exist. The CloudEvents event additionally adds source, identifier, date and type. Its ",e.jsx("code",{children:"subject"})," names the affected resource, for example ",e.jsx("code",{children:"ca/<id>"}),", ",e.jsx("code",{children:"certificate/<serial>"}),", ",e.jsx("code",{children:"profile/<id>"}),", ",e.jsx("code",{children:"kms/<uuid>"}),", ",e.jsx("code",{children:"device/<id>"}),", ",e.jsx("code",{children:"device-group/<id>"}),", ",e.jsx("code",{children:"dms/<id>"})," or ",e.jsx("code",{children:"crl/<ca-id>"}),". A failed creation that produces no output has no subject. Records of the same operation across services also share the same CloudEvents ",e.jsx("code",{children:"traceid"}),", so you can follow one operation end to end."]}),`
`,e.jsx(o,{type:"warn",title:"Breaking change: the .error failure types are gone",children:e.jsxs(t.p,{children:["Failure records used to carry their own ",e.jsx("code",{children:"audit.<type>.error"})," event types. Those types no longer exist. Stored Alerts subscriptions and direct event-bus consumers that match ",e.jsx("code",{children:"audit.<type>.error"})," (or a bare ",e.jsx("code",{children:"<type>.error"}),") must be updated by hand to match ",e.jsx("code",{children:"audit.<type>"})," and check ",e.jsx("code",{children:"outcome"})," for failures. Conditions that rely on the former ",e.jsx("code",{children:"has_error"}),", ",e.jsx("code",{children:"input"})," and ",e.jsx("code",{children:"output"})," fields no longer behave as before and must also be updated by hand; there is no automatic migration."]})}),`
`,e.jsx(o,{type:"info",title:"Failed attempts are audited too",children:e.jsx(t.p,{children:"The middlewares publish the record after executing the operation, whether it succeeded or returned an error. This lets you investigate attempts as well as confirmed changes."})}),`
`,e.jsxs(t.p,{children:["On failure, ",e.jsx("code",{children:"error.code"})," is one of ",e.jsx("code",{children:"validation"})," (bad input, HTTP 400/422), ",e.jsx("code",{children:"unauthorized"})," (401), ",e.jsx("code",{children:"forbidden"})," (403), ",e.jsx("code",{children:"not_found"})," (404), ",e.jsx("code",{children:"conflict"})," (409) or ",e.jsx("code",{children:"unavailable"})," (503). Anything else, including EST rejections for now, is ",e.jsx("code",{children:"internal"}),"; the human-readable text stays in ",e.jsx("code",{children:"error.message"}),"."]}),`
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
`,e.jsx(o,{type:"warn",title:"The bus does not replace a compliance archive",children:e.jsx(t.p,{children:"If you need retention, search, tamper protection or regulatory export, connect a consumer that persists the events into the system approved by your organization."})}),`
`,e.jsx(t.p,{children:"Design the consumer to:"}),`
`,e.jsxs(t.ul,{children:[`
`,e.jsxs(t.li,{children:["subscribe to the ",e.jsx("code",{children:"audit.#"})," types, which cover every record of every action, success and failure alike;"]}),`
`,e.jsx(t.li,{children:"keep the complete CloudEvent unmodified;"}),`
`,e.jsx(t.li,{children:"record the ingestion time and detect duplicates by ID;"}),`
`,e.jsx(t.li,{children:"encrypt in transit and at rest;"}),`
`,e.jsx(t.li,{children:"restrict reading and deletion to a role separate from the PKI operator;"}),`
`,e.jsx(t.li,{children:"apply an explicit retention and legal hold policy;"}),`
`,e.jsx(t.li,{children:"alert if it stops consuming or the pending queue grows."}),`
`]}),`
`,e.jsx(t.h2,{id:"sensitive-data",children:"Sensitive data"}),`
`,e.jsxs(t.p,{children:["The ",e.jsx("code",{children:"request"})," and ",e.jsx("code",{children:"result"})," fields can contain subjects, metadata, public material, configuration or error messages. Evaluate their classification before sending them to an external platform."]}),`
`,e.jsx(o,{type:"warn",title:"Known credentials are removed before publication, fail-closed",children:e.jsxs(t.p,{children:["Known credentials are removed from ",e.jsx("code",{children:"request"})," and ",e.jsx("code",{children:"result"})," before publication: webhook client secrets, mTLS keys and API keys, imported CA keys, imported private keys and EST client mutual-TLS keys. If removal cannot complete, the record is still published without ",e.jsx("code",{children:"request"})," and ",e.jsx("code",{children:"result"})," and with ",e.jsx("code",{children:"redacted"})," set to ",e.jsx("code",{children:"failed"}),"."]})}),`
`,e.jsx(t.p,{children:"Do not log private keys, provider secrets or full tokens in automations around Lamassu. Restrict export and apply redaction at the destination without destroying the fields needed for attribution."}),`
`,e.jsx(t.h2,{id:"a-reproducible-investigation",children:"A reproducible investigation"}),`
`,e.jsxs(r,{children:[e.jsxs(i,{children:[e.jsx(t.h3,{id:"bound-the-interval",children:"Bound the interval"}),e.jsx(t.p,{children:"Start from the reported time and normalize every source to UTC."})]}),e.jsxs(i,{children:[e.jsx(t.h3,{id:"identify-the-operation",children:"Identify the operation"}),e.jsx(t.p,{children:"Filter by event type, service source and resource identifier."})]}),e.jsxs(i,{children:[e.jsx(t.h3,{id:"attribute-the-principal",children:"Attribute the principal"}),e.jsx(t.p,{children:"Review principals and correlate them with the OIDC provider or the X.509 identity valid at that moment."})]}),e.jsxs(i,{children:[e.jsx(t.h3,{id:"compare-intent-and-result",children:"Compare intent and result"}),e.jsxs(t.p,{children:["Contrast ",e.jsx("code",{children:"request"}),", ",e.jsx("code",{children:"outcome"}),"/",e.jsx("code",{children:"error"})," and ",e.jsx("code",{children:"result"}),". A failed attempt does not mean the resource changed."]})]}),e.jsxs(i,{children:[e.jsx(t.h3,{id:"follow-the-effect",children:"Follow the effect"}),e.jsx(t.p,{children:"Look for the domain events and service records that share resource and time window. In a CA revocation, include the cascading operations."})]})]}),`
`,e.jsx(t.h2,{id:"periodic-verification",children:"Periodic verification"}),`
`,e.jsx(t.p,{children:"Generate a controlled mutation in a test environment and check that:"}),`
`,e.jsxs(t.ol,{children:[`
`,e.jsx(t.li,{children:"a successful audit event appears;"}),`
`,e.jsx(t.li,{children:"the principal matches the identity used;"}),`
`,e.jsx(t.li,{children:"the consumer persists it exactly once;"}),`
`,e.jsx(t.li,{children:"it can be retrieved by resource, actor and period;"}),`
`,e.jsx(t.li,{children:"a consumer outage raises an alert."}),`
`]}),`
`,e.jsxs(t.p,{children:["For metrics, traces and technical logs of the deployment, see ",e.jsx(t.a,{href:"/docs/deployment/troubleshooting",children:"Troubleshooting"}),'. Audit answers "who tried to change what"; observability explains how the system behaved.']})]})}function p(n={}){const{wrapper:t}=n.components||{};return t?e.jsx(t,{...n,children:e.jsx(d,{...n})}):d(n)}function a(n,t){throw new Error("Expected component `"+n+"` to be defined: you likely forgot to import, pass, or provide it.")}const f=Object.freeze(Object.defineProperty({__proto__:null,_markdown:s,default:p,frontmatter:c,lmDiff:l,structuredData:h,toc:u},Symbol.toStringTag,{value:"Module"}));export{f as _};
