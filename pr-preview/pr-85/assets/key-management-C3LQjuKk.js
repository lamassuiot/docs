import{j as e}from"./index-DqgIL_Rv.js";let s=`

<span id="cryptographic-key-management" />

The Cryptographic Key Management Service (KMS) of Lamassu IoT centralizes the generation, import, custody and use of the platform's keys. This is where you manage the keys that support the CAs and the rest of the signing operations that depend on the PKI.

In the current configuration, Lamassu IoT works exclusively with asymmetric keys, such as RSA and elliptic curves. These keys are used to issue X.509 certificates, sign requests and perform authentication and validation operations within the system.

What the KMS solves [#what-the-kms-solves]

The KMS unifies key lifecycle management and prevents every service from having to integrate directly with a specific cryptographic provider.

In practice, it lets you:

* Generate new key pairs from Lamassu IoT.
* Import keys created externally.
* Delegate custody and cryptographic operations to external engines.
* Reuse existing keys for CAs, CSRs and signing or verification tasks.

Cryptographic engines [#cryptographic-engines]

Lamassu can work with different cryptographic engines depending on deployment requirements. In some environments a software engine is enough; in others custody must be delegated to an HSM, a cloud service or a specialized platform.

A single instance can have several engines configured at the same time, including multiple instances of the same type. This lets you adapt operations to different security, cost and regulatory requirements.

This guide is for the PKI operator: select and use an already enabled engine. Installation, credentials, persistent storage and connectivity belong to [Deployment](/docs/deployment/self-hosted/helm). Before generating a CA, check the default engine, advertised algorithms and a test signature. Availability in your installation depends on its version and configuration.

File System [#file-system]

Generates software keys and stores private material in files. Custody depends on installation permissions, storage and backups. Before using it for an operational CA, agree how the key will be recovered and how replicas will access it; the KMS record does not replace those files.

HashiCorp Vault [#hashicorp-vault]

The adapter uses KV storage for private material. This is not signing within Vault Transit: someone able to read the secret can recover the key. Review read permissions, availability and recovery with the deployment owner.

The adapter reaches Vault over its configured HTTP(S) endpoint. The Vault server certificate is verified against the system trust store; a Vault signed by a private CA is trusted by adding its CA certificate to the engine's \`ca_cert_file\` (PEM-encoded). \`insecure_skip_verify=true\` disables verification and is a last resort; agree the transport settings with the deployment owner.

AWS Secrets Manager [#aws-secrets-manager]

Offers encrypted persistence in AWS at a cost. It protects the key at rest, but an authorized administrator can recover it; it does not provide the same extraction resistance as a KMS or HSM.

AWS KMS [#aws-kms]

Delegates signing to AWS KMS. The adapter also implements external material import, subject to provider capabilities and permissions. A key generated outside the service has already existed outside its custody; importing it does not remove those copies. Check generation, import and signing as separate operations.

PKCS#11 [#pkcs11]

Allows integrating local HSMs, isolated environments and *Key as a Service* offerings. Generation, persistence and extraction resistance depend on the specific device or provider. It is the most flexible option when policy requires hardware custody.

Azure Key Vault [#azure-key-vault]

The backend also provides adapters for **Key Vault Keys** and **Key Vault Secrets**. The former delegates signing to the key service; the latter stores private material as secrets and signs using that material. These are different custody models. Confirm which adapter is enabled in your installation and test the required operations.

Lamassu shows the enabled engines in the console.

Each engine defines which algorithms it supports, such as RSA or ECC/ECDSA, and which key sizes it can generate.

Confirm with the deployment operator which engine is configured as the default. That engine will be used when a process needs to create or persist a key and the user has not selected a specific one, for example when creating or importing a CA.

Key inventory [#key-inventory]

The main KMS screen shows the complete inventory of keys registered in the system. It is the reference view for reviewing which keys exist, where they are kept and which entities they relate to.

The table includes the following fields:

* **Name**: descriptive name of the key.
* **Type**: algorithm and key size, for example RSA 2048 or EC P-256.
* **Strength**: visual indicator of cryptographic strength.
* **Public/Private**: whether Lamassu manages the full pair or only the public key.
* **Crypto Engine**: cryptographic engine keeping the key.
* **Aliases**: alternative names associated with the key.
* **Tags**: labels for classification and search.
* **Related Entities**: certificates or other entities linked to that key.

From this view you also reach the most common actions:

* **View Details** to inspect metadata, identifiers and relationships.
* **Generate CSR** to create a PKCS#10 request with the selected key.
* **Sign / Verify** to test cryptographic operations on the key.
* **Delete Key** to remove the key from the system.

<div className="lm-diff-ins lm-diff-block">
  Key identifiers and aliases [#key-identifiers-and-aliases]
</div>

<div className="lm-diff-ins lm-diff-block">
  Every key carries several identifiers:
</div>

<div className="lm-diff-ins lm-diff-block">
  * **\`id\`**: a UUID the database assigns when the key is registered. It never changes.
  * **\`digest\`**: a 64-hex SHA-256 fingerprint of the key's public key.
  * **\`key_id\`**: the name the key carries inside its crypto engine — the console shows it as the **Key Name**. Pre-KMS CA keys keep their SKI as their \`key_id\` until they are normalized.
  * **Aliases**: operator-defined alternative names for the key.
</div>

<div className="lm-diff-ins lm-diff-block">
  Any API path parameter that takes a key accepts the \`id\`, the \`digest\`, the \`key_id\`, an alias or a PKCS#11 URI. The KMS resolves what you pass in this order: a \`pkcs11:\` URI — the engine comes from the URI's token ID — then \`id\`, then \`digest\`, then \`key_id\`, then alias. A value shaped like a UUID or like 64 hex digits matches case-insensitively and is always read as an \`id\` or a \`digest\`, never as an alias: an \`id\` or \`digest\` that matches nothing returns \`404\` and is not retried as an alias.
</div>

<div className="lm-diff-ins lm-diff-block">
  A \`digest\` or a \`key_id\` can be held by several engines at once. When that happens it does not name a single key: the KMS returns \`400\` with the message \`keyID is held by several engines: identify the key by its pkcs11 URI or one of its aliases\`. The \`id\`, in contrast, always names exactly one key. Deployments with a single engine are unaffected.
</div>

<div className="lm-diff-ins lm-diff-block">
  Aliases have their own rules: an alias must not be a UUID (in any case), 64 hex digits (in any case) or start with \`pkcs11:\`, because identifiers of those shapes are never read as an alias. An alias equal to another key's \`key_id\` is also rejected, since the \`key_id\` would win at resolution time. A 40-hex SHA-1 SKI is still a valid alias.
</div>

<div className="lm-diff-ins lm-diff-block">
  An engine stores each public key once: storing the same public key twice in one engine is refused with \`409\`. The same public key in two different engines is allowed — each engine holds its own copy.
</div>

Create or import keys [#create-or-import-keys]

You need key administration permissions and a reachable engine. The issuance profile must allow the chosen algorithm if the key will be used in a CA or CSR. Open **Create New Key** and choose generation or import.

Generate a new key pair [#generate-a-new-key-pair]

If the key will be born inside Lamassu, the recommended flow is to generate a new pair managed directly by one of the configured engines.

On the wizard's first screen, choose **Generate New Key Pair** and then define the main parameters:

* **Key Name**: unique and descriptive name.
* **Crypto Engine**: engine that will keep the key.
* **Key Type** and **Key Size**: algorithm and size or curve.
* **Tags**: metadata to classify the key.
* **Metadata**: additional information for advanced uses.

Import an existing pair [#import-an-existing-pair]

Importing lets you register in Lamassu a key generated outside the platform. It is the usual flow in BYOK scenarios, migrations or integration with cryptographic material already in production.

* When you have an exportable private key and the destination engine supports import.
* When an existing PKI needs to be migrated without reissuing certificates.
* When Lamassu must operate with a root of trust created by a third party.

In the wizard, choose **Import Existing Key Pair** and complete the requested fields:

* **Key Name**: descriptive name within Lamassu IoT.
* **Crypto Engine**: engine that will keep the imported key.
* **Tags**: labels for organization and search.
* **Metadata**: additional optional information.
* **Private Key (PEM)**: private key in PEM format.

<div className="lm-diff-ins lm-diff-block">
  If a record in the destination engine already has the public key under a \`key_id\` different from its digest, import fails with \`409\` and names the existing record (\`engine <engine> stores this public key as key <key_id>\`). If the record is named by the digest and the engine already holds its private key, import also fails with \`409\`. If that record has only the public key, or the engine no longer holds the private key, import attaches the private key to the existing record, keeping its aliases, tags, metadata and any existing name. Importing the same public key into a different engine is allowed.
</div>

After a successful import, open the record, check the engine and public key, and perform a test signature. A non-exportable HSM key cannot be uploaded through this PEM form: configure engine access and check how the existing key is registered. Review dependencies and any provider resources already created if an operation fails partway through.

Operations on a key [#operations-on-a-key]

Each registered key has a detail view and several operational actions.

View details [#view-details]

The **View Details** screen concentrates the technical and administrative information of the key.

The **Overview** tab shows, among others, these fields:

* **Key Name**: descriptive name.
* **Key Identifier**: unique system identifier. Lamassu uses PKCS11-based ID formats.
* **Key Identifier**: the key's \`id\` (a UUID the database assigned), its \`digest\` (a 64-hex fingerprint of the public key) and its \`key_id\` (the name the key carries inside its engine). See [Key identifiers and aliases](#key-identifiers-and-aliases).
* **Tags**: associated labels.
* **Aliases**: alternative names.
* **Crypto Engine**: engine where the key resides.
* **Algorithm, Key Size & Strength**: algorithm, parameters and strength level.

The **Related Entities** section shows which Lamassu objects depend on that key.

The **Public Key** tab shows public material in PEM. The record’s identifier and URI locate the key; a PKCS#11-formatted URI does not establish that the engine is an HSM or that a local module can access it.

Sign and verify [#sign-and-verify]

The **Sign / Verify** action validates that the key and the cryptographic engine work correctly.

Sign a test message, save the signature and verify it using the same public key, algorithm and encoding. Then change the message: verification should fail. This tests one operation; it does not establish every engine capability or a CA’s chain.

When you open it, two areas appear: **Sign** and **Verify**.

Sign [#sign]

This tab uses the private key to generate a digital signature over a message or an already computed *digest*.

Main fields:

* **Algorithm**: signing algorithm available for the key type.
* **Message Type**: \`Raw\` for clear data or \`Digest\` for a precomputed hash.
* **Payload Encoding**: input encoding, such as UTF-8, Hex or Base64.
* **Message**: content to sign.
* **Signature**: result of the operation, shown in hexadecimal.

Verify [#verify]

This tab checks whether a signature corresponds to the associated public key.

Main fields:

* **Algorithm**: must match the algorithm used for the signature.
* **Message Type**: \`Raw\` or \`Digest\`.
* **Payload Encoding**: encoding of the message.
* **Message**: original message or hash.
* **Signature**: signature to check.
* **Result**: indicator of the validation result.

Generate a CSR [#generate-a-csr]

The **Generate CSR** action creates a PKCS#10 request signed with the private key kept in Lamassu, without exposing it outside the cryptographic engine.

This flow is useful for:

* Requesting certificates from an external CA.
* Renewing an identity while keeping the same key.

When you open the form, it asks for the subject data and the main certificate attributes:

* **Common Name (CN)**: main name of the identity.
* **Organization (O)**: organization or company.
* **Organizational Unit (OU)**: department or unit.
* **Country (C)**: two-letter country code.
* **State / Province (ST)**: state or province.
* **Locality (L)**: city or locality.
* **Email Address**: contact email.
* **Subject Alternative Names (SANs)**: alternative names or identifiers, such as DNS or IP.

Download the CSR and run \`openssl req -in request.csr -noout -verify -text\`. Check signature, subject and SAN before sending it. A CSR does not determine the final certificate by itself: [issuance policy](/docs/platform/pki/certificate-profiles) can replace its fields.

Sign locally with PKCS#11 [#sign-locally-with-pkcs11]

Lamassu also offers specific help for local integrations through **Sign locally with OpenSSL & PKCS11 tools**.

It requires the module, token and permissions of the corresponding provider. Check that the Lamassu identifier matches the object accessible from that module. Module configuration belongs to the client environment or [Deployment](/docs/deployment/self-hosted/helm).

Before deleting a key [#before-deleting-a-key]

Review **Related Entities** and locate CAs, certificates and validation processes that still need signatures. Revoking a CA does not remove the need to publish status during its retention period. Deleting a key does not automatically revoke its certificates either. Plan replacement and retention before using **Delete Key**; provider deletion behavior depends on the engine.

The KMS refuses to delete a key that certificates still reference, with \`409\` \`key is in use\`. Revoking a certificate or letting it expire does not release its key reference. Deleting a CA releases the references from its own current certificate and linked reissued certificates, which stay in place to back the CRL and OCSP, and then attempts to delete the key. If other certificates still reference the key, such as another CA sharing it, the KMS keeps it. The certificates the CA issued keep their own key references, even when revoked. The API lets you delete such a certificate only once its issuer CA no longer exists, and deleting it removes it from the CRL and OCSP responses, so keep revoked certificates for their retention period and delete only expired or superseded ones. The KMS also refuses to delete a key that signs the CRL of a CA whose CRL settings are still \`ACTIVE\`, with the same \`409\` \`key is in use\`; that reference is released when the settings are finalized, after the CA is revoked permanently or expires (see [CRL](/docs/platform/pki/crl)). Legacy references retained by the upgrade migration are described in the [upgrade guide](/docs/upgrades/3-8-0-to-4-0-0#references-between-certificates-keys-and-crl-settings).
`,a={title:"Keys and cryptographic engines",description:"Generate, import and operate keys without coupling the PKI to a specific provider."},r={isNew:!1,changes:10,title:void 0,description:void 0},o={contents:[{heading:void 0,content:"The Cryptographic Key Management Service (KMS) of Lamassu IoT centralizes the generation, import, custody and use of the platform's keys. This is where you manage the keys that support the CAs and the rest of the signing operations that depend on the PKI."},{heading:void 0,content:"In the current configuration, Lamassu IoT works exclusively with asymmetric keys, such as RSA and elliptic curves. These keys are used to issue X.509 certificates, sign requests and perform authentication and validation operations within the system."},{heading:"what-the-kms-solves",content:"The KMS unifies key lifecycle management and prevents every service from having to integrate directly with a specific cryptographic provider."},{heading:"what-the-kms-solves",content:"In practice, it lets you:"},{heading:"what-the-kms-solves",content:"Generate new key pairs from Lamassu IoT."},{heading:"what-the-kms-solves",content:"Import keys created externally."},{heading:"what-the-kms-solves",content:"Delegate custody and cryptographic operations to external engines."},{heading:"what-the-kms-solves",content:"Reuse existing keys for CAs, CSRs and signing or verification tasks."},{heading:"cryptographic-engines",content:"Lamassu can work with different cryptographic engines depending on deployment requirements. In some environments a software engine is enough; in others custody must be delegated to an HSM, a cloud service or a specialized platform."},{heading:"cryptographic-engines",content:"A single instance can have several engines configured at the same time, including multiple instances of the same type. This lets you adapt operations to different security, cost and regulatory requirements."},{heading:"cryptographic-engines",content:"This guide is for the PKI operator: select and use an already enabled engine. Installation, credentials, persistent storage and connectivity belong to Deployment. Before generating a CA, check the default engine, advertised algorithms and a test signature. Availability in your installation depends on its version and configuration."},{heading:"file-system",content:"Generates software keys and stores private material in files. Custody depends on installation permissions, storage and backups. Before using it for an operational CA, agree how the key will be recovered and how replicas will access it; the KMS record does not replace those files."},{heading:"hashicorp-vault",content:"The adapter uses KV storage for private material. This is not signing within Vault Transit: someone able to read the secret can recover the key. Review read permissions, availability and recovery with the deployment owner."},{heading:"hashicorp-vault",content:"The adapter reaches Vault over its configured HTTP(S) endpoint. The Vault server certificate is verified against the system trust store; a Vault signed by a private CA is trusted by adding its CA certificate to the engine's `ca_cert_file` (PEM-encoded). `insecure_skip_verify=true` disables verification and is a last resort; agree the transport settings with the deployment owner."},{heading:"aws-secrets-manager",content:"Offers encrypted persistence in AWS at a cost. It protects the key at rest, but an authorized administrator can recover it; it does not provide the same extraction resistance as a KMS or HSM."},{heading:"aws-kms",content:"Delegates signing to AWS KMS. The adapter also implements external material import, subject to provider capabilities and permissions. A key generated outside the service has already existed outside its custody; importing it does not remove those copies. Check generation, import and signing as separate operations."},{heading:"pkcs11",content:"Allows integrating local HSMs, isolated environments and *Key as a Service* offerings. Generation, persistence and extraction resistance depend on the specific device or provider. It is the most flexible option when policy requires hardware custody."},{heading:"azure-key-vault",content:"The backend also provides adapters for **Key Vault Keys** and **Key Vault Secrets**. The former delegates signing to the key service; the latter stores private material as secrets and signs using that material. These are different custody models. Confirm which adapter is enabled in your installation and test the required operations."},{heading:"azure-key-vault",content:"Lamassu shows the enabled engines in the console."},{heading:"azure-key-vault",content:"Each engine defines which algorithms it supports, such as RSA or ECC/ECDSA, and which key sizes it can generate."},{heading:"azure-key-vault",content:"Confirm with the deployment operator which engine is configured as the default. That engine will be used when a process needs to create or persist a key and the user has not selected a specific one, for example when creating or importing a CA."},{heading:"key-inventory",content:"The main KMS screen shows the complete inventory of keys registered in the system. It is the reference view for reviewing which keys exist, where they are kept and which entities they relate to."},{heading:"key-inventory",content:"The table includes the following fields:"},{heading:"key-inventory",content:"**Name**: descriptive name of the key."},{heading:"key-inventory",content:"**Type**: algorithm and key size, for example RSA 2048 or EC P-256."},{heading:"key-inventory",content:"**Strength**: visual indicator of cryptographic strength."},{heading:"key-inventory",content:"**Public/Private**: whether Lamassu manages the full pair or only the public key."},{heading:"key-inventory",content:"**Crypto Engine**: cryptographic engine keeping the key."},{heading:"key-inventory",content:"**Aliases**: alternative names associated with the key."},{heading:"key-inventory",content:"**Tags**: labels for classification and search."},{heading:"key-inventory",content:"**Related Entities**: certificates or other entities linked to that key."},{heading:"key-inventory",content:"From this view you also reach the most common actions:"},{heading:"key-inventory",content:"**View Details** to inspect metadata, identifiers and relationships."},{heading:"key-inventory",content:"**Generate CSR** to create a PKCS#10 request with the selected key."},{heading:"key-inventory",content:"**Sign / Verify** to test cryptographic operations on the key."},{heading:"key-inventory",content:"**Delete Key** to remove the key from the system."},{heading:"key-identifiers-and-aliases",content:"Every key carries several identifiers:"},{heading:"key-identifiers-and-aliases",content:"**`id`**: a UUID the database assigns when the key is registered. It never changes."},{heading:"key-identifiers-and-aliases",content:"**`digest`**: a 64-hex SHA-256 fingerprint of the key's public key."},{heading:"key-identifiers-and-aliases",content:"**`key_id`**: the name the key carries inside its crypto engine — the console shows it as the **Key Name**. Pre-KMS CA keys keep their SKI as their `key_id` until they are normalized."},{heading:"key-identifiers-and-aliases",content:"**Aliases**: operator-defined alternative names for the key."},{heading:"key-identifiers-and-aliases",content:"Any API path parameter that takes a key accepts the `id`, the `digest`, the `key_id`, an alias or a PKCS#11 URI. The KMS resolves what you pass in this order: a `pkcs11:` URI — the engine comes from the URI's token ID — then `id`, then `digest`, then `key_id`, then alias. A value shaped like a UUID or like 64 hex digits matches case-insensitively and is always read as an `id` or a `digest`, never as an alias: an `id` or `digest` that matches nothing returns `404` and is not retried as an alias."},{heading:"key-identifiers-and-aliases",content:"A `digest` or a `key_id` can be held by several engines at once. When that happens it does not name a single key: the KMS returns `400` with the message `keyID is held by several engines: identify the key by its pkcs11 URI or one of its aliases`. The `id`, in contrast, always names exactly one key. Deployments with a single engine are unaffected."},{heading:"key-identifiers-and-aliases",content:"Aliases have their own rules: an alias must not be a UUID (in any case), 64 hex digits (in any case) or start with `pkcs11:`, because identifiers of those shapes are never read as an alias. An alias equal to another key's `key_id` is also rejected, since the `key_id` would win at resolution time. A 40-hex SHA-1 SKI is still a valid alias."},{heading:"key-identifiers-and-aliases",content:"An engine stores each public key once: storing the same public key twice in one engine is refused with `409`. The same public key in two different engines is allowed — each engine holds its own copy."},{heading:"create-or-import-keys",content:"You need key administration permissions and a reachable engine. The issuance profile must allow the chosen algorithm if the key will be used in a CA or CSR. Open **Create New Key** and choose generation or import."},{heading:"generate-a-new-key-pair",content:"If the key will be born inside Lamassu, the recommended flow is to generate a new pair managed directly by one of the configured engines."},{heading:"generate-a-new-key-pair",content:"On the wizard's first screen, choose **Generate New Key Pair** and then define the main parameters:"},{heading:"generate-a-new-key-pair",content:"**Key Name**: unique and descriptive name."},{heading:"generate-a-new-key-pair",content:"**Crypto Engine**: engine that will keep the key."},{heading:"generate-a-new-key-pair",content:"**Key Type** and **Key Size**: algorithm and size or curve."},{heading:"generate-a-new-key-pair",content:"**Tags**: metadata to classify the key."},{heading:"generate-a-new-key-pair",content:"**Metadata**: additional information for advanced uses."},{heading:"import-an-existing-pair",content:"Importing lets you register in Lamassu a key generated outside the platform. It is the usual flow in BYOK scenarios, migrations or integration with cryptographic material already in production."},{heading:"import-an-existing-pair",content:"When you have an exportable private key and the destination engine supports import."},{heading:"import-an-existing-pair",content:"When an existing PKI needs to be migrated without reissuing certificates."},{heading:"import-an-existing-pair",content:"When Lamassu must operate with a root of trust created by a third party."},{heading:"import-an-existing-pair",content:"In the wizard, choose **Import Existing Key Pair** and complete the requested fields:"},{heading:"import-an-existing-pair",content:"**Key Name**: descriptive name within Lamassu IoT."},{heading:"import-an-existing-pair",content:"**Crypto Engine**: engine that will keep the imported key."},{heading:"import-an-existing-pair",content:"**Tags**: labels for organization and search."},{heading:"import-an-existing-pair",content:"**Metadata**: additional optional information."},{heading:"import-an-existing-pair",content:"**Private Key (PEM)**: private key in PEM format."},{heading:"import-an-existing-pair",content:"If a record in the destination engine already has the public key under a `key_id` different from its digest, import fails with `409` and names the existing record (`engine <engine> stores this public key as key <key_id>`). If the record is named by the digest and the engine already holds its private key, import also fails with `409`. If that record has only the public key, or the engine no longer holds the private key, import attaches the private key to the existing record, keeping its aliases, tags, metadata and any existing name. Importing the same public key into a different engine is allowed."},{heading:"import-an-existing-pair",content:"After a successful import, open the record, check the engine and public key, and perform a test signature. A non-exportable HSM key cannot be uploaded through this PEM form: configure engine access and check how the existing key is registered. Review dependencies and any provider resources already created if an operation fails partway through."},{heading:"operations-on-a-key",content:"Each registered key has a detail view and several operational actions."},{heading:"view-details",content:"The **View Details** screen concentrates the technical and administrative information of the key."},{heading:"view-details",content:"The **Overview** tab shows, among others, these fields:"},{heading:"view-details",content:"**Key Name**: descriptive name."},{heading:"view-details",content:"**Key Identifier**: the key's `id` (a UUID the database assigned), its `digest` (a 64-hex fingerprint of the public key) and its `key_id` (the name the key carries inside its engine). See Key identifiers and aliases."},{heading:"view-details",content:"**Tags**: associated labels."},{heading:"view-details",content:"**Aliases**: alternative names."},{heading:"view-details",content:"**Crypto Engine**: engine where the key resides."},{heading:"view-details",content:"**Algorithm, Key Size & Strength**: algorithm, parameters and strength level."},{heading:"view-details",content:"The **Related Entities** section shows which Lamassu objects depend on that key."},{heading:"view-details",content:"The **Public Key** tab shows public material in PEM. The record’s identifier and URI locate the key; a PKCS#11-formatted URI does not establish that the engine is an HSM or that a local module can access it."},{heading:"sign-and-verify",content:"The **Sign / Verify** action validates that the key and the cryptographic engine work correctly."},{heading:"sign-and-verify",content:"Sign a test message, save the signature and verify it using the same public key, algorithm and encoding. Then change the message: verification should fail. This tests one operation; it does not establish every engine capability or a CA’s chain."},{heading:"sign-and-verify",content:"When you open it, two areas appear: **Sign** and **Verify**."},{heading:"sign",content:"This tab uses the private key to generate a digital signature over a message or an already computed *digest*."},{heading:"sign",content:"Main fields:"},{heading:"sign",content:"**Algorithm**: signing algorithm available for the key type."},{heading:"sign",content:"**Message Type**: `Raw` for clear data or `Digest` for a precomputed hash."},{heading:"sign",content:"**Payload Encoding**: input encoding, such as UTF-8, Hex or Base64."},{heading:"sign",content:"**Message**: content to sign."},{heading:"sign",content:"**Signature**: result of the operation, shown in hexadecimal."},{heading:"verify",content:"This tab checks whether a signature corresponds to the associated public key."},{heading:"verify",content:"Main fields:"},{heading:"verify",content:"**Algorithm**: must match the algorithm used for the signature."},{heading:"verify",content:"**Message Type**: `Raw` or `Digest`."},{heading:"verify",content:"**Payload Encoding**: encoding of the message."},{heading:"verify",content:"**Message**: original message or hash."},{heading:"verify",content:"**Signature**: signature to check."},{heading:"verify",content:"**Result**: indicator of the validation result."},{heading:"generate-a-csr",content:"The **Generate CSR** action creates a PKCS#10 request signed with the private key kept in Lamassu, without exposing it outside the cryptographic engine."},{heading:"generate-a-csr",content:"This flow is useful for:"},{heading:"generate-a-csr",content:"Requesting certificates from an external CA."},{heading:"generate-a-csr",content:"Renewing an identity while keeping the same key."},{heading:"generate-a-csr",content:"When you open the form, it asks for the subject data and the main certificate attributes:"},{heading:"generate-a-csr",content:"**Common Name (CN)**: main name of the identity."},{heading:"generate-a-csr",content:"**Organization (O)**: organization or company."},{heading:"generate-a-csr",content:"**Organizational Unit (OU)**: department or unit."},{heading:"generate-a-csr",content:"**Country (C)**: two-letter country code."},{heading:"generate-a-csr",content:"**State / Province (ST)**: state or province."},{heading:"generate-a-csr",content:"**Locality (L)**: city or locality."},{heading:"generate-a-csr",content:"**Email Address**: contact email."},{heading:"generate-a-csr",content:"**Subject Alternative Names (SANs)**: alternative names or identifiers, such as DNS or IP."},{heading:"generate-a-csr",content:"Download the CSR and run `openssl req -in request.csr -noout -verify -text`. Check signature, subject and SAN before sending it. A CSR does not determine the final certificate by itself: issuance policy can replace its fields."},{heading:"sign-locally-with-pkcs11",content:"Lamassu also offers specific help for local integrations through **Sign locally with OpenSSL & PKCS11 tools**."},{heading:"sign-locally-with-pkcs11",content:"It requires the module, token and permissions of the corresponding provider. Check that the Lamassu identifier matches the object accessible from that module. Module configuration belongs to the client environment or Deployment."},{heading:"before-deleting-a-key",content:"Review **Related Entities** and locate CAs, certificates and validation processes that still need signatures. Revoking a CA does not remove the need to publish status during its retention period. Deleting a key does not automatically revoke its certificates either. Plan replacement and retention before using **Delete Key**; provider deletion behavior depends on the engine."},{heading:"before-deleting-a-key",content:"The KMS refuses to delete a key that certificates still reference, with `409` `key is in use`. Revoking a certificate or letting it expire does not release its key reference. Deleting a CA releases the references from its own current certificate and linked reissued certificates, which stay in place to back the CRL and OCSP, and then attempts to delete the key. If other certificates still reference the key, such as another CA sharing it, the KMS keeps it. The certificates the CA issued keep their own key references, even when revoked. The API lets you delete such a certificate only once its issuer CA no longer exists, and deleting it removes it from the CRL and OCSP responses, so keep revoked certificates for their retention period and delete only expired or superseded ones. The KMS also refuses to delete a key that signs the CRL of a CA whose CRL settings are still `ACTIVE`, with the same `409` `key is in use`; that reference is released when the settings are finalized, after the CA is revoked permanently or expires (see CRL). Legacy references retained by the upgrade migration are described in the upgrade guide."}],headings:[{id:"what-the-kms-solves",content:"What the KMS solves"},{id:"cryptographic-engines",content:"Cryptographic engines"},{id:"file-system",content:"File System"},{id:"hashicorp-vault",content:"HashiCorp Vault"},{id:"aws-secrets-manager",content:"AWS Secrets Manager"},{id:"aws-kms",content:"AWS KMS"},{id:"pkcs11",content:"PKCS#11"},{id:"azure-key-vault",content:"Azure Key Vault"},{id:"key-inventory",content:"Key inventory"},{id:"key-identifiers-and-aliases",content:"Key identifiers and aliases"},{id:"create-or-import-keys",content:"Create or import keys"},{id:"generate-a-new-key-pair",content:"Generate a new key pair"},{id:"import-an-existing-pair",content:"Import an existing pair"},{id:"operations-on-a-key",content:"Operations on a key"},{id:"view-details",content:"View details"},{id:"sign-and-verify",content:"Sign and verify"},{id:"sign",content:"Sign"},{id:"verify",content:"Verify"},{id:"generate-a-csr",content:"Generate a CSR"},{id:"sign-locally-with-pkcs11",content:"Sign locally with PKCS#11"},{id:"before-deleting-a-key",content:"Before deleting a key"}]};const d=[{depth:2,url:"#what-the-kms-solves",title:e.jsx(e.Fragment,{children:"What the KMS solves"})},{depth:2,url:"#cryptographic-engines",title:e.jsx(e.Fragment,{children:"Cryptographic engines"})},{depth:3,url:"#file-system",title:e.jsx(e.Fragment,{children:"File System"})},{depth:3,url:"#hashicorp-vault",title:e.jsx(e.Fragment,{children:"HashiCorp Vault"})},{depth:3,url:"#aws-secrets-manager",title:e.jsx(e.Fragment,{children:"AWS Secrets Manager"})},{depth:3,url:"#aws-kms",title:e.jsx(e.Fragment,{children:"AWS KMS"})},{depth:3,url:"#pkcs11",title:e.jsx(e.Fragment,{children:"PKCS#11"})},{depth:3,url:"#azure-key-vault",title:e.jsx(e.Fragment,{children:"Azure Key Vault"})},{depth:2,url:"#key-inventory",title:e.jsx(e.Fragment,{children:"Key inventory"})},{depth:2,url:"#key-identifiers-and-aliases",title:e.jsx(e.Fragment,{children:"Key identifiers and aliases"})},{depth:2,url:"#create-or-import-keys",title:e.jsx(e.Fragment,{children:"Create or import keys"})},{depth:3,url:"#generate-a-new-key-pair",title:e.jsx(e.Fragment,{children:"Generate a new key pair"})},{depth:3,url:"#import-an-existing-pair",title:e.jsx(e.Fragment,{children:"Import an existing pair"})},{depth:2,url:"#operations-on-a-key",title:e.jsx(e.Fragment,{children:"Operations on a key"})},{depth:3,url:"#view-details",title:e.jsx(e.Fragment,{children:"View details"})},{depth:3,url:"#sign-and-verify",title:e.jsx(e.Fragment,{children:"Sign and verify"})},{depth:4,url:"#sign",title:e.jsx(e.Fragment,{children:"Sign"})},{depth:4,url:"#verify",title:e.jsx(e.Fragment,{children:"Verify"})},{depth:3,url:"#generate-a-csr",title:e.jsx(e.Fragment,{children:"Generate a CSR"})},{depth:3,url:"#sign-locally-with-pkcs11",title:e.jsx(e.Fragment,{children:"Sign locally with PKCS#11"})},{depth:2,url:"#before-deleting-a-key",title:e.jsx(e.Fragment,{children:"Before deleting a key"})}];function i(t){const n={a:"a",code:"code",div:"div",em:"em",h2:"h2",h3:"h3",h4:"h4",li:"li",p:"p",strong:"strong",ul:"ul",...t.components};return e.jsxs(e.Fragment,{children:[e.jsx("span",{id:"cryptographic-key-management"}),`
`,e.jsx(n.p,{children:"The Cryptographic Key Management Service (KMS) of Lamassu IoT centralizes the generation, import, custody and use of the platform's keys. This is where you manage the keys that support the CAs and the rest of the signing operations that depend on the PKI."}),`
`,e.jsx(n.p,{children:"In the current configuration, Lamassu IoT works exclusively with asymmetric keys, such as RSA and elliptic curves. These keys are used to issue X.509 certificates, sign requests and perform authentication and validation operations within the system."}),`
`,e.jsx(n.h2,{id:"what-the-kms-solves",children:"What the KMS solves"}),`
`,e.jsx(n.p,{children:"The KMS unifies key lifecycle management and prevents every service from having to integrate directly with a specific cryptographic provider."}),`
`,e.jsx(n.p,{children:"In practice, it lets you:"}),`
`,e.jsxs(n.ul,{children:[`
`,e.jsx(n.li,{children:"Generate new key pairs from Lamassu IoT."}),`
`,e.jsx(n.li,{children:"Import keys created externally."}),`
`,e.jsx(n.li,{children:"Delegate custody and cryptographic operations to external engines."}),`
`,e.jsx(n.li,{children:"Reuse existing keys for CAs, CSRs and signing or verification tasks."}),`
`]}),`
`,e.jsx(n.h2,{id:"cryptographic-engines",children:"Cryptographic engines"}),`
`,e.jsx(n.p,{children:"Lamassu can work with different cryptographic engines depending on deployment requirements. In some environments a software engine is enough; in others custody must be delegated to an HSM, a cloud service or a specialized platform."}),`
`,e.jsx(n.p,{children:"A single instance can have several engines configured at the same time, including multiple instances of the same type. This lets you adapt operations to different security, cost and regulatory requirements."}),`
`,e.jsxs(n.p,{children:["This guide is for the PKI operator: select and use an already enabled engine. Installation, credentials, persistent storage and connectivity belong to ",e.jsx(n.a,{href:"/docs/deployment/self-hosted/helm",children:"Deployment"}),". Before generating a CA, check the default engine, advertised algorithms and a test signature. Availability in your installation depends on its version and configuration."]}),`
`,e.jsx(n.h3,{id:"file-system",children:"File System"}),`
`,e.jsx(n.p,{children:"Generates software keys and stores private material in files. Custody depends on installation permissions, storage and backups. Before using it for an operational CA, agree how the key will be recovered and how replicas will access it; the KMS record does not replace those files."}),`
`,e.jsx(n.h3,{id:"hashicorp-vault",children:"HashiCorp Vault"}),`
`,e.jsx(n.p,{children:"The adapter uses KV storage for private material. This is not signing within Vault Transit: someone able to read the secret can recover the key. Review read permissions, availability and recovery with the deployment owner."}),`
`,e.jsxs(n.p,{children:["The adapter reaches Vault over its configured HTTP(S) endpoint. The Vault server certificate is verified against the system trust store; a Vault signed by a private CA is trusted by adding its CA certificate to the engine's ",e.jsx(n.code,{children:"ca_cert_file"})," (PEM-encoded). ",e.jsx(n.code,{children:"insecure_skip_verify=true"})," disables verification and is a last resort; agree the transport settings with the deployment owner."]}),`
`,e.jsx(n.h3,{id:"aws-secrets-manager",children:"AWS Secrets Manager"}),`
`,e.jsx(n.p,{children:"Offers encrypted persistence in AWS at a cost. It protects the key at rest, but an authorized administrator can recover it; it does not provide the same extraction resistance as a KMS or HSM."}),`
`,e.jsx(n.h3,{id:"aws-kms",children:"AWS KMS"}),`
`,e.jsx(n.p,{children:"Delegates signing to AWS KMS. The adapter also implements external material import, subject to provider capabilities and permissions. A key generated outside the service has already existed outside its custody; importing it does not remove those copies. Check generation, import and signing as separate operations."}),`
`,e.jsx(n.h3,{id:"pkcs11",children:"PKCS#11"}),`
`,e.jsxs(n.p,{children:["Allows integrating local HSMs, isolated environments and ",e.jsx(n.em,{children:"Key as a Service"})," offerings. Generation, persistence and extraction resistance depend on the specific device or provider. It is the most flexible option when policy requires hardware custody."]}),`
`,e.jsx(n.h3,{id:"azure-key-vault",children:"Azure Key Vault"}),`
`,e.jsxs(n.p,{children:["The backend also provides adapters for ",e.jsx(n.strong,{children:"Key Vault Keys"})," and ",e.jsx(n.strong,{children:"Key Vault Secrets"}),". The former delegates signing to the key service; the latter stores private material as secrets and signs using that material. These are different custody models. Confirm which adapter is enabled in your installation and test the required operations."]}),`
`,e.jsx(n.p,{children:"Lamassu shows the enabled engines in the console."}),`
`,e.jsx(n.p,{children:"Each engine defines which algorithms it supports, such as RSA or ECC/ECDSA, and which key sizes it can generate."}),`
`,e.jsx(n.p,{children:"Confirm with the deployment operator which engine is configured as the default. That engine will be used when a process needs to create or persist a key and the user has not selected a specific one, for example when creating or importing a CA."}),`
`,e.jsx(n.h2,{id:"key-inventory",children:"Key inventory"}),`
`,e.jsx(n.p,{children:"The main KMS screen shows the complete inventory of keys registered in the system. It is the reference view for reviewing which keys exist, where they are kept and which entities they relate to."}),`
`,e.jsx(n.p,{children:"The table includes the following fields:"}),`
`,e.jsxs(n.ul,{children:[`
`,e.jsxs(n.li,{children:[e.jsx(n.strong,{children:"Name"}),": descriptive name of the key."]}),`
`,e.jsxs(n.li,{children:[e.jsx(n.strong,{children:"Type"}),": algorithm and key size, for example RSA 2048 or EC P-256."]}),`
`,e.jsxs(n.li,{children:[e.jsx(n.strong,{children:"Strength"}),": visual indicator of cryptographic strength."]}),`
`,e.jsxs(n.li,{children:[e.jsx(n.strong,{children:"Public/Private"}),": whether Lamassu manages the full pair or only the public key."]}),`
`,e.jsxs(n.li,{children:[e.jsx(n.strong,{children:"Crypto Engine"}),": cryptographic engine keeping the key."]}),`
`,e.jsxs(n.li,{children:[e.jsx(n.strong,{children:"Aliases"}),": alternative names associated with the key."]}),`
`,e.jsxs(n.li,{children:[e.jsx(n.strong,{children:"Tags"}),": labels for classification and search."]}),`
`,e.jsxs(n.li,{children:[e.jsx(n.strong,{children:"Related Entities"}),": certificates or other entities linked to that key."]}),`
`]}),`
`,e.jsx(n.p,{children:"From this view you also reach the most common actions:"}),`
`,e.jsxs(n.ul,{children:[`
`,e.jsxs(n.li,{children:[e.jsx(n.strong,{children:"View Details"})," to inspect metadata, identifiers and relationships."]}),`
`,e.jsxs(n.li,{children:[e.jsx(n.strong,{children:"Generate CSR"})," to create a PKCS#10 request with the selected key."]}),`
`,e.jsxs(n.li,{children:[e.jsx(n.strong,{children:"Sign / Verify"})," to test cryptographic operations on the key."]}),`
`,e.jsxs(n.li,{children:[e.jsx(n.strong,{children:"Delete Key"})," to remove the key from the system."]}),`
`]}),`
`,e.jsx(n.div,{className:"lm-diff-ins lm-diff-block",children:e.jsx(n.h2,{id:"key-identifiers-and-aliases",children:"Key identifiers and aliases"})}),`
`,e.jsx(n.div,{className:"lm-diff-ins lm-diff-block",children:e.jsx(n.p,{children:"Every key carries several identifiers:"})}),`
`,e.jsx(n.div,{className:"lm-diff-ins lm-diff-block",children:e.jsxs(n.ul,{children:[`
`,e.jsxs(n.li,{children:[e.jsx(n.strong,{children:e.jsx(n.code,{children:"id"})}),": a UUID the database assigns when the key is registered. It never changes."]}),`
`,e.jsxs(n.li,{children:[e.jsx(n.strong,{children:e.jsx(n.code,{children:"digest"})}),": a 64-hex SHA-256 fingerprint of the key's public key."]}),`
`,e.jsxs(n.li,{children:[e.jsx(n.strong,{children:e.jsx(n.code,{children:"key_id"})}),": the name the key carries inside its crypto engine — the console shows it as the ",e.jsx(n.strong,{children:"Key Name"}),". Pre-KMS CA keys keep their SKI as their ",e.jsx(n.code,{children:"key_id"})," until they are normalized."]}),`
`,e.jsxs(n.li,{children:[e.jsx(n.strong,{children:"Aliases"}),": operator-defined alternative names for the key."]}),`
`]})}),`
`,e.jsx(n.div,{className:"lm-diff-ins lm-diff-block",children:e.jsxs(n.p,{children:["Any API path parameter that takes a key accepts the ",e.jsx(n.code,{children:"id"}),", the ",e.jsx(n.code,{children:"digest"}),", the ",e.jsx(n.code,{children:"key_id"}),", an alias or a PKCS#11 URI. The KMS resolves what you pass in this order: a ",e.jsx(n.code,{children:"pkcs11:"})," URI — the engine comes from the URI's token ID — then ",e.jsx(n.code,{children:"id"}),", then ",e.jsx(n.code,{children:"digest"}),", then ",e.jsx(n.code,{children:"key_id"}),", then alias. A value shaped like a UUID or like 64 hex digits matches case-insensitively and is always read as an ",e.jsx(n.code,{children:"id"})," or a ",e.jsx(n.code,{children:"digest"}),", never as an alias: an ",e.jsx(n.code,{children:"id"})," or ",e.jsx(n.code,{children:"digest"})," that matches nothing returns ",e.jsx(n.code,{children:"404"})," and is not retried as an alias."]})}),`
`,e.jsx(n.div,{className:"lm-diff-ins lm-diff-block",children:e.jsxs(n.p,{children:["A ",e.jsx(n.code,{children:"digest"})," or a ",e.jsx(n.code,{children:"key_id"})," can be held by several engines at once. When that happens it does not name a single key: the KMS returns ",e.jsx(n.code,{children:"400"})," with the message ",e.jsx(n.code,{children:"keyID is held by several engines: identify the key by its pkcs11 URI or one of its aliases"}),". The ",e.jsx(n.code,{children:"id"}),", in contrast, always names exactly one key. Deployments with a single engine are unaffected."]})}),`
`,e.jsx(n.div,{className:"lm-diff-ins lm-diff-block",children:e.jsxs(n.p,{children:["Aliases have their own rules: an alias must not be a UUID (in any case), 64 hex digits (in any case) or start with ",e.jsx(n.code,{children:"pkcs11:"}),", because identifiers of those shapes are never read as an alias. An alias equal to another key's ",e.jsx(n.code,{children:"key_id"})," is also rejected, since the ",e.jsx(n.code,{children:"key_id"})," would win at resolution time. A 40-hex SHA-1 SKI is still a valid alias."]})}),`
`,e.jsx(n.div,{className:"lm-diff-ins lm-diff-block",children:e.jsxs(n.p,{children:["An engine stores each public key once: storing the same public key twice in one engine is refused with ",e.jsx(n.code,{children:"409"}),". The same public key in two different engines is allowed — each engine holds its own copy."]})}),`
`,e.jsx(n.h2,{id:"create-or-import-keys",children:"Create or import keys"}),`
`,e.jsxs(n.p,{children:["You need key administration permissions and a reachable engine. The issuance profile must allow the chosen algorithm if the key will be used in a CA or CSR. Open ",e.jsx(n.strong,{children:"Create New Key"})," and choose generation or import."]}),`
`,e.jsx(n.h3,{id:"generate-a-new-key-pair",children:"Generate a new key pair"}),`
`,e.jsx(n.p,{children:"If the key will be born inside Lamassu, the recommended flow is to generate a new pair managed directly by one of the configured engines."}),`
`,e.jsxs(n.p,{children:["On the wizard's first screen, choose ",e.jsx(n.strong,{children:"Generate New Key Pair"})," and then define the main parameters:"]}),`
`,e.jsxs(n.ul,{children:[`
`,e.jsxs(n.li,{children:[e.jsx(n.strong,{children:"Key Name"}),": unique and descriptive name."]}),`
`,e.jsxs(n.li,{children:[e.jsx(n.strong,{children:"Crypto Engine"}),": engine that will keep the key."]}),`
`,e.jsxs(n.li,{children:[e.jsx(n.strong,{children:"Key Type"})," and ",e.jsx(n.strong,{children:"Key Size"}),": algorithm and size or curve."]}),`
`,e.jsxs(n.li,{children:[e.jsx(n.strong,{children:"Tags"}),": metadata to classify the key."]}),`
`,e.jsxs(n.li,{children:[e.jsx(n.strong,{children:"Metadata"}),": additional information for advanced uses."]}),`
`]}),`
`,e.jsx(n.h3,{id:"import-an-existing-pair",children:"Import an existing pair"}),`
`,e.jsx(n.p,{children:"Importing lets you register in Lamassu a key generated outside the platform. It is the usual flow in BYOK scenarios, migrations or integration with cryptographic material already in production."}),`
`,e.jsxs(n.ul,{children:[`
`,e.jsx(n.li,{children:"When you have an exportable private key and the destination engine supports import."}),`
`,e.jsx(n.li,{children:"When an existing PKI needs to be migrated without reissuing certificates."}),`
`,e.jsx(n.li,{children:"When Lamassu must operate with a root of trust created by a third party."}),`
`]}),`
`,e.jsxs(n.p,{children:["In the wizard, choose ",e.jsx(n.strong,{children:"Import Existing Key Pair"})," and complete the requested fields:"]}),`
`,e.jsxs(n.ul,{children:[`
`,e.jsxs(n.li,{children:[e.jsx(n.strong,{children:"Key Name"}),": descriptive name within Lamassu IoT."]}),`
`,e.jsxs(n.li,{children:[e.jsx(n.strong,{children:"Crypto Engine"}),": engine that will keep the imported key."]}),`
`,e.jsxs(n.li,{children:[e.jsx(n.strong,{children:"Tags"}),": labels for organization and search."]}),`
`,e.jsxs(n.li,{children:[e.jsx(n.strong,{children:"Metadata"}),": additional optional information."]}),`
`,e.jsxs(n.li,{children:[e.jsx(n.strong,{children:"Private Key (PEM)"}),": private key in PEM format."]}),`
`]}),`
`,e.jsx(n.div,{className:"lm-diff-ins lm-diff-block",children:e.jsxs(n.p,{children:["If a record in the destination engine already has the public key under a ",e.jsx(n.code,{children:"key_id"})," different from its digest, import fails with ",e.jsx(n.code,{children:"409"})," and names the existing record (",e.jsx(n.code,{children:"engine <engine> stores this public key as key <key_id>"}),"). If the record is named by the digest and the engine already holds its private key, import also fails with ",e.jsx(n.code,{children:"409"}),". If that record has only the public key, or the engine no longer holds the private key, import attaches the private key to the existing record, keeping its aliases, tags, metadata and any existing name. Importing the same public key into a different engine is allowed."]})}),`
`,e.jsx(n.p,{children:"After a successful import, open the record, check the engine and public key, and perform a test signature. A non-exportable HSM key cannot be uploaded through this PEM form: configure engine access and check how the existing key is registered. Review dependencies and any provider resources already created if an operation fails partway through."}),`
`,e.jsx(n.h2,{id:"operations-on-a-key",children:"Operations on a key"}),`
`,e.jsx(n.p,{children:"Each registered key has a detail view and several operational actions."}),`
`,e.jsx(n.h3,{id:"view-details",children:"View details"}),`
`,e.jsxs(n.p,{children:["The ",e.jsx(n.strong,{children:"View Details"})," screen concentrates the technical and administrative information of the key."]}),`
`,e.jsxs(n.p,{children:["The ",e.jsx(n.strong,{children:"Overview"})," tab shows, among others, these fields:"]}),`
`,e.jsxs(n.ul,{children:[`
`,e.jsxs(n.li,{children:[e.jsx(n.strong,{children:"Key Name"}),": descriptive name."]}),`
`,e.jsxs(n.li,{className:"lm-diff-del lm-diff-block",children:[e.jsx(n.strong,{children:"Key Identifier"}),": unique system identifier. Lamassu uses PKCS11-based ID formats."]}),`
`,e.jsxs(n.li,{className:"lm-diff-ins lm-diff-block",children:[e.jsx(n.strong,{children:"Key Identifier"}),": the key's ",e.jsx(n.code,{children:"id"})," (a UUID the database assigned), its ",e.jsx(n.code,{children:"digest"})," (a 64-hex fingerprint of the public key) and its ",e.jsx(n.code,{children:"key_id"})," (the name the key carries inside its engine). See ",e.jsx(n.a,{href:"#key-identifiers-and-aliases",children:"Key identifiers and aliases"}),"."]}),`
`,e.jsxs(n.li,{children:[e.jsx(n.strong,{children:"Tags"}),": associated labels."]}),`
`,e.jsxs(n.li,{children:[e.jsx(n.strong,{children:"Aliases"}),": alternative names."]}),`
`,e.jsxs(n.li,{children:[e.jsx(n.strong,{children:"Crypto Engine"}),": engine where the key resides."]}),`
`,e.jsxs(n.li,{children:[e.jsx(n.strong,{children:"Algorithm, Key Size & Strength"}),": algorithm, parameters and strength level."]}),`
`]}),`
`,e.jsxs(n.p,{children:["The ",e.jsx(n.strong,{children:"Related Entities"})," section shows which Lamassu objects depend on that key."]}),`
`,e.jsxs(n.p,{children:["The ",e.jsx(n.strong,{children:"Public Key"})," tab shows public material in PEM. The record’s identifier and URI locate the key; a PKCS#11-formatted URI does not establish that the engine is an HSM or that a local module can access it."]}),`
`,e.jsx(n.h3,{id:"sign-and-verify",children:"Sign and verify"}),`
`,e.jsxs(n.p,{children:["The ",e.jsx(n.strong,{children:"Sign / Verify"})," action validates that the key and the cryptographic engine work correctly."]}),`
`,e.jsx(n.p,{children:"Sign a test message, save the signature and verify it using the same public key, algorithm and encoding. Then change the message: verification should fail. This tests one operation; it does not establish every engine capability or a CA’s chain."}),`
`,e.jsxs(n.p,{children:["When you open it, two areas appear: ",e.jsx(n.strong,{children:"Sign"})," and ",e.jsx(n.strong,{children:"Verify"}),"."]}),`
`,e.jsx(n.h4,{id:"sign",children:"Sign"}),`
`,e.jsxs(n.p,{children:["This tab uses the private key to generate a digital signature over a message or an already computed ",e.jsx(n.em,{children:"digest"}),"."]}),`
`,e.jsx(n.p,{children:"Main fields:"}),`
`,e.jsxs(n.ul,{children:[`
`,e.jsxs(n.li,{children:[e.jsx(n.strong,{children:"Algorithm"}),": signing algorithm available for the key type."]}),`
`,e.jsxs(n.li,{children:[e.jsx(n.strong,{children:"Message Type"}),": ",e.jsx(n.code,{children:"Raw"})," for clear data or ",e.jsx(n.code,{children:"Digest"})," for a precomputed hash."]}),`
`,e.jsxs(n.li,{children:[e.jsx(n.strong,{children:"Payload Encoding"}),": input encoding, such as UTF-8, Hex or Base64."]}),`
`,e.jsxs(n.li,{children:[e.jsx(n.strong,{children:"Message"}),": content to sign."]}),`
`,e.jsxs(n.li,{children:[e.jsx(n.strong,{children:"Signature"}),": result of the operation, shown in hexadecimal."]}),`
`]}),`
`,e.jsx(n.h4,{id:"verify",children:"Verify"}),`
`,e.jsx(n.p,{children:"This tab checks whether a signature corresponds to the associated public key."}),`
`,e.jsx(n.p,{children:"Main fields:"}),`
`,e.jsxs(n.ul,{children:[`
`,e.jsxs(n.li,{children:[e.jsx(n.strong,{children:"Algorithm"}),": must match the algorithm used for the signature."]}),`
`,e.jsxs(n.li,{children:[e.jsx(n.strong,{children:"Message Type"}),": ",e.jsx(n.code,{children:"Raw"})," or ",e.jsx(n.code,{children:"Digest"}),"."]}),`
`,e.jsxs(n.li,{children:[e.jsx(n.strong,{children:"Payload Encoding"}),": encoding of the message."]}),`
`,e.jsxs(n.li,{children:[e.jsx(n.strong,{children:"Message"}),": original message or hash."]}),`
`,e.jsxs(n.li,{children:[e.jsx(n.strong,{children:"Signature"}),": signature to check."]}),`
`,e.jsxs(n.li,{children:[e.jsx(n.strong,{children:"Result"}),": indicator of the validation result."]}),`
`]}),`
`,e.jsx(n.h3,{id:"generate-a-csr",children:"Generate a CSR"}),`
`,e.jsxs(n.p,{children:["The ",e.jsx(n.strong,{children:"Generate CSR"})," action creates a PKCS#10 request signed with the private key kept in Lamassu, without exposing it outside the cryptographic engine."]}),`
`,e.jsx(n.p,{children:"This flow is useful for:"}),`
`,e.jsxs(n.ul,{children:[`
`,e.jsx(n.li,{children:"Requesting certificates from an external CA."}),`
`,e.jsx(n.li,{children:"Renewing an identity while keeping the same key."}),`
`]}),`
`,e.jsx(n.p,{children:"When you open the form, it asks for the subject data and the main certificate attributes:"}),`
`,e.jsxs(n.ul,{children:[`
`,e.jsxs(n.li,{children:[e.jsx(n.strong,{children:"Common Name (CN)"}),": main name of the identity."]}),`
`,e.jsxs(n.li,{children:[e.jsx(n.strong,{children:"Organization (O)"}),": organization or company."]}),`
`,e.jsxs(n.li,{children:[e.jsx(n.strong,{children:"Organizational Unit (OU)"}),": department or unit."]}),`
`,e.jsxs(n.li,{children:[e.jsx(n.strong,{children:"Country (C)"}),": two-letter country code."]}),`
`,e.jsxs(n.li,{children:[e.jsx(n.strong,{children:"State / Province (ST)"}),": state or province."]}),`
`,e.jsxs(n.li,{children:[e.jsx(n.strong,{children:"Locality (L)"}),": city or locality."]}),`
`,e.jsxs(n.li,{children:[e.jsx(n.strong,{children:"Email Address"}),": contact email."]}),`
`,e.jsxs(n.li,{children:[e.jsx(n.strong,{children:"Subject Alternative Names (SANs)"}),": alternative names or identifiers, such as DNS or IP."]}),`
`]}),`
`,e.jsxs(n.p,{children:["Download the CSR and run ",e.jsx(n.code,{children:"openssl req -in request.csr -noout -verify -text"}),". Check signature, subject and SAN before sending it. A CSR does not determine the final certificate by itself: ",e.jsx(n.a,{href:"/docs/platform/pki/certificate-profiles",children:"issuance policy"})," can replace its fields."]}),`
`,e.jsx(n.h3,{id:"sign-locally-with-pkcs11",children:"Sign locally with PKCS#11"}),`
`,e.jsxs(n.p,{children:["Lamassu also offers specific help for local integrations through ",e.jsx(n.strong,{children:"Sign locally with OpenSSL & PKCS11 tools"}),"."]}),`
`,e.jsxs(n.p,{children:["It requires the module, token and permissions of the corresponding provider. Check that the Lamassu identifier matches the object accessible from that module. Module configuration belongs to the client environment or ",e.jsx(n.a,{href:"/docs/deployment/self-hosted/helm",children:"Deployment"}),"."]}),`
`,e.jsx(n.h2,{id:"before-deleting-a-key",children:"Before deleting a key"}),`
`,e.jsxs(n.p,{children:["Review ",e.jsx(n.strong,{children:"Related Entities"})," and locate CAs, certificates and validation processes that still need signatures. Revoking a CA does not remove the need to publish status during its retention period. Deleting a key does not automatically revoke its certificates either. Plan replacement and retention before using ",e.jsx(n.strong,{children:"Delete Key"}),"; provider deletion behavior depends on the engine."]}),`
`,e.jsxs(n.p,{children:["The KMS refuses to delete a key that certificates still reference, with ",e.jsx(n.code,{children:"409"})," ",e.jsx(n.code,{children:"key is in use"}),". Revoking a certificate or letting it expire does not release its key reference. Deleting a CA releases the references from its own current certificate and linked reissued certificates, which stay in place to back the CRL and OCSP, and then attempts to delete the key. If other certificates still reference the key, such as another CA sharing it, the KMS keeps it. The certificates the CA issued keep their own key references, even when revoked. The API lets you delete such a certificate only once its issuer CA no longer exists, and deleting it removes it from the CRL and OCSP responses, so keep revoked certificates for their retention period and delete only expired or superseded ones. The KMS also refuses to delete a key that signs the CRL of a CA whose CRL settings are still ",e.jsx(n.code,{children:"ACTIVE"}),", with the same ",e.jsx(n.code,{children:"409"})," ",e.jsx(n.code,{children:"key is in use"}),"; that reference is released when the settings are finalized, after the CA is revoked permanently or expires (see ",e.jsx(n.a,{href:"/docs/platform/pki/crl",children:"CRL"}),"). Legacy references retained by the upgrade migration are described in the ",e.jsx(n.a,{href:"/docs/upgrades/3-8-0-to-4-0-0#references-between-certificates-keys-and-crl-settings",children:"upgrade guide"}),"."]})]})}function h(t={}){const{wrapper:n}=t.components||{};return n?e.jsx(n,{...t,children:e.jsx(i,{...t})}):i(t)}const l=Object.freeze(Object.defineProperty({__proto__:null,_markdown:s,default:h,frontmatter:a,lmDiff:r,structuredData:o,toc:d},Symbol.toStringTag,{value:"Module"}));export{l as _};
