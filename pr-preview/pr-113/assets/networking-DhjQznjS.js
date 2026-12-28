import{j as e}from"./index-DqgIL_Rv.js";let i=`

Expose the Lamassu Gateway [#expose-the-lamassu-gateway]

The Lamassu chart creates one shared Gateway with HTTP and HTTPS listeners. Envoy Gateway normally creates a dedicated proxy deployment and a \`LoadBalancer\` Service for it.

\`\`\`text
Client
  |
  v
reachable address:443
  |
  v
LoadBalancer Service -> Envoy proxy -> Lamassu Gateway routes -> services
\`\`\`

External reachability is the result of the whole path. A \`Gateway\` resource alone does not configure your router, firewall, DNS, cloud load balancer or upstream NAT.

Do you need gateway.addresses? [#do-you-need-gatewayaddresses]

Usually, no. If you omit it, the Gateway controller and the cluster load-balancer implementation can assign an address and report it in \`Gateway.status.addresses\` and the generated Service status.

Set it only when:

* your cloud or bare-metal load balancer supports requesting a specific address
* that address is allocated to this Gateway
* the surrounding network already routes traffic for it to the cluster

\`\`\`yaml
gateway:
  addresses:
    - 192.168.1.50
\`\`\`

This requests \`192.168.1.50\`; it does not claim the IP on your LAN or make it reachable.

Keep these two settings separate:

* \`gateway.addresses\` requests an address for the Gateway.
* \`tls.certManagerOptions.certSpec.addresses\` adds IP subject alternative names to the TLS certificate.

If users connect by DNS name, put that name in \`tls.certManagerOptions.certSpec.hostnames\`. Do not copy an upstream proxy's public IP into \`gateway.addresses\`.

Recommended single-node design [#recommended-single-node-design]

For a small VM running K3s or MicroK8s, use one external Lamassu Gateway and route every Lamassu endpoint through it:

\`\`\`text
Internet or LAN
      |
      | DNS: pki.example.com
      v
VM or load-balancer address :443
      |
      v
one Envoy LoadBalancer Service
      |
      v
one Lamassu Gateway
      |
      +-- /              -> UI
      +-- /api/...       -> Lamassu APIs
      +-- /auth/...      -> Keycloak, when configured
\`\`\`

This design uses one IP, one TLS entry point and one pair of ports. The chart already creates the required routes.

K3s [#k3s]

K3s ServiceLB implements each \`LoadBalancer\` Service with pods that reserve the Service ports on the node. On a single node, only one Service can therefore own port 80 and one can own port 443. The default K3s Traefik Service may already hold both ports.

For the recommended design:

1. Use only one externally exposed Lamassu Gateway.
2. Ensure ports 80 and 443 are free. Disable or reconfigure Traefik if it is not part of your traffic path.
3. Allow those ports through the VM firewall and any upstream security group.
4. Point DNS at the VM's reachable address.

See the [K3s ServiceLB documentation](https://docs.k3s.io/networking/networking-services) for its host-port behavior and how to replace it with another load-balancer implementation.

Bare metal with MetalLB or kube-vip [#bare-metal-with-metallb-or-kube-vip]

Allocate a VIP from an address pool reachable on your LAN. You may request that VIP with \`gateway.addresses\` if the selected implementation supports it. Confirm the assigned address in status rather than assuming the request succeeded.

External reverse proxy, NAT or VPN [#external-reverse-proxy-nat-or-vpn]

An external public address can forward TCP 80 and 443 to the VM or to a Kubernetes-side VIP:

\`\`\`text
public IP:443 -> reverse proxy or DNAT -> VPN/LAN -> cluster endpoint:443
\`\`\`

The public IP belongs to the external device. Leave \`gateway.addresses\` unset or set it to the actual Kubernetes-side address, never to an address that the cluster cannot bind.

What if you need three Gateways? [#what-if-you-need-three-gateways]

First decide whether you need three independent data planes or only three hostnames.

| Requirement                                                | Recommended design                          | Consequence                                                                                           |
| ---------------------------------------------------------- | ------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Several Lamassu URLs or services                           | One Gateway with multiple routes            | One IP and one proxy fleet; this is the chart default                                                 |
| Independent Gateways and separate external IPs             | One VIP per Gateway                         | All Gateways can use 80/443; requires a load balancer with an address pool                            |
| Independent Gateways on one node and one IP                | Use different external ports                | Clients must include non-standard ports                                                               |
| Separate TLS/mTLS termination behind one IP                | Front-door SNI routing to internal Gateways | Advanced design; the front door uses TLS passthrough and each internal Gateway terminates its own TLS |
| Separate Gateway resources but shared proxy infrastructure | Envoy merged-Gateway mode                   | Logical separation only; listeners must have unique port, protocol and hostname tuples                |

<Callout type="warn" title="Three Gateways on one K3s node">
  Three independent \`LoadBalancer\` Services cannot all reserve the same node ports 80 and 443 through K3s ServiceLB. Use one shared Gateway, allocate distinct VIPs with another load-balancer implementation, or use different ports.
</Callout>

Envoy Gateway normally provisions a proxy fleet per \`Gateway\`. Its [merged-Gateway mode](https://gateway.envoyproxy.io/docs/tasks/operations/deployment-mode/) can share one fleet and address, but it is not a drop-in switch for multiple Lamassu releases: the generated Lamassu listeners use the same ports and protocols without distinct hostnames, so they conflict unless you deliberately customize the listener design.

Use a front-door SNI design only when the internal Gateways must retain independent TLS or mTLS policy:

\`\`\`text
                         +-> internal Gateway A (terminates api.example.com)
one public IP:443
front-door TLS passthrough+-> internal Gateway B (terminates pki.example.com)
                         +-> internal Gateway C (terminates auth.example.com)
\`\`\`

This requires distinct SNI hostnames and cluster networking outside the Lamassu chart.

Client certificates and identity headers [#client-certificates-and-identity-headers]

The chart renders a \`ClientTrafficPolicy\` named \`enable-mtls\` on its shared Gateway automatically; no Helm value enables or disables it. TLS termination accepts requests with or without a client certificate: devices may present one, but they are not required to. Before forwarding a request, the Gateway removes identity and certificate headers that a client could otherwise supply itself: \`X-Principal-Id\`, \`X-Lms-Source\`, \`X-Forwarded-Client-Cert\`, \`X-Forwarded-Cert\`, \`X-Forwarded-Tls-Client-Cert\` (the Traefik spelling), \`Ssl-Client-Cert\` and \`X-Amzn-Mtls-Clientcert\`. The Traefik spelling is included because backends that accept \`X-Forwarded-Tls-Client-Cert\` directly would otherwise receive certificate identity data supplied by the client itself, without a client certificate having been presented. After stripping, Envoy adds its own \`X-Forwarded-Client-Cert\` carrying the presented certificate and its chain, so services that read certificate identity receive only gateway-generated values. No Helm value changes the list of stripped headers. The [Access control](/docs/platform/administration/access-control) page describes how \`authz\` uses this protection to keep \`X-Principal-ID\` out of reach of clients.

Decision guide [#decision-guide]

1. If one Gateway can own TLS and routing, use the chart default.
2. If Gateways need independent policy and you can allocate IPs, use one VIP per Gateway.
3. If only the Kubernetes resources need separation, evaluate merged-Gateway mode and make every listener tuple unique.
4. If data planes and TLS termination must stay independent behind one IP, add a front-door SNI passthrough layer.
5. If none of those are possible, use different external ports or change the external network design.

Egress proxy [#egress-proxy]

Internal Lamassu clients — the Vault engine connection, service-to-service calls and webhook deliveries — honor the \`HTTP_PROXY\`, \`HTTPS_PROXY\` and \`NO_PROXY\` environment variables. The exception is the authorization-engine connector: it uses its own transport and does not consult these proxy variables. If your deployment routes egress through a proxy, list in-cluster service names in \`NO_PROXY\` (for example \`.svc,.cluster.local\`) so internal traffic stays inside the cluster. Loopback traffic is never sent through a proxy.

The default transport of these clients bounds the dial timeout (30 seconds), the TLS handshake (10 seconds) and idle connection reuse (90 seconds) so an unreachable dependency fails fast instead of hanging; these values are Go transport defaults, not Lamassu settings. HTTP/2 is negotiated when the peer supports it. The authorization-engine connector keeps its own transport without these dial and handshake timeouts; only its overall 30-second request timeout bounds each call.

<div className="lm-diff-ins lm-diff-block">
  In-cluster access is restricted by default [#in-cluster-access-is-restricted-by-default]
</div>

<div className="lm-diff-ins lm-diff-block">
  The Helm chart renders ingress-only NetworkPolicies for its services by default, so in-cluster callers can no longer reach Lamassu services directly. Ingress is restricted to an allow-list of required callers, including the Envoy gateway data plane — pods labeled \`gateway.envoyproxy.io/owning-gateway-name: <release>-lamassu-gateway\` in the namespace set by \`networkPolicy.envoyNamespace\` (default \`envoy-gateway-system\`) — and the Helm test hook (for the services it checks).
</div>

<div className="lm-diff-ins lm-diff-block">
  If a pod fails to reach a Lamassu service, the likely cause is this isolation rather than a service fault. Route the call through the Gateway, add an additive NetworkPolicy that allows the caller, or set \`networkPolicy.enabled: false\` in the chart values. The policies require a CNI that enforces Kubernetes NetworkPolicy, including node-to-pod health probes. See [Network policy isolation](/docs/deployment/self-hosted/helm#network-policy-isolation) for the full allow-list.
</div>

Verify the traffic path [#verify-the-traffic-path]

\`\`\`bash
kubectl get gateway -A
kubectl describe gateway -n <namespace> <gateway-name>
kubectl get service -A
kubectl get httproute -n <namespace>
\`\`\`

Check, in order:

1. \`Gateway\` has \`Accepted=True\` and \`Programmed=True\`.
2. Its status contains the expected address.
3. The generated \`LoadBalancer\` Service has a usable external address.
4. Port 443 reaches that address from the client network.
5. DNS resolves to the externally reachable endpoint.
6. The certificate contains the DNS name or IP used by the client.

The Gateway API treats addresses as desired state that a controller may assign or reject; see the [Gateway API overview](https://gateway-api.sigs.k8s.io/docs/concepts/api-overview/) for the resource model.
`,r={title:"Expose the Gateway",description:"Choose how clients reach Lamassu, when to set gateway.addresses and how to design multiple Gateways."},o={isNew:!1,changes:3,title:void 0,description:void 0},d={contents:[{heading:"expose-the-lamassu-gateway",content:"The Lamassu chart creates one shared Gateway with HTTP and HTTPS listeners. Envoy Gateway normally creates a dedicated proxy deployment and a `LoadBalancer` Service for it."},{heading:"expose-the-lamassu-gateway",content:"External reachability is the result of the whole path. A `Gateway` resource alone does not configure your router, firewall, DNS, cloud load balancer or upstream NAT."},{heading:"do-you-need-gatewayaddresses",content:"Usually, no. If you omit it, the Gateway controller and the cluster load-balancer implementation can assign an address and report it in `Gateway.status.addresses` and the generated Service status."},{heading:"do-you-need-gatewayaddresses",content:"Set it only when:"},{heading:"do-you-need-gatewayaddresses",content:"your cloud or bare-metal load balancer supports requesting a specific address"},{heading:"do-you-need-gatewayaddresses",content:"that address is allocated to this Gateway"},{heading:"do-you-need-gatewayaddresses",content:"the surrounding network already routes traffic for it to the cluster"},{heading:"do-you-need-gatewayaddresses",content:"This requests `192.168.1.50`; it does not claim the IP on your LAN or make it reachable."},{heading:"do-you-need-gatewayaddresses",content:"Keep these two settings separate:"},{heading:"do-you-need-gatewayaddresses",content:"`gateway.addresses` requests an address for the Gateway."},{heading:"do-you-need-gatewayaddresses",content:"`tls.certManagerOptions.certSpec.addresses` adds IP subject alternative names to the TLS certificate."},{heading:"do-you-need-gatewayaddresses",content:"If users connect by DNS name, put that name in `tls.certManagerOptions.certSpec.hostnames`. Do not copy an upstream proxy's public IP into `gateway.addresses`."},{heading:"recommended-single-node-design",content:"For a small VM running K3s or MicroK8s, use one external Lamassu Gateway and route every Lamassu endpoint through it:"},{heading:"recommended-single-node-design",content:"This design uses one IP, one TLS entry point and one pair of ports. The chart already creates the required routes."},{heading:"k3s",content:"K3s ServiceLB implements each `LoadBalancer` Service with pods that reserve the Service ports on the node. On a single node, only one Service can therefore own port 80 and one can own port 443. The default K3s Traefik Service may already hold both ports."},{heading:"k3s",content:"For the recommended design:"},{heading:"k3s",content:"Use only one externally exposed Lamassu Gateway."},{heading:"k3s",content:"Ensure ports 80 and 443 are free. Disable or reconfigure Traefik if it is not part of your traffic path."},{heading:"k3s",content:"Allow those ports through the VM firewall and any upstream security group."},{heading:"k3s",content:"Point DNS at the VM's reachable address."},{heading:"k3s",content:"See the K3s ServiceLB documentation for its host-port behavior and how to replace it with another load-balancer implementation."},{heading:"bare-metal-with-metallb-or-kube-vip",content:"Allocate a VIP from an address pool reachable on your LAN. You may request that VIP with `gateway.addresses` if the selected implementation supports it. Confirm the assigned address in status rather than assuming the request succeeded."},{heading:"external-reverse-proxy-nat-or-vpn",content:"An external public address can forward TCP 80 and 443 to the VM or to a Kubernetes-side VIP:"},{heading:"external-reverse-proxy-nat-or-vpn",content:"The public IP belongs to the external device. Leave `gateway.addresses` unset or set it to the actual Kubernetes-side address, never to an address that the cluster cannot bind."},{heading:"what-if-you-need-three-gateways",content:"First decide whether you need three independent data planes or only three hostnames."},{heading:"what-if-you-need-three-gateways",content:"Requirement"},{heading:"what-if-you-need-three-gateways",content:"Recommended design"},{heading:"what-if-you-need-three-gateways",content:"Consequence"},{heading:"what-if-you-need-three-gateways",content:"Several Lamassu URLs or services"},{heading:"what-if-you-need-three-gateways",content:"One Gateway with multiple routes"},{heading:"what-if-you-need-three-gateways",content:"One IP and one proxy fleet; this is the chart default"},{heading:"what-if-you-need-three-gateways",content:"Independent Gateways and separate external IPs"},{heading:"what-if-you-need-three-gateways",content:"One VIP per Gateway"},{heading:"what-if-you-need-three-gateways",content:"All Gateways can use 80/443; requires a load balancer with an address pool"},{heading:"what-if-you-need-three-gateways",content:"Independent Gateways on one node and one IP"},{heading:"what-if-you-need-three-gateways",content:"Use different external ports"},{heading:"what-if-you-need-three-gateways",content:"Clients must include non-standard ports"},{heading:"what-if-you-need-three-gateways",content:"Separate TLS/mTLS termination behind one IP"},{heading:"what-if-you-need-three-gateways",content:"Front-door SNI routing to internal Gateways"},{heading:"what-if-you-need-three-gateways",content:"Advanced design; the front door uses TLS passthrough and each internal Gateway terminates its own TLS"},{heading:"what-if-you-need-three-gateways",content:"Separate Gateway resources but shared proxy infrastructure"},{heading:"what-if-you-need-three-gateways",content:"Envoy merged-Gateway mode"},{heading:"what-if-you-need-three-gateways",content:"Logical separation only; listeners must have unique port, protocol and hostname tuples"},{heading:"what-if-you-need-three-gateways",content:"Three independent `LoadBalancer` Services cannot all reserve the same node ports 80 and 443 through K3s ServiceLB. Use one shared Gateway, allocate distinct VIPs with another load-balancer implementation, or use different ports."},{heading:"what-if-you-need-three-gateways",content:"Envoy Gateway normally provisions a proxy fleet per `Gateway`. Its merged-Gateway mode can share one fleet and address, but it is not a drop-in switch for multiple Lamassu releases: the generated Lamassu listeners use the same ports and protocols without distinct hostnames, so they conflict unless you deliberately customize the listener design."},{heading:"what-if-you-need-three-gateways",content:"Use a front-door SNI design only when the internal Gateways must retain independent TLS or mTLS policy:"},{heading:"what-if-you-need-three-gateways",content:"This requires distinct SNI hostnames and cluster networking outside the Lamassu chart."},{heading:"client-certificates-and-identity-headers",content:"The chart renders a `ClientTrafficPolicy` named `enable-mtls` on its shared Gateway automatically; no Helm value enables or disables it. TLS termination accepts requests with or without a client certificate: devices may present one, but they are not required to. Before forwarding a request, the Gateway removes identity and certificate headers that a client could otherwise supply itself: `X-Principal-Id`, `X-Lms-Source`, `X-Forwarded-Client-Cert`, `X-Forwarded-Cert`, `X-Forwarded-Tls-Client-Cert` (the Traefik spelling), `Ssl-Client-Cert` and `X-Amzn-Mtls-Clientcert`. The Traefik spelling is included because backends that accept `X-Forwarded-Tls-Client-Cert` directly would otherwise receive certificate identity data supplied by the client itself, without a client certificate having been presented. After stripping, Envoy adds its own `X-Forwarded-Client-Cert` carrying the presented certificate and its chain, so services that read certificate identity receive only gateway-generated values. No Helm value changes the list of stripped headers. The Access control page describes how `authz` uses this protection to keep `X-Principal-ID` out of reach of clients."},{heading:"decision-guide",content:"If one Gateway can own TLS and routing, use the chart default."},{heading:"decision-guide",content:"If Gateways need independent policy and you can allocate IPs, use one VIP per Gateway."},{heading:"decision-guide",content:"If only the Kubernetes resources need separation, evaluate merged-Gateway mode and make every listener tuple unique."},{heading:"decision-guide",content:"If data planes and TLS termination must stay independent behind one IP, add a front-door SNI passthrough layer."},{heading:"decision-guide",content:"If none of those are possible, use different external ports or change the external network design."},{heading:"egress-proxy",content:"Internal Lamassu clients — the Vault engine connection, service-to-service calls and webhook deliveries — honor the `HTTP_PROXY`, `HTTPS_PROXY` and `NO_PROXY` environment variables. The exception is the authorization-engine connector: it uses its own transport and does not consult these proxy variables. If your deployment routes egress through a proxy, list in-cluster service names in `NO_PROXY` (for example `.svc,.cluster.local`) so internal traffic stays inside the cluster. Loopback traffic is never sent through a proxy."},{heading:"egress-proxy",content:"The default transport of these clients bounds the dial timeout (30 seconds), the TLS handshake (10 seconds) and idle connection reuse (90 seconds) so an unreachable dependency fails fast instead of hanging; these values are Go transport defaults, not Lamassu settings. HTTP/2 is negotiated when the peer supports it. The authorization-engine connector keeps its own transport without these dial and handshake timeouts; only its overall 30-second request timeout bounds each call."},{heading:"in-cluster-access-is-restricted-by-default",content:"The Helm chart renders ingress-only NetworkPolicies for its services by default, so in-cluster callers can no longer reach Lamassu services directly. Ingress is restricted to an allow-list of required callers, including the Envoy gateway data plane — pods labeled `gateway.envoyproxy.io/owning-gateway-name: <release>-lamassu-gateway` in the namespace set by `networkPolicy.envoyNamespace` (default `envoy-gateway-system`) — and the Helm test hook (for the services it checks)."},{heading:"in-cluster-access-is-restricted-by-default",content:"If a pod fails to reach a Lamassu service, the likely cause is this isolation rather than a service fault. Route the call through the Gateway, add an additive NetworkPolicy that allows the caller, or set `networkPolicy.enabled: false` in the chart values. The policies require a CNI that enforces Kubernetes NetworkPolicy, including node-to-pod health probes. See Network policy isolation for the full allow-list."},{heading:"verify-the-traffic-path",content:"Check, in order:"},{heading:"verify-the-traffic-path",content:"`Gateway` has `Accepted=True` and `Programmed=True`."},{heading:"verify-the-traffic-path",content:"Its status contains the expected address."},{heading:"verify-the-traffic-path",content:"The generated `LoadBalancer` Service has a usable external address."},{heading:"verify-the-traffic-path",content:"Port 443 reaches that address from the client network."},{heading:"verify-the-traffic-path",content:"DNS resolves to the externally reachable endpoint."},{heading:"verify-the-traffic-path",content:"The certificate contains the DNS name or IP used by the client."},{heading:"verify-the-traffic-path",content:"The Gateway API treats addresses as desired state that a controller may assign or reject; see the Gateway API overview for the resource model."}],headings:[{id:"expose-the-lamassu-gateway",content:"Expose the Lamassu Gateway"},{id:"do-you-need-gatewayaddresses",content:"Do you need `gateway.addresses`?"},{id:"recommended-single-node-design",content:"Recommended single-node design"},{id:"k3s",content:"K3s"},{id:"bare-metal-with-metallb-or-kube-vip",content:"Bare metal with MetalLB or kube-vip"},{id:"external-reverse-proxy-nat-or-vpn",content:"External reverse proxy, NAT or VPN"},{id:"what-if-you-need-three-gateways",content:"What if you need three Gateways?"},{id:"client-certificates-and-identity-headers",content:"Client certificates and identity headers"},{id:"decision-guide",content:"Decision guide"},{id:"egress-proxy",content:"Egress proxy"},{id:"in-cluster-access-is-restricted-by-default",content:"In-cluster access is restricted by default"},{id:"verify-the-traffic-path",content:"Verify the traffic path"}]};const l=[{depth:1,url:"#expose-the-lamassu-gateway",title:e.jsx(e.Fragment,{children:"Expose the Lamassu Gateway"})},{depth:2,url:"#do-you-need-gatewayaddresses",title:e.jsxs(e.Fragment,{children:["Do you need ",e.jsx("code",{children:"gateway.addresses"}),"?"]})},{depth:2,url:"#recommended-single-node-design",title:e.jsx(e.Fragment,{children:"Recommended single-node design"})},{depth:3,url:"#k3s",title:e.jsx(e.Fragment,{children:"K3s"})},{depth:3,url:"#bare-metal-with-metallb-or-kube-vip",title:e.jsx(e.Fragment,{children:"Bare metal with MetalLB or kube-vip"})},{depth:3,url:"#external-reverse-proxy-nat-or-vpn",title:e.jsx(e.Fragment,{children:"External reverse proxy, NAT or VPN"})},{depth:2,url:"#what-if-you-need-three-gateways",title:e.jsx(e.Fragment,{children:"What if you need three Gateways?"})},{depth:2,url:"#client-certificates-and-identity-headers",title:e.jsx(e.Fragment,{children:"Client certificates and identity headers"})},{depth:2,url:"#decision-guide",title:e.jsx(e.Fragment,{children:"Decision guide"})},{depth:2,url:"#egress-proxy",title:e.jsx(e.Fragment,{children:"Egress proxy"})},{depth:2,url:"#in-cluster-access-is-restricted-by-default",title:e.jsx(e.Fragment,{children:"In-cluster access is restricted by default"})},{depth:2,url:"#verify-the-traffic-path",title:e.jsx(e.Fragment,{children:"Verify the traffic path"})}];function s(n){const t={a:"a",code:"code",div:"div",h1:"h1",h2:"h2",h3:"h3",li:"li",ol:"ol",p:"p",pre:"pre",span:"span",table:"table",tbody:"tbody",td:"td",th:"th",thead:"thead",tr:"tr",ul:"ul",...n.components},{Callout:a}=t;return a||c("Callout"),e.jsxs(e.Fragment,{children:[e.jsx(t.h1,{id:"expose-the-lamassu-gateway",children:"Expose the Lamassu Gateway"}),`
`,e.jsxs(t.p,{children:["The Lamassu chart creates one shared Gateway with HTTP and HTTPS listeners. Envoy Gateway normally creates a dedicated proxy deployment and a ",e.jsx(t.code,{children:"LoadBalancer"})," Service for it."]}),`
`,e.jsx(e.Fragment,{children:e.jsx(t.pre,{className:"shiki shiki-themes github-light-default github-dark-default",style:{"--shiki-light":"#1f2328","--shiki-dark":"#e6edf3","--shiki-light-bg":"#ffffff","--shiki-dark-bg":"#0d1117"},tabIndex:"0",icon:'<svg viewBox="0 0 24 24"><path d="M 6,1 C 4.354992,1 3,2.354992 3,4 v 16 c 0,1.645008 1.354992,3 3,3 h 12 c 1.645008,0 3,-1.354992 3,-3 V 8 7 A 1.0001,1.0001 0 0 0 20.707031,6.2929687 l -5,-5 A 1.0001,1.0001 0 0 0 15,1 h -1 z m 0,2 h 7 v 3 c 0,1.645008 1.354992,3 3,3 h 3 v 11 c 0,0.564129 -0.435871,1 -1,1 H 6 C 5.4358712,21 5,20.564129 5,20 V 4 C 5,3.4358712 5.4358712,3 6,3 Z M 15,3.4140625 18.585937,7 H 16 C 15.435871,7 15,6.5641288 15,6 Z" fill="currentColor" /></svg>',children:e.jsxs(t.code,{children:[e.jsx(t.span,{className:"line",children:e.jsx(t.span,{children:"Client"})}),`
`,e.jsx(t.span,{className:"line",children:e.jsx(t.span,{children:"  |"})}),`
`,e.jsx(t.span,{className:"line",children:e.jsx(t.span,{children:"  v"})}),`
`,e.jsx(t.span,{className:"line",children:e.jsx(t.span,{children:"reachable address:443"})}),`
`,e.jsx(t.span,{className:"line",children:e.jsx(t.span,{children:"  |"})}),`
`,e.jsx(t.span,{className:"line",children:e.jsx(t.span,{children:"  v"})}),`
`,e.jsx(t.span,{className:"line",children:e.jsx(t.span,{children:"LoadBalancer Service -> Envoy proxy -> Lamassu Gateway routes -> services"})})]})})}),`
`,e.jsxs(t.p,{children:["External reachability is the result of the whole path. A ",e.jsx(t.code,{children:"Gateway"})," resource alone does not configure your router, firewall, DNS, cloud load balancer or upstream NAT."]}),`
`,e.jsxs(t.h2,{id:"do-you-need-gatewayaddresses",children:["Do you need ",e.jsx(t.code,{children:"gateway.addresses"}),"?"]}),`
`,e.jsxs(t.p,{children:["Usually, no. If you omit it, the Gateway controller and the cluster load-balancer implementation can assign an address and report it in ",e.jsx(t.code,{children:"Gateway.status.addresses"})," and the generated Service status."]}),`
`,e.jsx(t.p,{children:"Set it only when:"}),`
`,e.jsxs(t.ul,{children:[`
`,e.jsx(t.li,{children:"your cloud or bare-metal load balancer supports requesting a specific address"}),`
`,e.jsx(t.li,{children:"that address is allocated to this Gateway"}),`
`,e.jsx(t.li,{children:"the surrounding network already routes traffic for it to the cluster"}),`
`]}),`
`,e.jsx(e.Fragment,{children:e.jsx(t.pre,{className:"shiki shiki-themes github-light-default github-dark-default",style:{"--shiki-light":"#1f2328","--shiki-dark":"#e6edf3","--shiki-light-bg":"#ffffff","--shiki-dark-bg":"#0d1117"},tabIndex:"0",icon:'<svg viewBox="0 0 24 24"><path d="M 6,1 C 4.354992,1 3,2.354992 3,4 v 16 c 0,1.645008 1.354992,3 3,3 h 12 c 1.645008,0 3,-1.354992 3,-3 V 8 7 A 1.0001,1.0001 0 0 0 20.707031,6.2929687 l -5,-5 A 1.0001,1.0001 0 0 0 15,1 h -1 z m 0,2 h 7 v 3 c 0,1.645008 1.354992,3 3,3 h 3 v 11 c 0,0.564129 -0.435871,1 -1,1 H 6 C 5.4358712,21 5,20.564129 5,20 V 4 C 5,3.4358712 5.4358712,3 6,3 Z M 15,3.4140625 18.585937,7 H 16 C 15.435871,7 15,6.5641288 15,6 Z" fill="currentColor" /></svg>',children:e.jsxs(t.code,{children:[e.jsxs(t.span,{className:"line",children:[e.jsx(t.span,{style:{"--shiki-light":"#116329","--shiki-dark":"#7EE787"},children:"gateway"}),e.jsx(t.span,{style:{"--shiki-light":"#1F2328","--shiki-dark":"#E6EDF3"},children:":"})]}),`
`,e.jsxs(t.span,{className:"line",children:[e.jsx(t.span,{style:{"--shiki-light":"#116329","--shiki-dark":"#7EE787"},children:"  addresses"}),e.jsx(t.span,{style:{"--shiki-light":"#1F2328","--shiki-dark":"#E6EDF3"},children:":"})]}),`
`,e.jsxs(t.span,{className:"line",children:[e.jsx(t.span,{style:{"--shiki-light":"#1F2328","--shiki-dark":"#E6EDF3"},children:"    - "}),e.jsx(t.span,{style:{"--shiki-light":"#0550AE","--shiki-dark":"#79C0FF"},children:"192.168.1.50"})]})]})})}),`
`,e.jsxs(t.p,{children:["This requests ",e.jsx(t.code,{children:"192.168.1.50"}),"; it does not claim the IP on your LAN or make it reachable."]}),`
`,e.jsx(t.p,{children:"Keep these two settings separate:"}),`
`,e.jsxs(t.ul,{children:[`
`,e.jsxs(t.li,{children:[e.jsx(t.code,{children:"gateway.addresses"})," requests an address for the Gateway."]}),`
`,e.jsxs(t.li,{children:[e.jsx(t.code,{children:"tls.certManagerOptions.certSpec.addresses"})," adds IP subject alternative names to the TLS certificate."]}),`
`]}),`
`,e.jsxs(t.p,{children:["If users connect by DNS name, put that name in ",e.jsx(t.code,{children:"tls.certManagerOptions.certSpec.hostnames"}),". Do not copy an upstream proxy's public IP into ",e.jsx(t.code,{children:"gateway.addresses"}),"."]}),`
`,e.jsx(t.h2,{id:"recommended-single-node-design",children:"Recommended single-node design"}),`
`,e.jsx(t.p,{children:"For a small VM running K3s or MicroK8s, use one external Lamassu Gateway and route every Lamassu endpoint through it:"}),`
`,e.jsx(e.Fragment,{children:e.jsx(t.pre,{className:"shiki shiki-themes github-light-default github-dark-default",style:{"--shiki-light":"#1f2328","--shiki-dark":"#e6edf3","--shiki-light-bg":"#ffffff","--shiki-dark-bg":"#0d1117"},tabIndex:"0",icon:'<svg viewBox="0 0 24 24"><path d="M 6,1 C 4.354992,1 3,2.354992 3,4 v 16 c 0,1.645008 1.354992,3 3,3 h 12 c 1.645008,0 3,-1.354992 3,-3 V 8 7 A 1.0001,1.0001 0 0 0 20.707031,6.2929687 l -5,-5 A 1.0001,1.0001 0 0 0 15,1 h -1 z m 0,2 h 7 v 3 c 0,1.645008 1.354992,3 3,3 h 3 v 11 c 0,0.564129 -0.435871,1 -1,1 H 6 C 5.4358712,21 5,20.564129 5,20 V 4 C 5,3.4358712 5.4358712,3 6,3 Z M 15,3.4140625 18.585937,7 H 16 C 15.435871,7 15,6.5641288 15,6 Z" fill="currentColor" /></svg>',children:e.jsxs(t.code,{children:[e.jsx(t.span,{className:"line",children:e.jsx(t.span,{children:"Internet or LAN"})}),`
`,e.jsx(t.span,{className:"line",children:e.jsx(t.span,{children:"      |"})}),`
`,e.jsx(t.span,{className:"line",children:e.jsx(t.span,{children:"      | DNS: pki.example.com"})}),`
`,e.jsx(t.span,{className:"line",children:e.jsx(t.span,{children:"      v"})}),`
`,e.jsx(t.span,{className:"line",children:e.jsx(t.span,{children:"VM or load-balancer address :443"})}),`
`,e.jsx(t.span,{className:"line",children:e.jsx(t.span,{children:"      |"})}),`
`,e.jsx(t.span,{className:"line",children:e.jsx(t.span,{children:"      v"})}),`
`,e.jsx(t.span,{className:"line",children:e.jsx(t.span,{children:"one Envoy LoadBalancer Service"})}),`
`,e.jsx(t.span,{className:"line",children:e.jsx(t.span,{children:"      |"})}),`
`,e.jsx(t.span,{className:"line",children:e.jsx(t.span,{children:"      v"})}),`
`,e.jsx(t.span,{className:"line",children:e.jsx(t.span,{children:"one Lamassu Gateway"})}),`
`,e.jsx(t.span,{className:"line",children:e.jsx(t.span,{children:"      |"})}),`
`,e.jsx(t.span,{className:"line",children:e.jsx(t.span,{children:"      +-- /              -> UI"})}),`
`,e.jsx(t.span,{className:"line",children:e.jsx(t.span,{children:"      +-- /api/...       -> Lamassu APIs"})}),`
`,e.jsx(t.span,{className:"line",children:e.jsx(t.span,{children:"      +-- /auth/...      -> Keycloak, when configured"})})]})})}),`
`,e.jsx(t.p,{children:"This design uses one IP, one TLS entry point and one pair of ports. The chart already creates the required routes."}),`
`,e.jsx(t.h3,{id:"k3s",children:"K3s"}),`
`,e.jsxs(t.p,{children:["K3s ServiceLB implements each ",e.jsx(t.code,{children:"LoadBalancer"})," Service with pods that reserve the Service ports on the node. On a single node, only one Service can therefore own port 80 and one can own port 443. The default K3s Traefik Service may already hold both ports."]}),`
`,e.jsx(t.p,{children:"For the recommended design:"}),`
`,e.jsxs(t.ol,{children:[`
`,e.jsx(t.li,{children:"Use only one externally exposed Lamassu Gateway."}),`
`,e.jsx(t.li,{children:"Ensure ports 80 and 443 are free. Disable or reconfigure Traefik if it is not part of your traffic path."}),`
`,e.jsx(t.li,{children:"Allow those ports through the VM firewall and any upstream security group."}),`
`,e.jsx(t.li,{children:"Point DNS at the VM's reachable address."}),`
`]}),`
`,e.jsxs(t.p,{children:["See the ",e.jsx(t.a,{href:"https://docs.k3s.io/networking/networking-services",children:"K3s ServiceLB documentation"})," for its host-port behavior and how to replace it with another load-balancer implementation."]}),`
`,e.jsx(t.h3,{id:"bare-metal-with-metallb-or-kube-vip",children:"Bare metal with MetalLB or kube-vip"}),`
`,e.jsxs(t.p,{children:["Allocate a VIP from an address pool reachable on your LAN. You may request that VIP with ",e.jsx(t.code,{children:"gateway.addresses"})," if the selected implementation supports it. Confirm the assigned address in status rather than assuming the request succeeded."]}),`
`,e.jsx(t.h3,{id:"external-reverse-proxy-nat-or-vpn",children:"External reverse proxy, NAT or VPN"}),`
`,e.jsx(t.p,{children:"An external public address can forward TCP 80 and 443 to the VM or to a Kubernetes-side VIP:"}),`
`,e.jsx(e.Fragment,{children:e.jsx(t.pre,{className:"shiki shiki-themes github-light-default github-dark-default",style:{"--shiki-light":"#1f2328","--shiki-dark":"#e6edf3","--shiki-light-bg":"#ffffff","--shiki-dark-bg":"#0d1117"},tabIndex:"0",icon:'<svg viewBox="0 0 24 24"><path d="M 6,1 C 4.354992,1 3,2.354992 3,4 v 16 c 0,1.645008 1.354992,3 3,3 h 12 c 1.645008,0 3,-1.354992 3,-3 V 8 7 A 1.0001,1.0001 0 0 0 20.707031,6.2929687 l -5,-5 A 1.0001,1.0001 0 0 0 15,1 h -1 z m 0,2 h 7 v 3 c 0,1.645008 1.354992,3 3,3 h 3 v 11 c 0,0.564129 -0.435871,1 -1,1 H 6 C 5.4358712,21 5,20.564129 5,20 V 4 C 5,3.4358712 5.4358712,3 6,3 Z M 15,3.4140625 18.585937,7 H 16 C 15.435871,7 15,6.5641288 15,6 Z" fill="currentColor" /></svg>',children:e.jsx(t.code,{children:e.jsx(t.span,{className:"line",children:e.jsx(t.span,{children:"public IP:443 -> reverse proxy or DNAT -> VPN/LAN -> cluster endpoint:443"})})})})}),`
`,e.jsxs(t.p,{children:["The public IP belongs to the external device. Leave ",e.jsx(t.code,{children:"gateway.addresses"})," unset or set it to the actual Kubernetes-side address, never to an address that the cluster cannot bind."]}),`
`,e.jsx(t.h2,{id:"what-if-you-need-three-gateways",children:"What if you need three Gateways?"}),`
`,e.jsx(t.p,{children:"First decide whether you need three independent data planes or only three hostnames."}),`
`,e.jsxs(t.table,{children:[e.jsx(t.thead,{children:e.jsxs(t.tr,{children:[e.jsx(t.th,{children:"Requirement"}),e.jsx(t.th,{children:"Recommended design"}),e.jsx(t.th,{children:"Consequence"})]})}),e.jsxs(t.tbody,{children:[e.jsxs(t.tr,{children:[e.jsx(t.td,{children:"Several Lamassu URLs or services"}),e.jsx(t.td,{children:"One Gateway with multiple routes"}),e.jsx(t.td,{children:"One IP and one proxy fleet; this is the chart default"})]}),e.jsxs(t.tr,{children:[e.jsx(t.td,{children:"Independent Gateways and separate external IPs"}),e.jsx(t.td,{children:"One VIP per Gateway"}),e.jsx(t.td,{children:"All Gateways can use 80/443; requires a load balancer with an address pool"})]}),e.jsxs(t.tr,{children:[e.jsx(t.td,{children:"Independent Gateways on one node and one IP"}),e.jsx(t.td,{children:"Use different external ports"}),e.jsx(t.td,{children:"Clients must include non-standard ports"})]}),e.jsxs(t.tr,{children:[e.jsx(t.td,{children:"Separate TLS/mTLS termination behind one IP"}),e.jsx(t.td,{children:"Front-door SNI routing to internal Gateways"}),e.jsx(t.td,{children:"Advanced design; the front door uses TLS passthrough and each internal Gateway terminates its own TLS"})]}),e.jsxs(t.tr,{children:[e.jsx(t.td,{children:"Separate Gateway resources but shared proxy infrastructure"}),e.jsx(t.td,{children:"Envoy merged-Gateway mode"}),e.jsx(t.td,{children:"Logical separation only; listeners must have unique port, protocol and hostname tuples"})]})]})]}),`
`,e.jsx(a,{type:"warn",title:"Three Gateways on one K3s node",children:e.jsxs(t.p,{children:["Three independent ",e.jsx(t.code,{children:"LoadBalancer"})," Services cannot all reserve the same node ports 80 and 443 through K3s ServiceLB. Use one shared Gateway, allocate distinct VIPs with another load-balancer implementation, or use different ports."]})}),`
`,e.jsxs(t.p,{children:["Envoy Gateway normally provisions a proxy fleet per ",e.jsx(t.code,{children:"Gateway"}),". Its ",e.jsx(t.a,{href:"https://gateway.envoyproxy.io/docs/tasks/operations/deployment-mode/",children:"merged-Gateway mode"})," can share one fleet and address, but it is not a drop-in switch for multiple Lamassu releases: the generated Lamassu listeners use the same ports and protocols without distinct hostnames, so they conflict unless you deliberately customize the listener design."]}),`
`,e.jsx(t.p,{children:"Use a front-door SNI design only when the internal Gateways must retain independent TLS or mTLS policy:"}),`
`,e.jsx(e.Fragment,{children:e.jsx(t.pre,{className:"shiki shiki-themes github-light-default github-dark-default",style:{"--shiki-light":"#1f2328","--shiki-dark":"#e6edf3","--shiki-light-bg":"#ffffff","--shiki-dark-bg":"#0d1117"},tabIndex:"0",icon:'<svg viewBox="0 0 24 24"><path d="M 6,1 C 4.354992,1 3,2.354992 3,4 v 16 c 0,1.645008 1.354992,3 3,3 h 12 c 1.645008,0 3,-1.354992 3,-3 V 8 7 A 1.0001,1.0001 0 0 0 20.707031,6.2929687 l -5,-5 A 1.0001,1.0001 0 0 0 15,1 h -1 z m 0,2 h 7 v 3 c 0,1.645008 1.354992,3 3,3 h 3 v 11 c 0,0.564129 -0.435871,1 -1,1 H 6 C 5.4358712,21 5,20.564129 5,20 V 4 C 5,3.4358712 5.4358712,3 6,3 Z M 15,3.4140625 18.585937,7 H 16 C 15.435871,7 15,6.5641288 15,6 Z" fill="currentColor" /></svg>',children:e.jsxs(t.code,{children:[e.jsx(t.span,{className:"line",children:e.jsx(t.span,{children:"                         +-> internal Gateway A (terminates api.example.com)"})}),`
`,e.jsx(t.span,{className:"line",children:e.jsx(t.span,{children:"one public IP:443"})}),`
`,e.jsx(t.span,{className:"line",children:e.jsx(t.span,{children:"front-door TLS passthrough+-> internal Gateway B (terminates pki.example.com)"})}),`
`,e.jsx(t.span,{className:"line",children:e.jsx(t.span,{children:"                         +-> internal Gateway C (terminates auth.example.com)"})})]})})}),`
`,e.jsx(t.p,{children:"This requires distinct SNI hostnames and cluster networking outside the Lamassu chart."}),`
`,e.jsx(t.h2,{id:"client-certificates-and-identity-headers",children:"Client certificates and identity headers"}),`
`,e.jsxs(t.p,{children:["The chart renders a ",e.jsx(t.code,{children:"ClientTrafficPolicy"})," named ",e.jsx(t.code,{children:"enable-mtls"})," on its shared Gateway automatically; no Helm value enables or disables it. TLS termination accepts requests with or without a client certificate: devices may present one, but they are not required to. Before forwarding a request, the Gateway removes identity and certificate headers that a client could otherwise supply itself: ",e.jsx(t.code,{children:"X-Principal-Id"}),", ",e.jsx(t.code,{children:"X-Lms-Source"}),", ",e.jsx(t.code,{children:"X-Forwarded-Client-Cert"}),", ",e.jsx(t.code,{children:"X-Forwarded-Cert"}),", ",e.jsx(t.code,{children:"X-Forwarded-Tls-Client-Cert"})," (the Traefik spelling), ",e.jsx(t.code,{children:"Ssl-Client-Cert"})," and ",e.jsx(t.code,{children:"X-Amzn-Mtls-Clientcert"}),". The Traefik spelling is included because backends that accept ",e.jsx(t.code,{children:"X-Forwarded-Tls-Client-Cert"})," directly would otherwise receive certificate identity data supplied by the client itself, without a client certificate having been presented. After stripping, Envoy adds its own ",e.jsx(t.code,{children:"X-Forwarded-Client-Cert"})," carrying the presented certificate and its chain, so services that read certificate identity receive only gateway-generated values. No Helm value changes the list of stripped headers. The ",e.jsx(t.a,{href:"/docs/platform/administration/access-control",children:"Access control"})," page describes how ",e.jsx(t.code,{children:"authz"})," uses this protection to keep ",e.jsx(t.code,{children:"X-Principal-ID"})," out of reach of clients."]}),`
`,e.jsx(t.h2,{id:"decision-guide",children:"Decision guide"}),`
`,e.jsxs(t.ol,{children:[`
`,e.jsx(t.li,{children:"If one Gateway can own TLS and routing, use the chart default."}),`
`,e.jsx(t.li,{children:"If Gateways need independent policy and you can allocate IPs, use one VIP per Gateway."}),`
`,e.jsx(t.li,{children:"If only the Kubernetes resources need separation, evaluate merged-Gateway mode and make every listener tuple unique."}),`
`,e.jsx(t.li,{children:"If data planes and TLS termination must stay independent behind one IP, add a front-door SNI passthrough layer."}),`
`,e.jsx(t.li,{children:"If none of those are possible, use different external ports or change the external network design."}),`
`]}),`
`,e.jsx(t.h2,{id:"egress-proxy",children:"Egress proxy"}),`
`,e.jsxs(t.p,{children:["Internal Lamassu clients — the Vault engine connection, service-to-service calls and webhook deliveries — honor the ",e.jsx(t.code,{children:"HTTP_PROXY"}),", ",e.jsx(t.code,{children:"HTTPS_PROXY"})," and ",e.jsx(t.code,{children:"NO_PROXY"})," environment variables. The exception is the authorization-engine connector: it uses its own transport and does not consult these proxy variables. If your deployment routes egress through a proxy, list in-cluster service names in ",e.jsx(t.code,{children:"NO_PROXY"})," (for example ",e.jsx(t.code,{children:".svc,.cluster.local"}),") so internal traffic stays inside the cluster. Loopback traffic is never sent through a proxy."]}),`
`,e.jsx(t.p,{children:"The default transport of these clients bounds the dial timeout (30 seconds), the TLS handshake (10 seconds) and idle connection reuse (90 seconds) so an unreachable dependency fails fast instead of hanging; these values are Go transport defaults, not Lamassu settings. HTTP/2 is negotiated when the peer supports it. The authorization-engine connector keeps its own transport without these dial and handshake timeouts; only its overall 30-second request timeout bounds each call."}),`
`,e.jsx(t.div,{className:"lm-diff-ins lm-diff-block",children:e.jsx(t.h2,{id:"in-cluster-access-is-restricted-by-default",children:"In-cluster access is restricted by default"})}),`
`,e.jsx(t.div,{className:"lm-diff-ins lm-diff-block",children:e.jsxs(t.p,{children:["The Helm chart renders ingress-only NetworkPolicies for its services by default, so in-cluster callers can no longer reach Lamassu services directly. Ingress is restricted to an allow-list of required callers, including the Envoy gateway data plane — pods labeled ",e.jsx(t.code,{children:"gateway.envoyproxy.io/owning-gateway-name: <release>-lamassu-gateway"})," in the namespace set by ",e.jsx(t.code,{children:"networkPolicy.envoyNamespace"})," (default ",e.jsx(t.code,{children:"envoy-gateway-system"}),") — and the Helm test hook (for the services it checks)."]})}),`
`,e.jsx(t.div,{className:"lm-diff-ins lm-diff-block",children:e.jsxs(t.p,{children:["If a pod fails to reach a Lamassu service, the likely cause is this isolation rather than a service fault. Route the call through the Gateway, add an additive NetworkPolicy that allows the caller, or set ",e.jsx(t.code,{children:"networkPolicy.enabled: false"})," in the chart values. The policies require a CNI that enforces Kubernetes NetworkPolicy, including node-to-pod health probes. See ",e.jsx(t.a,{href:"/docs/deployment/self-hosted/helm#network-policy-isolation",children:"Network policy isolation"})," for the full allow-list."]})}),`
`,e.jsx(t.h2,{id:"verify-the-traffic-path",children:"Verify the traffic path"}),`
`,e.jsx(e.Fragment,{children:e.jsx(t.pre,{className:"shiki shiki-themes github-light-default github-dark-default",style:{"--shiki-light":"#1f2328","--shiki-dark":"#e6edf3","--shiki-light-bg":"#ffffff","--shiki-dark-bg":"#0d1117"},tabIndex:"0",icon:'<svg viewBox="0 0 24 24"><path d="m 4,4 a 1,1 0 0 0 -0.7070312,0.2929687 1,1 0 0 0 0,1.4140625 L 8.5859375,11 3.2929688,16.292969 a 1,1 0 0 0 0,1.414062 1,1 0 0 0 1.4140624,0 l 5.9999998,-6 a 1.0001,1.0001 0 0 0 0,-1.414062 L 4.7070312,4.2929687 A 1,1 0 0 0 4,4 Z m 8,14 a 1,1 0 0 0 -1,1 1,1 0 0 0 1,1 h 8 a 1,1 0 0 0 1,-1 1,1 0 0 0 -1,-1 z" fill="currentColor" /></svg>',children:e.jsxs(t.code,{children:[e.jsxs(t.span,{className:"line",children:[e.jsx(t.span,{style:{"--shiki-light":"#953800","--shiki-dark":"#FFA657"},children:"kubectl"}),e.jsx(t.span,{style:{"--shiki-light":"#0A3069","--shiki-dark":"#A5D6FF"},children:" get"}),e.jsx(t.span,{style:{"--shiki-light":"#0A3069","--shiki-dark":"#A5D6FF"},children:" gateway"}),e.jsx(t.span,{style:{"--shiki-light":"#0550AE","--shiki-dark":"#79C0FF"},children:" -A"})]}),`
`,e.jsxs(t.span,{className:"line",children:[e.jsx(t.span,{style:{"--shiki-light":"#953800","--shiki-dark":"#FFA657"},children:"kubectl"}),e.jsx(t.span,{style:{"--shiki-light":"#0A3069","--shiki-dark":"#A5D6FF"},children:" describe"}),e.jsx(t.span,{style:{"--shiki-light":"#0A3069","--shiki-dark":"#A5D6FF"},children:" gateway"}),e.jsx(t.span,{style:{"--shiki-light":"#0550AE","--shiki-dark":"#79C0FF"},children:" -n"}),e.jsx(t.span,{style:{"--shiki-light":"#CF222E","--shiki-dark":"#FF7B72"},children:" <"}),e.jsx(t.span,{style:{"--shiki-light":"#0A3069","--shiki-dark":"#A5D6FF"},children:"namespac"}),e.jsx(t.span,{style:{"--shiki-light":"#1F2328","--shiki-dark":"#E6EDF3"},children:"e"}),e.jsx(t.span,{style:{"--shiki-light":"#CF222E","--shiki-dark":"#FF7B72"},children:">"}),e.jsx(t.span,{style:{"--shiki-light":"#CF222E","--shiki-dark":"#FF7B72"},children:" <"}),e.jsx(t.span,{style:{"--shiki-light":"#0A3069","--shiki-dark":"#A5D6FF"},children:"gateway-nam"}),e.jsx(t.span,{style:{"--shiki-light":"#1F2328","--shiki-dark":"#E6EDF3"},children:"e"}),e.jsx(t.span,{style:{"--shiki-light":"#CF222E","--shiki-dark":"#FF7B72"},children:">"})]}),`
`,e.jsxs(t.span,{className:"line",children:[e.jsx(t.span,{style:{"--shiki-light":"#953800","--shiki-dark":"#FFA657"},children:"kubectl"}),e.jsx(t.span,{style:{"--shiki-light":"#0A3069","--shiki-dark":"#A5D6FF"},children:" get"}),e.jsx(t.span,{style:{"--shiki-light":"#0A3069","--shiki-dark":"#A5D6FF"},children:" service"}),e.jsx(t.span,{style:{"--shiki-light":"#0550AE","--shiki-dark":"#79C0FF"},children:" -A"})]}),`
`,e.jsxs(t.span,{className:"line",children:[e.jsx(t.span,{style:{"--shiki-light":"#953800","--shiki-dark":"#FFA657"},children:"kubectl"}),e.jsx(t.span,{style:{"--shiki-light":"#0A3069","--shiki-dark":"#A5D6FF"},children:" get"}),e.jsx(t.span,{style:{"--shiki-light":"#0A3069","--shiki-dark":"#A5D6FF"},children:" httproute"}),e.jsx(t.span,{style:{"--shiki-light":"#0550AE","--shiki-dark":"#79C0FF"},children:" -n"}),e.jsx(t.span,{style:{"--shiki-light":"#CF222E","--shiki-dark":"#FF7B72"},children:" <"}),e.jsx(t.span,{style:{"--shiki-light":"#0A3069","--shiki-dark":"#A5D6FF"},children:"namespac"}),e.jsx(t.span,{style:{"--shiki-light":"#1F2328","--shiki-dark":"#E6EDF3"},children:"e"}),e.jsx(t.span,{style:{"--shiki-light":"#CF222E","--shiki-dark":"#FF7B72"},children:">"})]})]})})}),`
`,e.jsx(t.p,{children:"Check, in order:"}),`
`,e.jsxs(t.ol,{children:[`
`,e.jsxs(t.li,{children:[e.jsx(t.code,{children:"Gateway"})," has ",e.jsx(t.code,{children:"Accepted=True"})," and ",e.jsx(t.code,{children:"Programmed=True"}),"."]}),`
`,e.jsx(t.li,{children:"Its status contains the expected address."}),`
`,e.jsxs(t.li,{children:["The generated ",e.jsx(t.code,{children:"LoadBalancer"})," Service has a usable external address."]}),`
`,e.jsx(t.li,{children:"Port 443 reaches that address from the client network."}),`
`,e.jsx(t.li,{children:"DNS resolves to the externally reachable endpoint."}),`
`,e.jsx(t.li,{children:"The certificate contains the DNS name or IP used by the client."}),`
`]}),`
`,e.jsxs(t.p,{children:["The Gateway API treats addresses as desired state that a controller may assign or reject; see the ",e.jsx(t.a,{href:"https://gateway-api.sigs.k8s.io/docs/concepts/api-overview/",children:"Gateway API overview"})," for the resource model."]})]})}function h(n={}){const{wrapper:t}=n.components||{};return t?e.jsx(t,{...n,children:e.jsx(s,{...n})}):s(n)}function c(n,t){throw new Error("Expected component `"+n+"` to be defined: you likely forgot to import, pass, or provide it.")}const p=Object.freeze(Object.defineProperty({__proto__:null,_markdown:i,default:h,frontmatter:r,lmDiff:o,structuredData:d,toc:l},Symbol.toStringTag,{value:"Module"}));export{p as _};
