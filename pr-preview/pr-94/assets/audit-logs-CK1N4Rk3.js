import{j as e}from"./index-DqgIL_Rv.js";let s=`

Lamassu instruments the mutable operations of its services with audit events. Each event describes the operation, the principals that matched, the <del className="lm-diff-del">input</del><ins className="lm-diff-ins">request</ins>, the result<del className="lm-diff-del"> and whether it ended in</del><ins className="lm-diff-ins">, the outcome and, on failure, the</ins> error.

What an event contains [#what-an-event-contains]

The audit body includes:

* <code>input</code>: data received by the operation;
* <code>has\\_error</code>: whether the service returned an error;
* <code>output</code>: produced result or error message;
* <code>principals</code>: who the operation is attributed to. The field is always populated: the matching principal id for authorized requests; <code>system:</code>-prefixed values for internal service calls, background jobs and event-bus handlers; <code>x509:\\<CN>/\\<serial></code> for EST client-certificate authentication (<code>x509-unverified:</code> when authentication failed); <code>webhook:\\<name></code> (or <code>webhook:\\<host></code> when the webhook has no name) for EST webhook authentication; <code>anonymous</code> for unauthenticated EST; and <code>unknown</code> when no identity is available. Combined EST authentication can list several principals.
* <code>action</code>: the operation that was audited, for example <code>ca.create</code>;
* <code>outcome</code>: whether the operation succeeded or failed;
* <code>error</code>: present only on failure. An object with <code>code</code> and <code>message</code>;
* <code>request</code>: redacted copy of the input. Absent when redaction could not complete;
* <code>result</code>: redacted copy of the output. Present only on success, and only when the operation produced output.

<del className="lm-diff-del">Successful operations publish the operation type prefixed with <code>audit.</code>. Failures publish the same type with a <code>.error</code> suffix: a successful <code>audit.dms.create</code> corresponds to the failure type <code>audit.dms.create.error</code></del><ins className="lm-diff-ins">Every record of an action publishes one type, <code>audit.\\<action></code> (for example <code>audit.dms.create</code>). Failures publish the same type, distinguished by <code>outcome</code> and the <code>error</code> field; the former <code>audit.\\<action>.error</code> failure types no longer exist</ins>. The CloudEvents event additionally adds source, identifier, date and type. Its <code>subject</code> names the affected resource, for example <code>ca/\\<id></code>, <code>certificate/\\<serial></code>, <code>profile/\\<id></code>, <code>kms/\\<uuid></code>, <code>device/\\<id></code>, <code>device-group/\\<id></code>, <code>dms/\\<id></code> or <code>crl/\\<ca-id></code>. A failed creation that produces no output has no subject. Records of the same operation across services also share the same CloudEvents <code>traceid</code>, so you can follow one operation end to end.

<div className="lm-diff-del lm-diff-block">
  <Callout type="warn" title="Update consumers that match .error types">
    The failure type changed shape: it is now prefixed with <code>audit.</code> instead of being the bare operation type with a <code>.error</code> suffix. Consumers or stored subscriptions that match operation types ending in <code>.error</code> must be updated by hand to match <code>audit.\\<type>.error</code>; no automatic rename occurs.
  </Callout>
</div>

<div className="lm-diff-ins lm-diff-block">
  <Callout type="warn" title="Breaking change: the .error failure types are gone">
    Failure records used to carry their own <code>audit.\\<type>.error</code> event types. Those types no longer exist. Stored Alerts subscriptions and direct event-bus consumers that match <code>audit.\\<type>.error</code> (or a bare <code>\\<type>.error</code>) must be updated by hand to match <code>audit.\\<type></code> and check <code>outcome</code> for failures. Conditions that rely on the former <code>has\\_error</code>, <code>input</code> and <code>output</code> fields no longer behave as before and must also be updated by hand; there is no automatic migration.
  </Callout>
</div>

<Callout type="info" title="Failed attempts are audited too">
  The middlewares publish the record after executing the operation, whether it succeeded or returned an error. This lets you investigate attempts as well as confirmed changes.
</Callout>

<div className="lm-diff-ins lm-diff-block">
  On failure, <code>error.code</code> is one of <code>validation</code> (bad input, HTTP 400/422), <code>unauthorized</code> (401), <code>forbidden</code> (403), <code>not\\_found</code> (404), <code>conflict</code> (409) or <code>unavailable</code> (503). Anything else, including EST rejections for now, is <code>internal</code>; the human-readable text stays in <code>error.message</code>.
</div>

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

* subscribe to the <code>audit.#</code> types, which cover <del className="lm-diff-del">both successful records and <code>audit.\\<type>.error</code> </del><ins className="lm-diff-ins">every record of every action, success and </ins>failure <del className="lm-diff-del">records</del><ins className="lm-diff-ins">alike</ins>;
* keep the complete CloudEvent unmodified;
* record the ingestion time and detect duplicates by ID;
* encrypt in transit and at rest;
* restrict reading and deletion to a role separate from the PKI operator;
* apply an explicit retention and legal hold policy;
* alert if it stops consuming or the pending queue grows.

Sensitive data [#sensitive-data]

The <del className="lm-diff-del">input and output</del><ins className="lm-diff-ins"><code>request</code> and <code>result</code></ins> fields can contain subjects, metadata, public material, configuration or error messages. Evaluate their classification before sending them to an external platform.

<div className="lm-diff-del lm-diff-block">
  <Callout type="warn" title="DMS records can include webhook credentials">
    Audit records for DMS operations (such as <code>dms.create</code>, <code>dms.update</code>, <code>dms.metadata.update</code> and <code>dms.bind-device-id</code>) currently include the full DMS input and output, which can contain webhook credentials. Restrict who can consume the audit stream and apply redaction at the destination.
  </Callout>
</div>

<div className="lm-diff-ins lm-diff-block">
  <Callout type="warn" title="Known credentials are removed before publication, fail-closed">
    Known credentials are removed from <code>request</code> and <code>result</code> before publication: webhook client secrets, mTLS keys and API keys, imported CA keys, imported private keys and EST client mutual-TLS keys. If removal cannot complete, the record is still published without <code>request</code> and <code>result</code> and with <code>redacted</code> set to <code>failed</code>.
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

    Contrast <del className="lm-diff-del">input, has\\_error and output</del><ins className="lm-diff-ins"><code>request</code>, <code>outcome</code>/<code>error</code> and <code>result</code></ins>. A failed attempt does not mean the resource changed.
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
`,c={title:"Audit logs",description:"Understand which audit events Lamassu generates and how to turn them into a durable trail."},l={isNew:!1,changes:20,title:void 0,description:void 0},h={contents:[{heading:void 0,content:"Lamassu instruments the mutable operations of its services with audit events. Each event describes the operation, the principals that matched, the request, the result, the outcome and, on failure, the error."},{heading:"what-an-event-contains",content:"The audit body includes:"},{heading:"what-an-event-contains",content:"principals: who the operation is attributed to. The field is always populated: the matching principal id for authorized requests; system:-prefixed values for internal service calls, background jobs and event-bus handlers; x509:\\<CN>/\\<serial> for EST client-certificate authentication (x509-unverified: when authentication failed); webhook:\\<name> (or webhook:\\<host> when the webhook has no name) for EST webhook authentication; anonymous for unauthenticated EST; and unknown when no identity is available. Combined EST authentication can list several principals."},{heading:"what-an-event-contains",content:"action: the operation that was audited, for example ca.create;"},{heading:"what-an-event-contains",content:"outcome: whether the operation succeeded or failed;"},{heading:"what-an-event-contains",content:"error: present only on failure. An object with code and message;"},{heading:"what-an-event-contains",content:"request: redacted copy of the input. Absent when redaction could not complete;"},{heading:"what-an-event-contains",content:"result: redacted copy of the output. Present only on success, and only when the operation produced output."},{heading:"what-an-event-contains",content:"Every record of an action publishes one type, audit.\\<action> (for example audit.dms.create). Failures publish the same type, distinguished by outcome and the error field; the former audit.\\<action>.error failure types no longer exist. The CloudEvents event additionally adds source, identifier, date and type. Its subject names the affected resource, for example ca/\\<id>, certificate/\\<serial>, profile/\\<id>, kms/\\<uuid>, device/\\<id>, device-group/\\<id>, dms/\\<id> or crl/\\<ca-id>. A failed creation that produces no output has no subject. Records of the same operation across services also share the same CloudEvents traceid, so you can follow one operation end to end."},{heading:"what-an-event-contains",content:"Failure records used to carry their own audit.\\<type>.error event types. Those types no longer exist. Stored Alerts subscriptions and direct event-bus consumers that match audit.\\<type>.error (or a bare \\<type>.error) must be updated by hand to match audit.\\<type> and check outcome for failures. Conditions that rely on the former has\\_error, input and output fields no longer behave as before and must also be updated by hand; there is no automatic migration."},{heading:"what-an-event-contains",content:"The middlewares publish the record after executing the operation, whether it succeeded or returned an error. This lets you investigate attempts as well as confirmed changes."},{heading:"what-an-event-contains",content:"On failure, error.code is one of validation (bad input, HTTP 400/422), unauthorized (401), forbidden (403), not\\_found (404), conflict (409) or unavailable (503). Anything else, including EST rejections for now, is internal; the human-readable text stays in error.message."},{heading:"coverage",content:"The backend applies auditing to mutations of:"},{heading:"coverage",content:"authorities, certificates and issuance profiles;"},{heading:"coverage",content:"keys and KMS engines;"},{heading:"coverage",content:"devices and identities;"},{heading:"coverage",content:"DMSs and enrollment operations;"},{heading:"coverage",content:"validation functions and CRL;"},{heading:"coverage",content:"principals, policies and authorization grants."},{heading:"coverage",content:"Do not confuse these events with domain events. A domain event announces that a resource changed so another component can react; the audit event keeps input, output and principal context for investigation."},{heading:"publication-and-persistence",content:"Services publish audit records to the event bus when their PublisherEventBus is enabled. The backend code does not, by itself, implement a queryable, durable audit file."},{heading:"publication-and-persistence",content:"If you need retention, search, tamper protection or regulatory export, connect a consumer that persists the events into the system approved by your organization."},{heading:"publication-and-persistence",content:"Design the consumer to:"},{heading:"publication-and-persistence",content:"subscribe to the audit.# types, which cover every record of every action, success and failure alike;"},{heading:"publication-and-persistence",content:"keep the complete CloudEvent unmodified;"},{heading:"publication-and-persistence",content:"record the ingestion time and detect duplicates by ID;"},{heading:"publication-and-persistence",content:"encrypt in transit and at rest;"},{heading:"publication-and-persistence",content:"restrict reading and deletion to a role separate from the PKI operator;"},{heading:"publication-and-persistence",content:"apply an explicit retention and legal hold policy;"},{heading:"publication-and-persistence",content:"alert if it stops consuming or the pending queue grows."},{heading:"sensitive-data",content:"The request and result fields can contain subjects, metadata, public material, configuration or error messages. Evaluate their classification before sending them to an external platform."},{heading:"sensitive-data",content:"Known credentials are removed from request and result before publication: webhook client secrets, mTLS keys and API keys, imported CA keys, imported private keys and EST client mutual-TLS keys. If removal cannot complete, the record is still published without request and result and with redacted set to failed."},{heading:"sensitive-data",content:"Do not log private keys, provider secrets or full tokens in automations around Lamassu. Restrict export and apply redaction at the destination without destroying the fields needed for attribution."},{heading:"bound-the-interval",content:"Start from the reported time and normalize every source to UTC."},{heading:"identify-the-operation",content:"Filter by event type, service source and resource identifier."},{heading:"attribute-the-principal",content:"Review principals and correlate them with the OIDC provider or the X.509 identity valid at that moment."},{heading:"compare-intent-and-result",content:"Contrast request, outcome/error and result. A failed attempt does not mean the resource changed."},{heading:"follow-the-effect",content:"Look for the domain events and service records that share resource and time window. In a CA revocation, include the cascading operations."},{heading:"periodic-verification",content:"Generate a controlled mutation in a test environment and check that:"},{heading:"periodic-verification",content:"a successful audit event appears;"},{heading:"periodic-verification",content:"the principal matches the identity used;"},{heading:"periodic-verification",content:"the consumer persists it exactly once;"},{heading:"periodic-verification",content:"it can be retrieved by resource, actor and period;"},{heading:"periodic-verification",content:"a consumer outage raises an alert."},{heading:"periodic-verification",content:'For metrics, traces and technical logs of the deployment, see Troubleshooting. Audit answers "who tried to change what"; observability explains how the system behaved.'}],headings:[{id:"what-an-event-contains",content:"What an event contains"},{id:"coverage",content:"Coverage"},{id:"publication-and-persistence",content:"Publication and persistence"},{id:"sensitive-data",content:"Sensitive data"},{id:"a-reproducible-investigation",content:"A reproducible investigation"},{id:"bound-the-interval",content:"Bound the interval"},{id:"identify-the-operation",content:"Identify the operation"},{id:"attribute-the-principal",content:"Attribute the principal"},{id:"compare-intent-and-result",content:"Compare intent and result"},{id:"follow-the-effect",content:"Follow the effect"},{id:"periodic-verification",content:"Periodic verification"}]};const u=[{depth:2,url:"#what-an-event-contains",title:e.jsx(e.Fragment,{children:"What an event contains"})},{depth:2,url:"#coverage",title:e.jsx(e.Fragment,{children:"Coverage"})},{depth:2,url:"#publication-and-persistence",title:e.jsx(e.Fragment,{children:"Publication and persistence"})},{depth:2,url:"#sensitive-data",title:e.jsx(e.Fragment,{children:"Sensitive data"})},{depth:2,url:"#a-reproducible-investigation",title:e.jsx(e.Fragment,{children:"A reproducible investigation"})},{depth:3,url:"#bound-the-interval",title:e.jsx(e.Fragment,{children:"Bound the interval"})},{depth:3,url:"#identify-the-operation",title:e.jsx(e.Fragment,{children:"Identify the operation"})},{depth:3,url:"#attribute-the-principal",title:e.jsx(e.Fragment,{children:"Attribute the principal"})},{depth:3,url:"#compare-intent-and-result",title:e.jsx(e.Fragment,{children:"Compare intent and result"})},{depth:3,url:"#follow-the-effect",title:e.jsx(e.Fragment,{children:"Follow the effect"})},{depth:2,url:"#periodic-verification",title:e.jsx(e.Fragment,{children:"Periodic verification"})}];function d(n){const t={a:"a",code:"code",del:"del",div:"div",h2:"h2",h3:"h3",ins:"ins",li:"li",ol:"ol",p:"p",ul:"ul",...n.components},{Callout:i,Step:o,Steps:r}=t;return i||a("Callout"),o||a("Step"),r||a("Steps"),e.jsxs(e.Fragment,{children:[e.jsxs(t.p,{children:["Lamassu instruments the mutable operations of its services with audit events. Each event describes the operation, the principals that matched, the ",e.jsx(t.del,{className:"lm-diff-del",children:"input"}),e.jsx(t.ins,{className:"lm-diff-ins",children:"request"}),", the result",e.jsx(t.del,{className:"lm-diff-del",children:" and whether it ended in"}),e.jsx(t.ins,{className:"lm-diff-ins",children:", the outcome and, on failure, the"})," error."]}),`
`,e.jsx(t.h2,{id:"what-an-event-contains",children:"What an event contains"}),`
`,e.jsx(t.p,{children:"The audit body includes:"}),`
`,e.jsxs(t.ul,{children:[`
`,e.jsxs(t.li,{className:"lm-diff-del lm-diff-block",children:[e.jsx(t.code,{children:"input"}),": data received by the operation;"]}),`
`,e.jsxs(t.li,{className:"lm-diff-del lm-diff-block",children:[e.jsx(t.code,{children:"has_error"}),": whether the service returned an error;"]}),`
`,e.jsxs(t.li,{className:"lm-diff-del lm-diff-block",children:[e.jsx(t.code,{children:"output"}),": produced result or error message;"]}),`
`,e.jsxs(t.li,{children:[e.jsx("code",{children:"principals"}),": who the operation is attributed to. The field is always populated: the matching principal id for authorized requests; ",e.jsx("code",{children:"system:"}),"-prefixed values for internal service calls, background jobs and event-bus handlers; ",e.jsx("code",{children:"x509:<CN>/<serial>"})," for EST client-certificate authentication (",e.jsx("code",{children:"x509-unverified:"})," when authentication failed); ",e.jsx("code",{children:"webhook:<name>"})," (or ",e.jsx("code",{children:"webhook:<host>"})," when the webhook has no name) for EST webhook authentication; ",e.jsx("code",{children:"anonymous"})," for unauthenticated EST; and ",e.jsx("code",{children:"unknown"})," when no identity is available. Combined EST authentication can list several principals."]}),`
`,e.jsxs(t.li,{className:"lm-diff-ins lm-diff-block",children:[e.jsx("code",{children:"action"}),": the operation that was audited, for example ",e.jsx("code",{children:"ca.create"}),";"]}),`
`,e.jsxs(t.li,{className:"lm-diff-ins lm-diff-block",children:[e.jsx("code",{children:"outcome"}),": whether the operation succeeded or failed;"]}),`
`,e.jsxs(t.li,{className:"lm-diff-ins lm-diff-block",children:[e.jsx("code",{children:"error"}),": present only on failure. An object with ",e.jsx("code",{children:"code"})," and ",e.jsx("code",{children:"message"}),";"]}),`
`,e.jsxs(t.li,{className:"lm-diff-ins lm-diff-block",children:[e.jsx("code",{children:"request"}),": redacted copy of the input. Absent when redaction could not complete;"]}),`
`,e.jsxs(t.li,{className:"lm-diff-ins lm-diff-block",children:[e.jsx("code",{children:"result"}),": redacted copy of the output. Present only on success, and only when the operation produced output."]}),`
`]}),`
`,e.jsxs(t.p,{children:[e.jsxs(t.del,{className:"lm-diff-del",children:["Successful operations publish the operation type prefixed with ",e.jsx(t.code,{children:"audit."}),". Failures publish the same type with a ",e.jsx(t.code,{children:".error"})," suffix: a successful ",e.jsx(t.code,{children:"audit.dms.create"})," corresponds to the failure type ",e.jsx(t.code,{children:"audit.dms.create.error"})]}),e.jsxs(t.ins,{className:"lm-diff-ins",children:["Every record of an action publishes one type, ",e.jsx("code",{children:"audit.<action>"})," (for example ",e.jsx("code",{children:"audit.dms.create"}),"). Failures publish the same type, distinguished by ",e.jsx("code",{children:"outcome"})," and the ",e.jsx("code",{children:"error"})," field; the former ",e.jsx("code",{children:"audit.<action>.error"})," failure types no longer exist"]}),". The CloudEvents event additionally adds source, identifier, date and type. Its ",e.jsx("code",{children:"subject"})," names the affected resource, for example ",e.jsx("code",{children:"ca/<id>"}),", ",e.jsx("code",{children:"certificate/<serial>"}),", ",e.jsx("code",{children:"profile/<id>"}),", ",e.jsx("code",{children:"kms/<uuid>"}),", ",e.jsx("code",{children:"device/<id>"}),", ",e.jsx("code",{children:"device-group/<id>"}),", ",e.jsx("code",{children:"dms/<id>"})," or ",e.jsx("code",{children:"crl/<ca-id>"}),". A failed creation that produces no output has no subject. Records of the same operation across services also share the same CloudEvents ",e.jsx("code",{children:"traceid"}),", so you can follow one operation end to end."]}),`
`,e.jsx(t.div,{className:"lm-diff-del lm-diff-block",children:e.jsx(i,{type:"warn",title:"Update consumers that match .error types",children:e.jsxs(t.p,{children:["The failure type changed shape: it is now prefixed with ",e.jsx(t.code,{children:"audit."})," instead of being the bare operation type with a ",e.jsx(t.code,{children:".error"})," suffix. Consumers or stored subscriptions that match operation types ending in ",e.jsx(t.code,{children:".error"})," must be updated by hand to match ",e.jsx(t.code,{children:"audit.<type>.error"}),"; no automatic rename occurs."]})})}),`
`,e.jsx(t.div,{className:"lm-diff-ins lm-diff-block",children:e.jsx(i,{type:"warn",title:"Breaking change: the .error failure types are gone",children:e.jsxs(t.p,{children:["Failure records used to carry their own ",e.jsx("code",{children:"audit.<type>.error"})," event types. Those types no longer exist. Stored Alerts subscriptions and direct event-bus consumers that match ",e.jsx("code",{children:"audit.<type>.error"})," (or a bare ",e.jsx("code",{children:"<type>.error"}),") must be updated by hand to match ",e.jsx("code",{children:"audit.<type>"})," and check ",e.jsx("code",{children:"outcome"})," for failures. Conditions that rely on the former ",e.jsx("code",{children:"has_error"}),", ",e.jsx("code",{children:"input"})," and ",e.jsx("code",{children:"output"})," fields no longer behave as before and must also be updated by hand; there is no automatic migration."]})})}),`
`,e.jsx(i,{type:"info",title:"Failed attempts are audited too",children:e.jsx(t.p,{children:"The middlewares publish the record after executing the operation, whether it succeeded or returned an error. This lets you investigate attempts as well as confirmed changes."})}),`
`,e.jsx(t.div,{className:"lm-diff-ins lm-diff-block",children:e.jsxs(t.p,{children:["On failure, ",e.jsx("code",{children:"error.code"})," is one of ",e.jsx("code",{children:"validation"})," (bad input, HTTP 400/422), ",e.jsx("code",{children:"unauthorized"})," (401), ",e.jsx("code",{children:"forbidden"})," (403), ",e.jsx("code",{children:"not_found"})," (404), ",e.jsx("code",{children:"conflict"})," (409) or ",e.jsx("code",{children:"unavailable"})," (503). Anything else, including EST rejections for now, is ",e.jsx("code",{children:"internal"}),"; the human-readable text stays in ",e.jsx("code",{children:"error.message"}),"."]})}),`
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
`,e.jsx(i,{type:"warn",title:"The bus does not replace a compliance archive",children:e.jsx(t.p,{children:"If you need retention, search, tamper protection or regulatory export, connect a consumer that persists the events into the system approved by your organization."})}),`
`,e.jsx(t.p,{children:"Design the consumer to:"}),`
`,e.jsxs(t.ul,{children:[`
`,e.jsxs(t.li,{children:["subscribe to the ",e.jsx("code",{children:"audit.#"})," types, which cover ",e.jsxs(t.del,{className:"lm-diff-del",children:["both successful records and ",e.jsx(t.code,{children:"audit.<type>.error"})," "]}),e.jsx(t.ins,{className:"lm-diff-ins",children:"every record of every action, success and "}),"failure ",e.jsx(t.del,{className:"lm-diff-del",children:"records"}),e.jsx(t.ins,{className:"lm-diff-ins",children:"alike"}),";"]}),`
`,e.jsx(t.li,{children:"keep the complete CloudEvent unmodified;"}),`
`,e.jsx(t.li,{children:"record the ingestion time and detect duplicates by ID;"}),`
`,e.jsx(t.li,{children:"encrypt in transit and at rest;"}),`
`,e.jsx(t.li,{children:"restrict reading and deletion to a role separate from the PKI operator;"}),`
`,e.jsx(t.li,{children:"apply an explicit retention and legal hold policy;"}),`
`,e.jsx(t.li,{children:"alert if it stops consuming or the pending queue grows."}),`
`]}),`
`,e.jsx(t.h2,{id:"sensitive-data",children:"Sensitive data"}),`
`,e.jsxs(t.p,{children:["The ",e.jsx(t.del,{className:"lm-diff-del",children:"input and output"}),e.jsxs(t.ins,{className:"lm-diff-ins",children:[e.jsx("code",{children:"request"})," and ",e.jsx("code",{children:"result"})]})," fields can contain subjects, metadata, public material, configuration or error messages. Evaluate their classification before sending them to an external platform."]}),`
`,e.jsx(t.div,{className:"lm-diff-del lm-diff-block",children:e.jsx(i,{type:"warn",title:"DMS records can include webhook credentials",children:e.jsxs(t.p,{children:["Audit records for DMS operations (such as ",e.jsx(t.code,{children:"dms.create"}),", ",e.jsx(t.code,{children:"dms.update"}),", ",e.jsx(t.code,{children:"dms.metadata.update"})," and ",e.jsx(t.code,{children:"dms.bind-device-id"}),") currently include the full DMS input and output, which can contain webhook credentials. Restrict who can consume the audit stream and apply redaction at the destination."]})})}),`
`,e.jsx(t.div,{className:"lm-diff-ins lm-diff-block",children:e.jsx(i,{type:"warn",title:"Known credentials are removed before publication, fail-closed",children:e.jsxs(t.p,{children:["Known credentials are removed from ",e.jsx("code",{children:"request"})," and ",e.jsx("code",{children:"result"})," before publication: webhook client secrets, mTLS keys and API keys, imported CA keys, imported private keys and EST client mutual-TLS keys. If removal cannot complete, the record is still published without ",e.jsx("code",{children:"request"})," and ",e.jsx("code",{children:"result"})," and with ",e.jsx("code",{children:"redacted"})," set to ",e.jsx("code",{children:"failed"}),"."]})})}),`
`,e.jsx(t.p,{children:"Do not log private keys, provider secrets or full tokens in automations around Lamassu. Restrict export and apply redaction at the destination without destroying the fields needed for attribution."}),`
`,e.jsx(t.h2,{id:"a-reproducible-investigation",children:"A reproducible investigation"}),`
`,e.jsxs(r,{children:[e.jsxs(o,{children:[e.jsx(t.h3,{id:"bound-the-interval",children:"Bound the interval"}),e.jsx(t.p,{children:"Start from the reported time and normalize every source to UTC."})]}),e.jsxs(o,{children:[e.jsx(t.h3,{id:"identify-the-operation",children:"Identify the operation"}),e.jsx(t.p,{children:"Filter by event type, service source and resource identifier."})]}),e.jsxs(o,{children:[e.jsx(t.h3,{id:"attribute-the-principal",children:"Attribute the principal"}),e.jsx(t.p,{children:"Review principals and correlate them with the OIDC provider or the X.509 identity valid at that moment."})]}),e.jsxs(o,{children:[e.jsx(t.h3,{id:"compare-intent-and-result",children:"Compare intent and result"}),e.jsxs(t.p,{children:["Contrast ",e.jsx(t.del,{className:"lm-diff-del",children:"input, has_error and output"}),e.jsxs(t.ins,{className:"lm-diff-ins",children:[e.jsx("code",{children:"request"}),", ",e.jsx("code",{children:"outcome"}),"/",e.jsx("code",{children:"error"})," and ",e.jsx("code",{children:"result"})]}),". A failed attempt does not mean the resource changed."]})]}),e.jsxs(o,{children:[e.jsx(t.h3,{id:"follow-the-effect",children:"Follow the effect"}),e.jsx(t.p,{children:"Look for the domain events and service records that share resource and time window. In a CA revocation, include the cascading operations."})]})]}),`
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
