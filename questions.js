window.QUESTIONS = [
  {
    "id": "eks-001",
    "topic": "EKS",
    "type": "diagnosis",
    "difficulty": "medium",
    "question": "Pod не може да достъпи AWS S3. Credentials не са hardcoded в container-а. Кои са първите три неща, които проверяваш?",
    "options": [
      "1) S3 bucket policy 2) VPC routing table 3) Security group на node-а",
      "1) Service account има ли IRSA annotation? 2) IAM role-ът има ли trust policy с правилния OIDC issuer? 3) Trust policy condition match-ва ли namespace + service account name?",
      "1) AWS_ACCESS_KEY_ID env var 2) ~/.aws/credentials в container-а 3) IAM user permissions",
      "1) CoreDNS работи ли? 2) S3 endpoint resolve-ва ли? 3) Network policy блокира ли egress?"
    ],
    "correct": 1,
    "explanation": "При IRSA проблем debug order-ът е: (1) service account annotation <code>eks.amazonaws.com/role-arn</code> — ако липсва, SDK никога не ще опита web identity. (2) IAM role trust policy — трябва да референтира правилния OIDC issuer URL на cluster-а. (3) trust policy condition — <code>StringEquals</code> за точния namespace:serviceaccount. Ако и трите са ОК, проверяваш IAM role permissions (s3:GetObject и т.н.)."
  },
  {
    "id": "eks-002",
    "topic": "EKS",
    "type": "fill_blank",
    "difficulty": "medium",
    "question": "Security Groups for Pods (SGP) работи като дава на всеки qualifying pod собствен _____, вместо да споделя primary ENI на node-а.",
    "options": [
      "IP адрес от overlay мрежа",
      "branch ENI с назначена Security Group",
      "виртуален network namespace"
    ],
    "correct": 1,
    "explanation": "SGP използва VPC CNI trunk/branch ENI механизъм. Всеки pod получава dedicated branch ENI — затова AWS може да enforce Security Group на pod ниво, независимо от node-а."
  },
  {
    "id": "eks-003",
    "topic": "EKS",
    "type": "ordering",
    "difficulty": "hard",
    "question": "Наредете стъпките на EKS cluster upgrade в правилния ред:",
    "items": [
      "Upgrade managed node groups (нови EC2 с нов AMI, drain на стари)",
      "Upgrade control plane (AWS-managed, ~30 min API flicker)",
      "Validate workloads — smoke tests, monitoring check",
      "Upgrade core add-ons: VPC CNI, CoreDNS, kube-proxy"
    ],
    "correct_order": [
      1,
      3,
      0,
      2
    ],
    "explanation": "Control plane първо (AWS upgrade-ва). После add-ons (трябват да са съвместими с новата K8s версия). После node groups (нови EC2 с новия AMI). Накрая validation."
  },
  {
    "id": "eks-004",
    "topic": "EKS",
    "type": "diagnosis",
    "difficulty": "easy",
    "question": "Pod виси в ContainerCreating. kubectl describe показва: <code>failed to assign an IP address to container</code>. Каква е най-вероятната причина?",
    "options": [
      "CoreDNS pod е crash-нал",
      "VPC CNI е изчерпал наличните IP адреси на node-а",
      "Pod security admission блокира container creation",
      "kubelet не може да pull-не container image"
    ],
    "correct": 1,
    "explanation": "Това е класическата VPC CNI IP exhaustion грешка. Node-ът е достигнал лимита си от ENI × IP адреси. Fix: по-голям instance type, prefix delegation (ENABLE_PREFIX_DELEGATION=true), или custom networking."
  },
  {
    "id": "eks-005",
    "topic": "EKS",
    "type": "manifest",
    "difficulty": "medium",
    "question": "Разгледай следния manifest. Какво прави толерацията?",
    "code": "tolerations:\n- key: \"dedicated\"\n  operator: \"Equal\"\n  value: \"trading\"\n  effect: \"NoSchedule\"",
    "options": [
      "Изисква pod-ът да се schedule-ва САМО на nodes с този taint",
      "Позволява pod-ът да се schedule-ва на nodes с taint dedicated=trading:NoSchedule, но не го задължава",
      "Предотвратява pod-ът да се schedule-ва на nodes с този taint",
      "Evict-ва pod-а ако node получи този taint след deployment"
    ],
    "correct": 1,
    "explanation": "Toleration е 'ключ за катинара' — прави pod eligible за tainted nodes, но не го насочва натам. За да го принудиш да отиде точно там, трябва допълнително nodeAffinity или nodeSelector."
  },
  {
    "id": "eks-006",
    "topic": "EKS",
    "type": "true_false",
    "difficulty": "medium",
    "question": "ВЯРНО или ГРЕШНО: EKS Access Entries са по-надеждни от aws-auth ConfigMap, защото mapping-ът живее извън cluster-а и е достъпен дори когато cluster-ът е неизправен.",
    "options": [
      "Вярно",
      "Грешно"
    ],
    "correct": 0,
    "explanation": "Вярно. aws-auth е стандартен K8s ConfigMap — недостъпен при cluster problems. Access Entries са AWS-native API, видими в CloudTrail, достъпни от AWS console/CLI дори при счупен cluster."
  },
  {
    "id": "eks-007",
    "topic": "EKS",
    "type": "fill_blank",
    "difficulty": "easy",
    "question": "IRSA е съкращение от IAM Roles for _____.",
    "options": [
      "Secure Applications",
      "Service Accounts",
      "Storage Access"
    ],
    "correct": 1,
    "explanation": "IRSA = IAM Roles for Service Accounts. Механизмът позволява на pods да приемат IAM роли чрез OIDC federation, без да имат long-lived AWS credentials."
  },
  {
    "id": "eks-008",
    "topic": "EKS",
    "type": "mcq",
    "difficulty": "hard",
    "question": "При IRSA token flow, кой компонент извършва OIDC token validation и връща IAM ARN-а?",
    "options": [
      "aws-iam-authenticator или built-in EKS auth webhook, извикващ AWS STS",
      "EKS API server директно",
      "kubelet на node-а",
      "IAM Identity Provider endpoint"
    ],
    "correct": 0,
    "explanation": "EKS API server-ът изпраща token-а към STS (чрез authenticator webhook). STS валидира pre-signed URL и връща caller IAM ARN. API server-ът след това mapn-ва ARN → K8s identity чрез Access Entries / aws-auth."
  },
  {
    "id": "eks-009",
    "topic": "EKS",
    "type": "diagnosis",
    "difficulty": "medium",
    "question": "kubectl get pods дава: <code>error: You must be logged in to the server (Unauthorized)</code>. AWS credentials са валидни (aws sts get-caller-identity работи). Какво е най-вероятният проблем?",
    "options": [
      "EKS control plane endpoint е недостъпен",
      "IAM ARN-ът не е mapнат в aws-auth ConfigMap или Access Entries",
      "kubeconfig-ът сочи към грешен cluster endpoint",
      "K8s RBAC deny — user няма permissions"
    ],
    "correct": 1,
    "explanation": "AWS credentials са ОК → STS валидира. Но 'Unauthorized' (не 'Forbidden') значи authentication е failed на K8s ниво. Най-честата причина: IAM ARN-ът съществува в AWS но няма entry в aws-auth/Access Entries."
  },
  {
    "id": "karp-001",
    "topic": "Karpenter",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Karpenter NodePool с consolidationPolicy: WhenEmptyOrUnderutilized наблюдава node с 1 pod при 8% CPU utilization. Какво ще направи Karpenter?",
    "options": [
      "Нищо — чака node-ът да се изпразни напълно",
      "Може да замести node-а с по-малък instance type (consolidation)",
      "Незабавно terminates node-а без да чака pod eviction",
      "Добавя нов node за load balancing"
    ],
    "correct": 1,
    "explanation": "WhenEmptyOrUnderutilized позволява на Karpenter да consolidate под-utilized nodes — мести pod-овете на по-ефективни nodes и terminates оригиналния. Спазва PDB-та по време на eviction."
  },
  {
    "id": "karp-002",
    "topic": "Karpenter",
    "type": "true_false",
    "difficulty": "easy",
    "question": "ВЯРНО или ГРЕШНО: Karpenter може да провизионира нов EC2 node за под 60 секунди, докато Cluster Autoscaler обикновено чака 3-5 минути.",
    "options": [
      "Вярно",
      "Грешно"
    ],
    "correct": 0,
    "explanation": "Вярно. Karpenter извиква EC2 API директно (CreateFleet), без да минава през ASG scale event. CA зависи от ASG desired count update + EC2 boot cycle, което добавя минути."
  },
  {
    "id": "karp-003",
    "topic": "Karpenter",
    "type": "manifest",
    "difficulty": "medium",
    "question": "Разгледай NodePool. Ако премахнем 'on-demand' от values на capacity-type, какво се случва?",
    "code": "apiVersion: karpenter.sh/v1\nkind: NodePool\nspec:\n  template:\n    spec:\n      requirements:\n        - key: karpenter.sh/capacity-type\n          operator: In\n          values: [\"spot\", \"on-demand\"]\n        - key: kubernetes.io/arch\n          operator: In\n          values: [\"amd64\"]",
    "options": [
      "NodePool е невалиден без on-demand",
      "Karpenter ще провизионира само spot instances",
      "Karpenter ще провизионира само on-demand instances",
      "Karpenter спира да работи докато не се добави on-demand"
    ],
    "correct": 1,
    "explanation": "values: ['spot'] ограничава Karpenter до spot instances. Ако spot е недостъпен в избраните AZ-та, pod-овете ще висят в Pending докато spot capacity не се освободи."
  },
  {
    "id": "karp-004",
    "topic": "Karpenter",
    "type": "fill_blank",
    "difficulty": "medium",
    "question": "Karpenter използва _____ вместо Auto Scaling Groups, за да провизионира EC2 instances директно.",
    "options": [
      "EC2 Launch Templates",
      "EC2 Fleet API (CreateFleet)",
      "EC2 Spot Fleet Requests"
    ],
    "correct": 1,
    "explanation": "Karpenter извиква EC2 Fleet API с diverse instance selection. Това му позволява да избира между десетки instance типове наведнъж и да взима каквото е достъпно и евтино в момента."
  },
  {
    "id": "karp-005",
    "topic": "Karpenter",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Какво е разликата между Karpenter Disruption Budget и K8s PodDisruptionBudget (PDB)?",
    "options": [
      "Karpenter Disruption Budget не съществува — Karpenter само спазва PDB",
      "Те са еднакви — различни имена за същата функция",
      "Karpenter Disruption Budget контролира колко nodes Karpenter може да disrupt едновременно; PDB контролира колко pods от даден workload могат да бъдат evict-нати",
      "PDB е deprecated в favor на Karpenter Disruption Budget"
    ],
    "correct": 2,
    "explanation": "Двата механизма работят на различни нива. Karpenter Disruption Budget (в NodePool spec) казва 'не disrupt повече от N% nodes едновременно'. PDB казва 'не евакуирай повече от N pods от този Deployment едновременно'."
  },
  {
    "id": "karp-006",
    "topic": "Karpenter",
    "type": "ordering",
    "difficulty": "medium",
    "question": "Наредете събитията при Karpenter node provisioning след нов deployment:",
    "items": [
      "Новият node join-ва cluster-а и pod се schedule-ва",
      "Karpenter получава unschedulable pod event чрез watch",
      "Karpenter извиква EC2 CreateFleet API",
      "Pod остава в Pending — scheduler не намира подходящ node"
    ],
    "correct_order": [
      3,
      1,
      2,
      0
    ],
    "explanation": "1) Pod Pending (scheduler няма node). 2) Karpenter watch-ва за unschedulable pods. 3) Karpenter провизионира чрез CreateFleet. 4) Node join-ва, pod се schedule-ва."
  },
  {
    "id": "helm-001",
    "topic": "Helm",
    "type": "mcq",
    "difficulty": "easy",
    "question": "Какво прави helm template командата?",
    "options": [
      "Инсталира chart-а в cluster-а без да чака ready state",
      "Генерира values.yaml от съществуваща release инсталация",
      "Валидира chart syntax спрямо Kubernetes API",
      "Рендерира YAML манифести локално без да ги изпраща към cluster"
    ],
    "correct": 3,
    "explanation": "helm template е dry-run рендеринг — показва какво ще се приложи. Незаменим за debugging и за CI pipelines преди deploy. Не се свързва с Kubernetes API."
  },
  {
    "id": "helm-002",
    "topic": "Helm",
    "type": "fill_blank",
    "difficulty": "easy",
    "question": "helm rollback myapp 2 ще върне release-а до _____.",
    "options": [
      "предишната revision (revision 1)",
      "revision 2",
      "последната успешна revision"
    ],
    "correct": 1,
    "explanation": "Helm rollback взима конкретен revision номер, не 'предишна'. helm rollback myapp 2 връща точно revision 2, дори ако текущата е revision 5."
  },
  {
    "id": "helm-003",
    "topic": "Helm",
    "type": "manifest",
    "difficulty": "medium",
    "question": "Ако deploy-нем с <code>helm install myapp . --set replicaCount=5</code>, колко replicas ще имаме?",
    "code": "# values.yaml\nreplicaCount: 3\nimage:\n  repository: nginx\n  tag: \"1.25\"\n\n# deployment.yaml (template)\nreplicas: {{ .Values.replicaCount }}",
    "options": [
      "3 — values.yaml е по-важен от --set",
      "5 — --set override-ва values.yaml",
      "Грешка — replicaCount не може да се override-ва през --set",
      "1 — Helm default за replicas"
    ],
    "correct": 1,
    "explanation": "--set има приоритет над values.yaml. Приоритетът е: --set > --values файл > values.yaml в chart-а. Това е основен механизъм за per-environment конфигурация."
  },
  {
    "id": "helm-004",
    "topic": "Helm",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Helm 3 ползва 3-way strategic merge при upgrade. Кои три state-а сравнява?",
    "options": [
      "предишен rendered manifest + нов rendered manifest + live cluster state",
      "values.yaml + предишен values.yaml + live cluster state",
      "Chart.yaml версия + предишна версия + live cluster state",
      "Helm release history + Git state + live cluster state"
    ],
    "correct": 0,
    "explanation": "3-way merge: (1) предишен rendered manifest — baseline. (2) нов rendered manifest — desired. (3) live cluster state — actual. Това позволява на Helm да запази ръчни промени направени извън Helm (kubectl edit), вместо да ги overwrite-не."
  },
  {
    "id": "helm-005",
    "topic": "Helm",
    "type": "fill_blank",
    "difficulty": "medium",
    "question": "В Helm chart структурата, файлът _____ съдържа зависимостите (dependencies) на chart-а.",
    "options": [
      "Chart.yaml",
      "values.yaml",
      "requirements.yaml (Helm 2) / Chart.yaml dependencies блок (Helm 3)"
    ],
    "correct": 2,
    "explanation": "В Helm 3 dependencies се дефинират в Chart.yaml под ключа 'dependencies:'. В Helm 2 беше отделен requirements.yaml файл. helm dependency update сваля зависимостите в charts/ директорията."
  },
  {
    "id": "helm-006",
    "topic": "Helm",
    "type": "diagnosis",
    "difficulty": "medium",
    "question": "helm upgrade myapp . минава без грешки, но pods-ите в cluster-а не се обновяват с новия image tag. Каква е най-вероятната причина?",
    "options": [
      "Helm не поддържа image tag updates — трябва kubectl rollout restart",
      "Deployment-ът няма промяна в template hash — Kubernetes не вижда reason за rolling update",
      "helm upgrade изисква --force флаг за image промени",
      "Новият image tag не е pull-нат от ECR"
    ],
    "correct": 1,
    "explanation": "K8s Deployment прави rolling update само ако Pod template се е променил. Ако само променяш image tag в values но Deployment spec-ът не отразява промяната (например tag е 'latest' и остава 'latest'), K8s не вижда difference. Fix: не ползвай 'latest', или добави checksum annotation в template."
  },
  {
    "id": "flux-001",
    "topic": "Flux",
    "type": "true_false",
    "difficulty": "easy",
    "question": "ВЯРНО или ГРЕШНО: Flux работи на 'push' принцип — при всяка Git промяна изпраща manifests към cluster-а.",
    "options": [
      "Вярно",
      "Грешно"
    ],
    "correct": 1,
    "explanation": "Грешно. Flux работи на pull принцип — агент вътре в cluster-а периодично проверява Git repository и pull-ва промените. Обратното на Jenkins push модела. Предимство: cluster-ът не изисква external access, и state-ът е reconciled непрекъснато."
  },
  {
    "id": "flux-002",
    "topic": "Flux",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Drift detection в Flux означава:",
    "options": [
      "Flux следи Git за нови commits на всеки 30 секунди",
      "Flux засича когато live cluster state се различава от Git state и го коригира автоматично",
      "Flux проверява дали Helm chart versions са outdated",
      "Flux мониторира pod health и рестартира failing containers"
    ],
    "correct": 1,
    "explanation": "Drift detection е core GitOps property. Ако някой направи kubectl edit директно в production (manual drift), Flux reconciliation loop ще засече разликата и ще върне state-а обратно към Git. Това е 'self-healing' поведението."
  },
  {
    "id": "flux-003",
    "topic": "Flux",
    "type": "fill_blank",
    "difficulty": "medium",
    "question": "Flux използва _____ при прилагане на промени към cluster-а, което позволява tracking на кой 'field manager' е собственик на дадено поле.",
    "options": [
      "client-side apply (kubectl apply)",
      "server-side apply",
      "kubectl replace --force"
    ],
    "correct": 1,
    "explanation": "Server-side apply (SSA) е Kubernetes feature при което API server-ът, не client-ът, управлява merge логиката. Flux използва SSA за да знае кои полета са под негов контрол, и да не override-ва полета управлявани от друг controller (например HPA)."
  },
  {
    "id": "flux-004",
    "topic": "Flux",
    "type": "manifest",
    "difficulty": "hard",
    "question": "Разгледай HelmRelease. Какво се случва ако image tag в Git repo стане 'v2.1.0'?",
    "code": "apiVersion: helm.toolkit.fluxcd.io/v2\nkind: HelmRelease\nmetadata:\n  name: payment-service\n  namespace: production\nspec:\n  interval: 5m\n  chart:\n    spec:\n      chart: ./charts/payment\n      sourceRef:\n        kind: GitRepository\n        name: nexo-platform\n  values:\n    image:\n      tag: v2.0.3",
    "options": [
      "Flux автоматично ще обнови tag-а на v2.1.0",
      "Нищо — values са hardcoded; трябва ръчна промяна в HelmRelease YAML",
      "Flux ще fail-не защото image tag не съвпада с chart версията",
      "Flux ще rollback-не към v2.0.3"
    ],
    "correct": 1,
    "explanation": "Values в HelmRelease са статични. За автоматичен image tag update трябва Flux Image Automation — Image Repository + Image Policy + ImageUpdateAutomation resources. Без тях, values.tag остава v2.0.3 докато не смениш YAML-а в Git."
  },
  {
    "id": "flux-005",
    "topic": "Flux",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Каква е разликата между Flux Kustomization и Kubernetes-native Kustomize?",
    "options": [
      "Те са едно и също нещо с различни имена",
      "Flux Kustomization замества Helm; Kustomize е само за local development",
      "Flux Kustomization е CRD, описващ source + sync interval + health checks; Kubernetes Kustomize е tool за YAML templating без CRD",
      "Kustomize е deprecated в полза на Flux Kustomization"
    ],
    "correct": 2,
    "explanation": "Flux Kustomization (flux.toolkit.fluxcd.io/v1) е GitOps control loop — казва 'вземи manifests от source X, приложи ги, следи health'. Kubernetes Kustomize е генератор на YAML (overlay система). Flux Kustomization може да използва Kustomize под капака за render, но са различни слоеве."
  },
  {
    "id": "net-001",
    "topic": "Networking",
    "type": "mcq",
    "difficulty": "easy",
    "question": "East-west трафик в Kubernetes контекст означава:",
    "options": [
      "Трафик от external clients към services в cluster-а (ingress)",
      "Трафик между AZ-та в AWS регион",
      "DNS resolution трафик към CoreDNS",
      "Трафик между services вътре в cluster-а"
    ],
    "correct": 3,
    "explanation": "East-west = service-to-service трафик вътре в cluster-а. North-south = external → cluster (ingress) или cluster → external (egress). Linkerd service mesh управлява east-west. Kong/NGINX Ingress управлява north-south."
  },
  {
    "id": "net-002",
    "topic": "Networking",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Linkerd service mesh inject-ва sidecar proxy в всеки pod. Кой компонент го прави автоматично?",
    "options": [
      "Mutating Webhook Admission Controller",
      "DaemonSet на всеки node",
      "Linkerd CNI plugin",
      "Ръчно — трябва linkerd inject команда за всеки pod"
    ],
    "correct": 0,
    "explanation": "Linkerd използва Kubernetes Mutating Webhook — при create/update на Pod, API server извиква webhook-а, който добавя linkerd-proxy container и init container към pod spec-а автоматично за annotated namespaces."
  },
  {
    "id": "net-003",
    "topic": "Networking",
    "type": "fill_blank",
    "difficulty": "easy",
    "question": "Kong API gateway обикновено обработва _____ трафик — входящи заявки от external clients към cluster-а.",
    "options": [
      "east-west",
      "north-south",
      "overlay"
    ],
    "correct": 1,
    "explanation": "North-south = external → cluster. Kong стои на ingress точката, прилага rate limiting, authentication, routing rules, преди трафикът да стигне до backend services. East-west (service-to-service) се управлява от service mesh като Linkerd."
  },
  {
    "id": "net-004",
    "topic": "Networking",
    "type": "diagnosis",
    "difficulty": "medium",
    "question": "curl от pod A до pod B в <em>същия</em> namespace минава. curl от pod A до pod B в <em>различен</em> namespace fails с connection refused. Коя е най-вероятната причина?",
    "options": [
      "DNS не resolve-ва cross-namespace имена",
      "NetworkPolicy с default-deny блокира cross-namespace трафик",
      "Pod B е crash-нал само за cross-namespace connections",
      "K8s Service selector не работи cross-namespace"
    ],
    "correct": 1,
    "explanation": "Класически NetworkPolicy проблем. Default-deny NetworkPolicy блокира всички incoming connections освен изрично разрешените. Intra-namespace може да е разрешен, но cross-namespace изисква explicit ingress rule с namespaceSelector."
  },
  {
    "id": "net-005",
    "topic": "Networking",
    "type": "mcq",
    "difficulty": "hard",
    "question": "В mTLS (mutual TLS) контекст при Linkerd, кой компонент управлява certificate rotation за sidecar proxies?",
    "options": [
      "cert-manager в kube-system",
      "Linkerd control plane — specifically the identity component с automatic rotation",
      "AWS Certificate Manager (ACM)",
      "Трябва ръчна ротация на всеки 90 дни"
    ],
    "correct": 1,
    "explanation": "Linkerd identity component е вграден certificate authority. Издава short-lived workload certificates (default 24h) и ги ротира автоматично. cert-manager може да управлява Linkerd's trust anchor и issuer certificates, но workload certs са в ръцете на Linkerd identity."
  },
  {
    "id": "net-006",
    "topic": "Networking",
    "type": "true_false",
    "difficulty": "medium",
    "question": "ВЯРНО или ГРЕШНО: Zero-trust networking означава че no traffic is trusted by default — всяка connection изисква explicit authentication и authorization, дори между services в същия namespace.",
    "options": [
      "Вярно",
      "Грешно"
    ],
    "correct": 0,
    "explanation": "Вярно. Zero-trust отхвърля 'castle and moat' модела — дори вътрешен трафик не е trusted implicitly. Реализира се с mTLS (service identity verification), NetworkPolicy (network-level authorization), RBAC, и service mesh authorization policies."
  },
  {
    "id": "k8s-001",
    "topic": "K8s Core",
    "type": "mcq",
    "difficulty": "medium",
    "question": "K8s scheduler filtering фаза елиминира nodes по следните критерии: (избери пълния отговор)",
    "options": [
      "Само CPU и memory resource constraints",
      "Само taint/toleration mismatch",
      "Множество критерии: resources, taints, nodeSelector, nodeAffinity (required), volume constraints, cordon state",
      "Само custom scheduler plugins"
    ],
    "correct": 2,
    "explanation": "Filtering е multi-predicate процес. Всеки predicate елиминира nodes по различна причина. Ако node провали КОГО ДА Е predicate, пада от листата. Scoring (ranking) се прилага само върху оцелялите eligible nodes."
  },
  {
    "id": "k8s-002",
    "topic": "K8s Core",
    "type": "true_false",
    "difficulty": "medium",
    "question": "ВЯРНО или ГРЕШНО: Taint с effect NoExecute ще evict-не вече вървящи pods без matching toleration.",
    "options": [
      "Вярно",
      "Грешно"
    ],
    "correct": 0,
    "explanation": "Вярно. NoExecute има двойно действие: (1) нови pods без toleration не се schedule-ват, (2) вече вървящи pods се evict-ват. NoSchedule само предотвратява нови pods — не засяга вече вървящите."
  },
  {
    "id": "k8s-003",
    "topic": "K8s Core",
    "type": "manifest",
    "difficulty": "medium",
    "question": "Какво прави тази podAntiAffinity конфигурация?",
    "code": "affinity:\n  podAntiAffinity:\n    requiredDuringSchedulingIgnoredDuringExecution:\n    - labelSelector:\n        matchLabels:\n          app: payment-service\n      topologyKey: topology.kubernetes.io/zone",
    "options": [
      "Разпределя pods на различни nodes в рамките на една AZ",
      "Гарантира, че два pods с label app=payment-service никога не са в една и съща AZ",
      "Предпочита pods да са в различни AZ, но не е задължително",
      "Предотвратява pods от различни apps да са в едно AZ"
    ],
    "correct": 1,
    "explanation": "requiredDuring... = твърдо правило (filter фаза). topologyKey: topology.kubernetes.io/zone = топологията е AZ. Ефект: ако вече има payment-service pod в eu-west-1a, нов payment-service pod НЕ може да отиде там. При 3 replicas и 2 AZ, третата replica ще виси в Pending."
  },
  {
    "id": "k8s-004",
    "topic": "K8s Core",
    "type": "fill_blank",
    "difficulty": "easy",
    "question": "kubectl taint nodes node1 key=value:NoSchedule добавя taint на node-а. За да се schedule-ва pod на node1, pod spec-ът трябва да съдържа _____.",
    "options": [
      "nodeSelector",
      "toleration",
      "nodeAffinity"
    ],
    "correct": 1,
    "explanation": "Toleration е 'ключът' за taint 'катинара'. Без matching toleration, pod-ът не може да се schedule-ва на tainted node (NoSchedule effect). Толерацията позволява, но не задължава — за да насочиш pod-а натам, добавяш и nodeAffinity."
  },
  {
    "id": "k8s-005",
    "topic": "K8s Core",
    "type": "diagnosis",
    "difficulty": "medium",
    "question": "kubectl describe pod mypod показва: <code>0/3 nodes are available: 3 node(s) had untolerated taint {dedicated: trading}</code>. Какво трябва да добавиш?",
    "options": [
      "nodeAffinity за label dedicated=trading",
      "toleration за dedicated=trading:NoSchedule в pod spec-а",
      "nodeSelector: dedicated: trading",
      "PriorityClass за да override-неш taint"
    ],
    "correct": 1,
    "explanation": "Съобщението ясно казва: nodes имат taint {dedicated: trading} и pod-ът няма matching toleration. Fix: добави tolerations: [{key: 'dedicated', operator: 'Equal', value: 'trading', effect: 'NoSchedule'}] в pod spec-а."
  },
  {
    "id": "k8s-006",
    "topic": "K8s Core",
    "type": "mcq",
    "difficulty": "medium",
    "question": "В кой раздел на Deployment manifest-а се пишат tolerations, nodeAffinity и topologySpreadConstraints?",
    "options": [
      "spec.affinity (директно в Deployment spec)",
      "metadata.annotations на Deployment",
      "spec.selector.matchLabels",
      "spec.template.spec — в Pod template-а"
    ],
    "correct": 3,
    "explanation": "Scheduler правилата живеят в Pod spec-а, не в Deployment spec-а директно. В Deployment: spec.template.spec.tolerations, spec.template.spec.affinity, spec.template.spec.topologySpreadConstraints. Deployment spec-ът управлява replica count, selector, strategy — не scheduling."
  },
  {
    "id": "k8s-007",
    "topic": "K8s Core",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Каква е разликата между preferredDuringSchedulingIgnoredDuringExecution и requiredDuringSchedulingIgnoredDuringExecution nodeAffinity?",
    "options": [
      "required е hard constraint (filter фаза — pod Pending ако не match); preferred е soft (scoring фаза — бонус точки за matching nodes)",
      "preferred се прилага само при нови pods; required важи и за вече вървящи",
      "preferred е deprecated в K8s 1.28+; required е current API",
      "Те са еднакви функционално, само синтаксисът се различава"
    ],
    "correct": 0,
    "explanation": "Required = filter phase. Ако нито един node не match, pod остава Pending indefinitely. Preferred = scoring phase. Matching nodes получават бонус score, но pod ще се schedule-ва и на non-matching node ако няма алтернатива. 'IgnoredDuringExecution' значи правилото не re-evict вече вървящи pods при промяна на node labels."
  },
  {
    "id": "k8s-008",
    "topic": "K8s Core",
    "type": "ordering",
    "difficulty": "hard",
    "question": "Наредете фазите на K8s scheduler при нов pod:",
    "items": [
      "Scoring — дава точки на eligible nodes по множество критерии",
      "Pod е създаден, scheduler го вижда в queue",
      "Binding — scheduler записва nodeName в Pod spec",
      "Filtering — елиминира nodes, на които pod не може да вървi"
    ],
    "correct_order": [
      1,
      3,
      0,
      2
    ],
    "explanation": "1) Pod влиза в scheduler queue. 2) Filtering — отпадат ineligible nodes. 3) Scoring — ranking на оцелялите. 4) Binding — scheduler patch-ва Pod с nodeName. После kubelet на избрания node вижда pod-а и го стартира."
  },
  {
    "id": "flux-006",
    "topic": "Flux",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Защо Pull моделът (Flux/ArgoCD) е по-сигурен от Push модела (Jenkins/GitLab директно към cluster)?",
    "options": [
      "Push моделът е по-сигурен — CI системата има пълен контрол",
      "Pull моделът е по-сигурен — агентът е вътре в cluster-а и CI системата не се нуждае от credentials за cluster-а",
      "Двата имат идентична security posture — зависи от конфигурацията",
      "Push е по-сигурен защото е по-прост и има по-малко moving parts"
    ],
    "correct": 1,
    "explanation": "При Push (Jenkins → kubectl apply), CI системата трябва да има kubeconfig с cluster credentials. Ако CI е компрометиран — cluster-ът е компрометиран. При Pull, Flux агентът е вътре в cluster-а и Git repo е read-only за него. Никой external system не push-ва в cluster-а."
  },
  {
    "id": "flux-007",
    "topic": "Flux",
    "type": "ordering",
    "difficulty": "medium",
    "question": "Наредете събитията в GitOps Pull модел след developer промяна:",
    "items": [
      "Flux reconcile-ва — прилага промяната в cluster-а",
      "Developer прави git commit и push в main branch",
      "Flux засича разлика между Git desired state и текущ cluster state",
      "Flux периодично pull-ва Git repo и вижда новия commit"
    ],
    "correct_order": [
      1,
      3,
      2,
      0
    ],
    "explanation": "1) Git commit. 2) Flux poll-ва Git и вижда новия commit. 3) Сравнява с cluster state — засича drift. 4) Apply — reconcile-ва cluster-а да отговаря на Git. Целият цикъл се случва без human intervention след merge-а."
  },
  {
    "id": "net-007",
    "topic": "Networking",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Как Linkerd прихваща трафика на pod и прилага mTLS без промени в application кода?",
    "options": [
      "DaemonSet на всеки node прехваща network пакети преди да стигнат до pod-а",
      "Kubernetes NetworkPolicy пренасочва трафика автоматично",
      "iptables правила в pod network namespace пренасочват целия inbound/outbound трафик към linkerd-proxy процеса",
      "Application библиотека (Linkerd SDK) се инжектира по време на container build"
    ],
    "correct": 2,
    "explanation": "При sidecar injection, Linkerd добавя init container, който настройва iptables правила в pod-овия network namespace. Всеки outbound пакет отива към proxy:4140, всеки inbound към proxy:4143. Application-ът прави обикновен HTTP call — proxy-то го intercept-ва и добавя mTLS прозрачно."
  },
  {
    "id": "net-008",
    "topic": "Networking",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Кой компонент в Linkerd control plane издава mTLS сертификати на sidecar proxies?",
    "options": [
      "Linkerd Proxy (sidecar) — самоиздава сертификат при стартиране",
      "cert-manager в kube-system namespace",
      "Proxy Injector — издава сертификат при inject-ване на sidecar-а",
      "Identity Controller — вграден Certificate Authority в Linkerd control plane"
    ],
    "correct": 3,
    "explanation": "Identity Controller е PKI компонентът на Linkerd. Той издава short-lived X.509 сертификати (default 24h TTL) на всеки proxy, базирани на Kubernetes Service Account. Proxy-то е клиентът на тази PKI — иска сертификат, Identity го издава и подписва. При cert изтичане — автоматично renewal без restart."
  },
  {
    "id": "net-009",
    "topic": "Networking",
    "type": "fill_blank",
    "difficulty": "medium",
    "question": "В Linkerd архитектурата, control plane компонентът _____ отговаря за service discovery — proxy-то го пита 'кои са endpoint-ите на service X?' и получава актуален списък.",
    "options": [
      "Proxy Injector",
      "Destination",
      "Policy Controller"
    ],
    "correct": 1,
    "explanation": "Destination е service discovery компонентът. Proxy-то Subscribe-ва за endpoint updates — при промяна (нов pod, изтрит pod) Destination push-ва обновен списък. Това позволява на Linkerd да прави intelligent load balancing без да разчита само на kube-proxy."
  },
  {
    "id": "net-010",
    "topic": "Networking",
    "type": "diagnosis",
    "difficulty": "hard",
    "question": "account-service получава заявка и иска да провери криптографски дали подателят наистина е payment-service (не malicious pod имитиращ payment-service). Как Linkerd го реализира?",
    "options": [
      "Чрез IP адреса на подателя — payment-service има фиксиран IP",
      "Чрез Kubernetes RBAC — payment-service има ServiceAccount с правилни permissions",
      "Чрез X.509 сертификат — payment-service proxy доказва криптографски своята service account идентичност при mTLS handshake",
      "Чрез JWT token в Authorization header, генериран от Linkerd"
    ],
    "correct": 2,
    "explanation": "Linkerd Identity Controller издава X.509 сертификат на payment-service proxy, binding-нат към неговия Kubernetes ServiceAccount (SPIFFE ID: spiffe://cluster.local/ns/prod/sa/payment-service). При mTLS handshake, payment-service proxy показва сертификата. account-service proxy го валидира срещу Linkerd trust root. IP адресите са ненадеждни в K8s — pods се преместват. Криптографската идентичност остава."
  },
  {
    "id": "proto-001",
    "topic": "Protocols",
    "type": "diagnosis",
    "difficulty": "medium",
    "question": "Trading platform трябва да push-ва real-time price updates към клиенти веднага щом се появят, без client-ят да пита. Кой протокол е подходящ и защо?",
    "options": [
      "HTTP polling всяка секунда — прост и работи навсякъде",
      "WebSockets — persistent bidirectional connection позволява на сървъра да push-ва данни без client request",
      "gRPC unary call — най-бърз request-response",
      "REST with If-None-Match caching — намалява bandwidth"
    ],
    "correct": 1,
    "explanation": "WebSockets установяват persistent connection (HTTP Upgrade → WebSocket). Сървърът може да push-ва данни по всяко време без client да пита. HTTP polling прави N connections/minute дори когато няма нови данни — неефективно и бавно. За unidirectional push от сървър може и Server-Sent Events (SSE), но WebSockets дават и двупосочна комуникация."
  },
  {
    "id": "proto-002",
    "topic": "Protocols",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Защо gRPC е предпочитан за service-to-service communication в микросервисна архитектура пред REST/JSON?",
    "options": [
      "HTTP/2 + Protobuf (binary) → по-малко bandwidth, bidirectional streaming, schema validation, и по-бърза serialization",
      "Защото е по-лесен за debug — human-readable формат",
      "Защото работи с всички proxies и CDN-и по подразбиране без конфигурация",
      "Защото не изисква schema — по-гъвкав от Protobuf"
    ],
    "correct": 0,
    "explanation": "gRPC = HTTP/2 (multiplexing, header compression, streaming) + Protobuf (binary format, ~3-10x по-малко от JSON, strict schema). Резултат: по-малко bandwidth, по-бърза serialization, type safety между services. Недостатък: не е human-readable, изисква HTTP/2 (не всички proxies поддържат), нужен е Protobuf toolchain."
  },
  {
    "id": "proto-003",
    "topic": "Protocols",
    "type": "true_false",
    "difficulty": "easy",
    "question": "ВЯРНО или ГРЕШНО: REST/JSON е по-подходящ от gRPC за публично достъпни API-та, защото е human-readable и има максимална compatibility с proxies, CDN-и и load balancers.",
    "options": [
      "Вярно",
      "Грешно"
    ],
    "correct": 0,
    "explanation": "Вярно. gRPC изисква HTTP/2 и binary Protobuf — много proxies, CDN-и, и firewalls го поддържат лошо или изобщо не. REST/JSON работи навсякъде. Типичен pattern: Kong expose-ва REST към external clients, вътрешните services си говорят на gRPC. Публично API = REST. Internal high-performance = gRPC."
  },
  {
    "id": "proto-004",
    "topic": "Protocols",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Каква е фундаменталната разлика между HTTP connection и WebSocket connection?",
    "options": [
      "HTTP е по-бавен от WebSockets за всички use cases",
      "HTTP: request-response, connection се затваря след response. WebSocket: persistent bidirectional connection — и двете страни могат да изпращат по всяко време",
      "WebSockets работят само с HTTPS, HTTP работи и с HTTP",
      "HTTP поддържа streaming, WebSockets не"
    ],
    "correct": 1,
    "explanation": "HTTP е stateless request-response — клиентът пита, сървърът отговаря, connection-ът приключва. Всяка нова заявка = нов connection overhead. WebSocket започва с HTTP Upgrade handshake, след което connection-ът остава отворен. И клиентът, и сървърът могат да изпращат frames по всяко време. Подходящо за: чат, notifications, live data feeds, multiplayer games."
  },
  {
    "id": "tf-001",
    "topic": "Terraform",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Terraform работи с три 'истини'. Кои са те?",
    "options": [
      "HCL код, Variables файлове, Provider конфигурация",
      "Git history, Local state, Remote state",
      "HCL код (desired state), State файл (което Terraform знае, че съществува), Reality (реалното cloud state)",
      "Terraform Registry, Module cache, Lock файл"
    ],
    "correct": 2,
    "explanation": "Код = 'какво ИСКАМ'. State = 'какво Terraform ЗНАЕ, че е създало'. Reality = 'какво РЕАЛНО съществува в AWS/GCP'. Terraform работа: сравни трите и изравни ги. Код ≠ State → знае какво да промени. State ≠ Reality → drift. Загубен state файл = Terraform 'забравя' цялата управлявана инфраструктура."
  },
  {
    "id": "tf-002",
    "topic": "Terraform",
    "type": "diagnosis",
    "difficulty": "medium",
    "question": "terraform apply трябва да създаде 10 ресурса. Fail-ва след успешното създаване на 6-ия. Кое описва точно ситуацията?",
    "options": [
      "Terraform автоматично rollback-ва всичко — нито един ресурс не е останал",
      "Ресурси 1-6 са създадени в cloud-а И записани в state. Ресурси 7-10 не са. State е consistent с реалността. Fix: поправи причината и re-apply",
      "State файлът е corrupt — трябва terraform state repair",
      "Всичките 10 ресурса са създадени но не са в state"
    ],
    "correct": 1,
    "explanation": "Terraform НЯМА rollback. Успешно създадените ресурси (1-6) остават и са в state. State е consistent — отразява точно реалността. При re-apply, Terraform вижда ресурси 1-6 в state (no changes needed) и продължава от 7. Затова partial apply е безопасен за re-run."
  },
  {
    "id": "tf-003",
    "topic": "Terraform",
    "type": "fill_blank",
    "difficulty": "easy",
    "question": "За да предотвратиш случайното изтриване на production RDS database с terraform destroy или грешна промяна, добавяш _____ в resource блока.",
    "options": [
      "lifecycle { prevent_destroy = true }",
      "lifecycle { ignore_changes = all }",
      "deletion_protection = true (само за RDS)"
    ],
    "correct": 0,
    "explanation": "lifecycle { prevent_destroy = true } кара Terraform да откаже plan/apply ако ресурсът трябва да се изтрие — дори при terraform destroy. Terraform-ът ще излезе с грешка. deletion_protection = true е RDS-specific flag в AWS, не Terraform lifecycle. Двете се комбинират за максимална защита."
  },
  {
    "id": "tf-004",
    "topic": "Terraform",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Имаш list от 5 S3 bucket-а с count = 5. Премахваш bucket на позиция 2 (средата). Какъв е проблемът и как for_each го решава?",
    "options": [
      "Няма проблем — count и for_each се държат идентично",
      "for_each е по-бавен и трябва да се ползва само за малки списъци",
      "count не поддържа removal — трябва terraform state rm ръчно",
      "С count, премахването на елемент 2 пренарежда индексите 3,4,5 → Terraform destroy + recreate тези buckets. С for_each + map, всеки ресурс е identified по key, не index — само изтритият се маха"
    ],
    "correct": 3,
    "explanation": "count = numeric index. При [A,B,C,D,E] → remove B → [A,C,D,E]. Terraform вижда: index 1 сменен (C вместо B), index 2 сменен (D вместо C), index 3 сменен (E вместо D), index 4 removed. Резултат: 3 unexpected destroy+create операции. for_each = named key. Remove 'bucket-B' засяга САМО 'bucket-B'. Останалите непроменени."
  },
  {
    "id": "tf-005",
    "topic": "Terraform",
    "type": "true_false",
    "difficulty": "easy",
    "question": "ВЯРНО или ГРЕШНО: Terraform поддържа автоматичен rollback — ако apply fail-не по средата, всички вече създадени ресурси автоматично се изтриват.",
    "options": [
      "Вярно",
      "Грешно"
    ],
    "correct": 1,
    "explanation": "Грешно. Terraform е forward-only. Ако apply fail-не, успешно създадените ресурси ОСТАВАТ. Няма rollback механизъм. Recovery: поправяш причината за failure и re-apply (идемпотентно — вече създадените ресурси не се touch-ват). За true rollback в production ползваш blue-green pattern или immutable infrastructure."
  },
  {
    "id": "auth-001",
    "topic": "Auth",
    "type": "mcq",
    "difficulty": "easy",
    "question": "Кое описва точно Basic Authentication?",
    "options": [
      "Изпраща username:password Base64-encoded в Authorization header при всяка заявка. Сигурно само по HTTPS.",
      "Изпраща username:password SHA256-hashed — безопасно дори по HTTP",
      "Генерира временен token след първи login, после ползва него",
      "Използва certificate-based mutual TLS"
    ],
    "correct": 0,
    "explanation": "Basic Auth = <code>Authorization: Basic dXNlcjpwYXNz</code> — Base64 НЕ е encryption, само encoding. При HTTP всеки може да го decode. Затова е сигурно само по HTTPS. Недостатък: credentials в header при всяка заявка, не може да се 'logout' без промяна на password."
  },
  {
    "id": "auth-002",
    "topic": "Auth",
    "type": "fill_blank",
    "difficulty": "easy",
    "question": "Bearer token се изпраща в HTTP header по следния начин: <code>Authorization: _____ &lt;token&gt;</code>",
    "options": [
      "Bearer",
      "Basic",
      "Token",
      "JWT"
    ],
    "correct": 0,
    "explanation": "'Bearer' означава 'носителят на този token'. За разлика от Basic (username:password), Bearer token е непрозрачна или self-contained стойност. Ако я имаш — имаш достъп. Затова HTTPS е задължителен — token в plaintext е толкова опасен, колкото и password."
  },
  {
    "id": "auth-003",
    "topic": "Auth",
    "type": "mcq",
    "difficulty": "medium",
    "question": "JWT (JSON Web Token) се състои от три части. Кои са те и какво носи всяка?",
    "options": [
      "Header (metadata), Body (encrypted payload), Footer (checksum)",
      "Header (алгоритъм + тип), Payload (claims — user data, expiry), Signature (HMAC/RSA на header+payload)",
      "Version, Claims, Timestamp — всичките три са encrypted",
      "Public key, Private key, Certificate chain"
    ],
    "correct": 1,
    "explanation": "JWT = <code>base64(header).base64(payload).signature</code>. Header: <code>{alg: 'RS256', typ: 'JWT'}</code>. Payload: claims — <code>sub</code> (subject/user), <code>exp</code> (expiry unix timestamp), <code>iss</code> (issuer), custom claims. Signature: server проверява с secret/public key. Payload е само Base64 — ВИДИМ от всеки! Не слагай чувствителни данни в payload."
  },
  {
    "id": "auth-004",
    "topic": "Auth",
    "type": "diagnosis",
    "difficulty": "medium",
    "question": "Потребител се оплаква: 'Трябва да се логвам отново на всеки 15 минути.' Приложението ползва JWT. Какъв е проблемът и каква е стандартната fix?",
    "options": [
      "JWT token-ът е с exp = 15 минути и няма refresh token механизъм — потребителят прави full re-login",
      "Session cookie-то expire-ва — трябва да се увеличи cookie TTL",
      "CORS policy блокира cross-origin requests — нужен е proxy",
      "JWT signature verification fail-ва след 15 минути заради clock skew"
    ],
    "correct": 0,
    "explanation": "Стандартният pattern: access token с кратък TTL (5-15 мин) + refresh token с дълъг TTL (7-30 дни). Access token изтича → клиентът изпраща refresh token на /auth/refresh → получава нов access token БЕЗ re-login. Ако само access token и без refresh механизъм — потребителят се логва отново при всяко изтичане."
  },
  {
    "id": "auth-005",
    "topic": "Auth",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Каква е ключовата разлика между Session-based и Token-based (JWT) authentication?",
    "options": [
      "Session е по-сигурна защото е encrypted. JWT е по-бърза защото е compressed",
      "Session работи само с cookies. JWT работи само с Authorization header",
      "Session: state се пази на сървъра (DB/Redis lookup при всяка заявка). JWT: stateless — state е в token-а, сървърът само verify-ва signature",
      "Разлика няма — и двете правят DB lookup при всяка заявка"
    ],
    "correct": 2,
    "explanation": "Session-based: server пази session_id → user mapping в DB/Redis. При всяка заявка: lookup сесията. Лесен logout (изтрий от DB). Трудно horizontal scaling. JWT stateless: сървърът verify-ва само signature математически. Без DB lookup — мащабира лесно. Но logout е труден — не можеш да 'отмениш' валиден token преди exp, освен ако не водиш blocklist (което пак е stateful)."
  },
  {
    "id": "auth-006",
    "topic": "Auth",
    "type": "mcq",
    "difficulty": "hard",
    "question": "OAuth2 Authorization Code Flow: кой компонент издава access token и след какво?",
    "options": [
      "Resource Server издава token след успешна Basic Auth към Authorization Server",
      "Client директно генерира token с private key — Authorization Server само го verify-ва",
      "User Agent (browser) издава token след consent — Authorization Server само го sign-ва",
      "Authorization Server издава access token след като Client представи authorization code (получен от user redirect), client_id и client_secret"
    ],
    "correct": 3,
    "explanation": "OAuth2 Auth Code Flow: (1) User → Auth Server: login + consent → получава short-lived authorization code. (2) Client (backend) → Auth Server: code + client_id + client_secret → получава access token + refresh token. Code е едноразов и short-lived за да е безопасен дори ако се expose-не в browser history/logs. Client secret никога не напуска backend."
  },
  {
    "id": "auth-007",
    "topic": "Auth",
    "type": "true_false",
    "difficulty": "easy",
    "question": "ВЯРНО или ГРЕШНО: JWT payload може да се прочете от всеки без secret key — затова не трябва да се слагат чувствителни данни (password, кредитна карта) в него.",
    "options": [
      "Вярно",
      "Грешно"
    ],
    "correct": 0,
    "explanation": "Вярно. JWT = header.payload.signature, като header и payload са само Base64-encoded (не encrypted). Всеки може да decode-не payload с atob() или jwt.io. Signature само доказва, че токенът не е подправен — не криптира съдържанието. За чувствителни данни ползваш JWE (JSON Web Encryption) или ги пазиш на сървъра и само reference-ваш ID в JWT."
  },
  {
    "id": "eks-010",
    "topic": "EKS",
    "type": "mcq",
    "difficulty": "medium",
    "question": "VPC CNI prefix delegation (ENABLE_PREFIX_DELEGATION=true) решава какъв проблем?",
    "options": [
      "Увеличава броя на pods на node — вместо 1 IP на slot, назначава /28 prefix (16 IP-та) на ENI slot",
      "Позволява pods да имат IPv6 адреси",
      "Позволява cross-AZ pod-to-pod комуникация без NAT",
      "Активира Network Policy enforcement в VPC CNI"
    ],
    "correct": 0,
    "explanation": "Без prefix delegation: node може да има X ENI × Y IP slots → максимум pods. С prefix delegation: всеки ENI slot получава /28 prefix (16 адреса) → ~16× повече pods на node. Критично за large-scale clusters."
  },
  {
    "id": "eks-011",
    "topic": "EKS",
    "type": "true_false",
    "difficulty": "medium",
    "question": "ВЯРНО или ГРЕШНО: EKS cluster с само private endpoint не може да се управлява с kubectl от developer laptop без VPN или bastion host.",
    "options": [
      "Вярно",
      "Грешно"
    ],
    "correct": 0,
    "explanation": "Вярно. Private-only endpoint означава API server е достъпен само от вътре в VPC. Без VPN, AWS Direct Connect, или bastion host в VPC-то — kubectl от external мрежа не може да достигне до API server-а."
  },
  {
    "id": "eks-012",
    "topic": "EKS",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Каква е ключовата разлика между EKS Fargate profiles и managed node groups?",
    "options": [
      "Fargate поддържа DaemonSets; managed node groups не",
      "Fargate: serverless — AWS управлява EC2, няма node access, без DaemonSets. Managed node groups: EC2 nodes с SSH access, поддържат DaemonSets и privileged containers",
      "Managed node groups са по-евтини от Fargate за всички workloads",
      "Fargate поддържа само Windows containers"
    ],
    "correct": 1,
    "explanation": "Fargate абстрахира node-а напълно. AWS provisioning-ва изолиран micro-VM за всеки pod. Нямаш node SSH access, нямаш DaemonSet support (защото няма споделен node), нямаш GPU. Managed node groups са стандартни EC2 — пълен контрол, но ти управляваш патчинга чрез node group updates."
  },
  {
    "id": "eks-013",
    "topic": "EKS",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Pod Identity (EKS Pod Identity Agent) какво подобрява спрямо IRSA?",
    "options": [
      "Pod Identity е по-бавен, но по-сигурен от IRSA",
      "Pod Identity замества Service Accounts напълно",
      "Pod Identity не изисква OIDC provider конфигурация и работи с AWS SDK credential chain без annotation на service account; IRSA изисква OIDC federation setup",
      "Pod Identity работи само с Fargate pods"
    ],
    "correct": 2,
    "explanation": "IRSA изисква: OIDC provider в IAM, annotation на SA, trust policy с OIDC issuer. Pod Identity опростява: AWS агент на всеки node intercept-ва credential request от pod-а и върща temporary credentials директно. Без OIDC конфигурация. По-лесно multi-cluster management."
  },
  {
    "id": "eks-014",
    "topic": "EKS",
    "type": "diagnosis",
    "difficulty": "medium",
    "question": "EKS cluster има 5 nodes, всичките показват <code>NotReady</code>. kubectl get nodes работи. Какво е най-вероятното обяснение?",
    "options": [
      "AWS регионът е down — всички EC2 са засегнати",
      "kubelet или container runtime (containerd) е спрял на всички nodes — control plane е ОК (kubectl работи), data plane е засегнат",
      "IRSA токените са изтекли на всички nodes едновременно",
      "EKS control plane upgrade е в ход"
    ],
    "correct": 1,
    "explanation": "kubectl работи → EKS API server (control plane) е здрав. NotReady означава kubelet не изпраща heartbeat към API server-а. Масово NotReady на всички nodes може да е: kubelet crash (system update с reboot?), containerd проблем, изчерпан disk на nodes (kubelet спира при diskPressure)."
  },
  {
    "id": "eks-015",
    "topic": "EKS",
    "type": "fill_blank",
    "difficulty": "easy",
    "question": "EKS managed add-ons (VPC CNI, CoreDNS, kube-proxy) се управляват от _____  и могат да се upgrade-ват без ръчна намеса.",
    "options": [
      "Karpenter controller",
      "AWS (чрез EKS API / Console / Terraform)",
      "Helm chart в cluster-а"
    ],
    "correct": 1,
    "explanation": "EKS managed add-ons са lifecycle-managed от AWS. Можеш да ги upgrade-ваш чрез aws eks update-addon CLI, Console, или Terraform resource aws_eks_addon. AWS контролира compatibility matrix — не можеш да инсталираш несъвместима версия с control plane."
  },
  {
    "id": "eks-016",
    "topic": "EKS",
    "type": "ordering",
    "difficulty": "hard",
    "question": "Наредете правилната последователност на EKS cluster upgrade:",
    "items": [
      "Upgrade managed node groups до нова K8s версия",
      "Upgrade EKS control plane (AWS управлява)",
      "Тествай workloads и провери за deprecations",
      "Upgrade managed add-ons (VPC CNI, CoreDNS, kube-proxy)"
    ],
    "correct_order": [
      1,
      3,
      0,
      2
    ],
    "explanation": "Control plane първо (back-compat с по-стари node versions). После add-ons (трябват новата API версия). После nodes (нов AMI). Накрая validate. Nodes на N-1 версия са поддържани от K8s — safe overlap window."
  },
  {
    "id": "eks-017",
    "topic": "EKS",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Как EKS enforcement на Network Policies работи — кой компонент ги прилага?",
    "options": [
      "AWS Security Groups — EC2 ниво enforcement",
      "kube-proxy iptables rules на всеки node",
      "EKS API server admission webhook",
      "VPC CNI plugin (с Network Policy controller) или замяна с Calico / Cilium CNI"
    ],
    "correct": 3,
    "explanation": "Network Policies в K8s са enforcement-агностични — CNI плъгинът ги прилага. EKS default VPC CNI има опционален Network Policy controller (активираш с ConfigMap). Алтернативи: Calico, Cilium. Без plugin, Network Policy обекти съществуват но се игнорират."
  },
  {
    "id": "eks-018",
    "topic": "EKS",
    "type": "true_false",
    "difficulty": "easy",
    "question": "ВЯРНО или ГРЕШНО: В EKS, ако node групата използва по-стар K8s minor version от control plane, pods спират да работят.",
    "options": [
      "Вярно",
      "Грешно"
    ],
    "correct": 1,
    "explanation": "Грешно. K8s поддържа nodes до N-2 minor versions под control plane версията (skew policy). Pods продължават да работят нормално. AWS препоръчва upgrade на node groups скоро след control plane upgrade, но не е immediately breaking."
  },
  {
    "id": "eks-019",
    "topic": "EKS",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Security Groups for Pods (SGP) има ключово ограничение при Kubernetes Services. Кое е то?",
    "options": [
      "SGP е несъвместим с kube-proxy — Services от тип ClusterIP не работят коректно с SGP pods; трябва да ползваш AWS Load Balancer Controller директно",
      "SGP работи само с IPv6",
      "SGP изисква Fargate — не работи с EC2 nodes",
      "SGP не поддържа egress rules"
    ],
    "correct": 0,
    "explanation": "SGP pods имат branch ENI — traffic от тях не преминава през primary ENI на node-а. kube-proxy SNAT/DNAT rules са на primary ENI ниво. Резултат: ClusterIP Services не работят за SGP pods без допълнителна конфигурация. Workaround: IP target mode на AWS Load Balancer Controller."
  },
  {
    "id": "eks-020",
    "topic": "EKS",
    "type": "diagnosis",
    "difficulty": "medium",
    "question": "aws eks update-kubeconfig е изпълнен успешно. kubectl get pods дава timeout. aws sts get-caller-identity работи. Какви са следващите debug стъпки?",
    "options": [
      "Рестартирай kubectl и опитай пак",
      "1) Провери cluster endpoint mode (private-only?) 2) Провери security group на control plane — блокира ли порт 443 от твоя IP? 3) Провери дали си в правилния VPC/subnet ако е private endpoint",
      "Инсталирай нова версия на AWS CLI",
      "Провери дали IAM role-ът има S3 permissions"
    ],
    "correct": 1,
    "explanation": "Timeout (не Unauthorized) означава kubectl не може да достигне API server-а — network проблем. Private endpoint → нужен VPN/bastion. Public endpoint → security group/NACL може да блокира. Провери: cluster endpoint URL, endpoint access mode в Console, security group inbound rules за порт 443."
  },
  {
    "id": "karp-007",
    "topic": "Karpenter",
    "type": "mcq",
    "difficulty": "medium",
    "question": "NodePool limits: { cpu: '100' } какво означава?",
    "options": [
      "Максимум 100 vCPU per node",
      "Karpenter няма да провизионира нови nodes ако вече управлява nodes с общо повече от 100 vCPU",
      "Всеки pod може да иска максимум 100 vCPU",
      "Karpenter ще terminira nodes над 100 vCPU"
    ],
    "correct": 1,
    "explanation": "NodePool limits ограничават общия капацитет, управляван от конкретен NodePool. При достигане на лимита, Karpenter спира провизиониране на нови nodes от този pool. Pending pods остават Pending докато capacity не се освободи (consolidation)."
  },
  {
    "id": "karp-008",
    "topic": "Karpenter",
    "type": "true_false",
    "difficulty": "medium",
    "question": "ВЯРНО или ГРЕШНО: Karpenter drift feature автоматично замества nodes чийто AMI е outdated спрямо EC2NodeClass ami selector-а.",
    "options": [
      "Вярно",
      "Грешно"
    ],
    "correct": 0,
    "explanation": "Вярно. При активиран drift (default в Karpenter v1), Karpenter проверява дали current AMI на node-а съвпада с desired AMI в EC2NodeClass. Ако AMI е обновен (нов patch), Karpenter ще drain и replace node-а. Автоматичен node refresh без ръчна намеса."
  },
  {
    "id": "karp-009",
    "topic": "Karpenter",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Karpenter получава Spot interruption notice за node. Какво прави?",
    "options": [
      "Нищо — AWS terminate-ва node-а и pods се губят",
      "Karpenter конвертира Spot node в On-Demand автоматично",
      "Karpenter listen-ва EC2 Spot interruption warnings (2-minute notice) чрез EventBridge, cordon-ва node-а, и започва provisioning на replacement node преди actual termination",
      "Karpenter изпраща alert в CloudWatch и чака manual intervention"
    ],
    "correct": 2,
    "explanation": "Karpenter има built-in Spot interruption handling. Интегрира се с EC2 Instance Metadata и EventBridge за 2-minute interruption notice. Веднага cordon-ва засегнатия node, провизионира replacement, и drain-ва pods. Целта е workload disruption под 2 минути."
  },
  {
    "id": "karp-010",
    "topic": "Karpenter",
    "type": "manifest",
    "difficulty": "medium",
    "question": "NodePool-ът ограничава instance families. Колко vCPU може да има провизиониран node?",
    "code": "requirements:\n  - key: node.kubernetes.io/instance-type\n    operator: In\n    values: [\"m5.large\",\"m5.xlarge\",\"c5.large\",\"r5.xlarge\"]",
    "options": [
      "Само 2 vCPU — взима най-малкия",
      "2 до 4 vCPU — m5.large=2, m5.xlarge=4, c5.large=2, r5.xlarge=4",
      "До 32 vCPU — Karpenter може да комбинира instances",
      "Неограничено — requirements са само hints"
    ],
    "correct": 1,
    "explanation": "requirements с operator: In дефинират allowed set. m5.large=2vCPU, m5.xlarge=4vCPU, c5.large=2vCPU, r5.xlarge=4vCPU. Karpenter избира от тези типове според pending pod requests. Един node = един instance type."
  },
  {
    "id": "karp-011",
    "topic": "Karpenter",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Каква е разликата между Karpenter NodePool и NodeClaim?",
    "options": [
      "Те са синоними — различни версии на едно и също API",
      "NodeClaim е deprecated, замести от NodePool в v1",
      "NodePool е за Spot; NodeClaim е за On-Demand",
      "NodePool е template с правила и лимити; NodeClaim е конкретна заявка за node (auto-created от Karpenter) — аналог на Pod спрямо Deployment"
    ],
    "correct": 3,
    "explanation": "NodePool дефинира 'какъв тип nodes искам' (constraints, limits, disruption policy). NodeClaim е auto-created обект при всяко provisioning събитие — Karpenter създава NodeClaim, AWS отговаря с EC2 instance. Можеш да инспектираш NodeClaims за debugging: kubectl get nodeclaims."
  },
  {
    "id": "karp-012",
    "topic": "Karpenter",
    "type": "fill_blank",
    "difficulty": "easy",
    "question": "За да не се провизионират нови nodes от Karpenter за определен период (maintenance), задаваш _____ на NodePool-а.",
    "options": [
      "replicas: 0",
      "spec.disruption.budgets с nodes: 0",
      "kubectl annotate nodepool ... karpenter.sh/do-not-disrupt=true"
    ],
    "correct": 1,
    "explanation": "spec.disruption.budgets в NodePool може да ограничи броя nodes за disruption. За пълно спиране на provisioning: kubectl scale nodepool <name> --replicas=0 не съществува. Правилният начин е да patch-неш NodePool или да ползваш kubectl annotate за конкретни nodes."
  },
  {
    "id": "karp-013",
    "topic": "Karpenter",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Karpenter binpacking алгоритъм — как избира instance type за pending pods?",
    "options": [
      "Избира instance с минимален overhead над pod requests — 'тесно пасване' за cost efficiency, с диверсификация между instance families за spot availability",
      "Винаги избира най-евтиния instance type",
      "Избира instance type с повечето CPU за максимален headroom",
      "Избира random от allowed instance types в NodePool"
    ],
    "correct": 0,
    "explanation": "Karpenter binpacking минимизира 'waste' — избира instance с най-малко незаетия ресурс след scheduling-а на pending pods. Едновременно диверсифицира instance families за по-добра Spot availability. Балансира cost vs. availability vs. pod fit."
  },
  {
    "id": "karp-014",
    "topic": "Karpenter",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Cluster Autoscaler (CA) изисква предварително дефинирани ASG-та. Karpenter не. Кое е реалното предимство в production?",
    "options": [
      "Karpenter е по-сигурен защото не ползва ASG",
      "CA трябва отделен ASG за всяка instance family/size комбинация → Management overhead. Karpenter selection е dynamic — един NodePool покрива десетки instance типове без отделни ASG-та",
      "CA не поддържа Spot instances",
      "Karpenter е по-бърз единствено защото е по-нов"
    ],
    "correct": 1,
    "explanation": "В реална среда с Spot diversity: за 20 instance типа × 3 AZ = 60 ASG-та при CA. Karpenter: 1 NodePool с requirements за тези 20 типа. Управлението при CA е сериозен overhead. Освен това CA не може да consolidate (shrink) nodes — само scale up/down."
  },
  {
    "id": "karp-015",
    "topic": "Karpenter",
    "type": "true_false",
    "difficulty": "easy",
    "question": "ВЯРНО или ГРЕШНО: consolidationPolicy: WhenEmpty ще замести underutilized node с по-малък, дори ако node-ът има работещи pods.",
    "options": [
      "Вярно",
      "Грешно"
    ],
    "correct": 1,
    "explanation": "Грешно. WhenEmpty consolidate-ва само напълно празни nodes (0 non-daemonset pods). WhenEmptyOrUnderutilized консолидира и underutilized nodes — mesti pods на по-ефективни nodes и terminira оригиналния."
  },
  {
    "id": "karp-016",
    "topic": "Karpenter",
    "type": "manifest",
    "difficulty": "hard",
    "question": "Какво прави тази конфигурация в NodePool?",
    "code": "disruption:\n  consolidationPolicy: WhenEmptyOrUnderutilized\n  consolidateAfter: 30s\n  expireAfter: 720h",
    "options": [
      "Node-овете се terminират след 30 секунди неактивност и след 720 часа се пресъздават",
      "consolidateAfter: 30s — изчаква 30с преди да опита consolidation; expireAfter: 720h (30 дни) — node автоматично се replace-ва след 30 дни (AMI refresh / drift protection)",
      "Node-овете expire-ват след 720 минути",
      "Конфигурацията е невалидна — expireAfter не съществува"
    ],
    "correct": 1,
    "explanation": "expireAfter е built-in TTL за nodes — Karpenter автоматично drain и replace node-а след 720 часа (30 дни). Причина: осигурява редовен AMI refresh, прилага security patches без ръчна намеса. consolidateAfter: 30s дава grace period преди да опита bin-packing."
  },
  {
    "id": "karp-017",
    "topic": "Karpenter",
    "type": "diagnosis",
    "difficulty": "medium",
    "question": "Karpenter провизионира нов node, но pod остава в ContainerCreating за 10 минути. Node-ът е Ready. Какво проверяваш?",
    "options": [
      "Karpenter е timeout-нал — рестартирай го",
      "1) kubectl describe pod за events (image pull error? volume mount?) 2) Node има ли правилния IAM role за ECR pull? 3) Security group позволява ли egress към ECR endpoints?",
      "Увеличи consolidateAfter стойността",
      "Node-ът е в грешна AZ"
    ],
    "correct": 1,
    "explanation": "ContainerCreating при Ready node = проблем след scheduling. Чести причини: (1) image pull failed — ECR access (IRSA/instance profile), registry timeout, (2) PVC volume не може да се mount — wrong AZ (EBS е AZ-specific), (3) init container fail. kubectl describe pod показва точното събитие."
  },
  {
    "id": "karp-018",
    "topic": "Karpenter",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Искаш critical pods да НЕ бъдат disrupted от Karpenter consolidation. Как го постигаш?",
    "options": [
      "Добавяш Karpenter NodePool с WhenEmpty политика само за тези pods",
      "Използваш PriorityClass: system-cluster-critical",
      "Добавяш annotation karpenter.sh/do-not-disrupt: 'true' на pod-а",
      "Добавяш toleration за karpenter.sh/disrupted taint"
    ],
    "correct": 2,
    "explanation": "karpenter.sh/do-not-disrupt: 'true' annotation на pod ниво казва на Karpenter да не евакуира този pod при consolidation или drift replacement. Подходящо за: stateful workloads по време на critical operation, batch jobs в края на работа. PDB също блокира disrupt, но не е Karpenter-specific."
  },
  {
    "id": "karp-019",
    "topic": "Karpenter",
    "type": "fill_blank",
    "difficulty": "medium",
    "question": "EC2NodeClass определя _____ и _____ за provisioning-натите nodes (два отговора).",
    "options": [
      "pod scheduling rules и resource limits",
      "AMI selection и instance profile (IAM role за node-а)",
      "Spot vs On-Demand ratio и pricing cap"
    ],
    "correct": 1,
    "explanation": "EC2NodeClass е AWS-specific конфигурация: (1) amiSelectorTerms — кой AMI да ползва (EKS optimized, custom), (2) role — IAM instance profile за EC2 node-а. Допълнително: subnetSelectorTerms, securityGroupSelectorTerms, userData, blockDeviceMappings."
  },
  {
    "id": "karp-020",
    "topic": "Karpenter",
    "type": "mcq",
    "difficulty": "easy",
    "question": "Как Karpenter 'вижда' pending pods, за да реши дали да провизионира нов node?",
    "options": [
      "Периодично poll-ва K8s API на всеки 30 секунди",
      "Чрез CloudWatch metrics за cluster utilization",
      "EC2 Auto Scaling изпраща event към Karpenter",
      "Watch-ва K8s API за Pod events — реагира в real-time когато pod получи Unschedulable condition от scheduler-а"
    ],
    "correct": 3,
    "explanation": "Karpenter използва K8s watch mechanism — subscribe-ва за Pod events. Когато scheduler маркира pod като Unschedulable (nominated node = None), Karpenter event handler веднага се задейства. Затова response time е секунди, не минути."
  },
  {
    "id": "helm-007",
    "topic": "Helm",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Helm hook 'pre-upgrade' се изпълнява кога?",
    "options": [
      "Преди ресурсите на upgrade-а да бъдат приложени към cluster-а — типично за database migrations",
      "Преди helm install на нов chart",
      "Преди helm repo update",
      "Когато upgrade fail-не — cleanup hook"
    ],
    "correct": 0,
    "explanation": "Helm hooks са Jobs/Pods с annotation helm.sh/hook: pre-upgrade. Изпълняват се преди основния upgrade. Типичен use case: database schema migration — мигрираш DB преди новия application код да се deploy-не. Ако hook fail-не, upgrade се отменя."
  },
  {
    "id": "helm-008",
    "topic": "Helm",
    "type": "fill_blank",
    "difficulty": "easy",
    "question": "helm test myapp изпълнява _____ дефинирани в chart-а с helm.sh/hook: test annotation.",
    "options": [
      "StatefulSets",
      "Kubernetes Jobs / Pods",
      "ConfigMaps с test scripts"
    ],
    "correct": 1,
    "explanation": "helm test spawn-ва Pods/Jobs с helm.sh/hook: test annotation. Те изпълняват smoke tests — например curl към service endpoint, database connection check. При success (exit 0) — test pass. Важно за post-deploy validation."
  },
  {
    "id": "helm-009",
    "topic": "Helm",
    "type": "manifest",
    "difficulty": "medium",
    "question": "Какво е задължително в Chart.yaml за валиден Helm 3 chart?",
    "code": "apiVersion: v2\nname: payment-service\ndescription: Payment microservice\ntype: application\nversion: 1.0.0\nappVersion: \"2.3.1\"",
    "options": [
      "apiVersion, name, version — минималното изискване",
      "Всичките 6 полета са задължителни",
      "Само name и version са задължителни; apiVersion не е нужна",
      "description е задължителна за публикуване в OCI registry"
    ],
    "correct": 0,
    "explanation": "Helm 3 изисква: apiVersion (v2 за Helm 3), name, version (SemVer на chart-а). appVersion е версията на application-а (информативна). description и type (application/library) са препоръчителни но не задължителни. version ≠ appVersion — chart може да е v1.5.0 при app v2.3.1."
  },
  {
    "id": "helm-010",
    "topic": "Helm",
    "type": "mcq",
    "difficulty": "medium",
    "question": "В templates/_helpers.tpl дефинираш named template. Как го извикваш в deployment.yaml?",
    "options": [
      "{{ import 'myapp.labels' }}",
      "{{ include \"myapp.labels\" . }}",
      "{{ template.render myapp.labels }}",
      "{{ .Values.labels }}"
    ],
    "correct": 1,
    "explanation": "include \"name\" . извиква named template и предава dot context (.). template \"name\" . прави същото но include позволява pipeline-ване (| indent 4). _helpers.tpl е convention — underscore prefix означава 'не рендерирай директно в K8s manifest'."
  },
  {
    "id": "helm-011",
    "topic": "Helm",
    "type": "diagnosis",
    "difficulty": "medium",
    "question": "helm upgrade дава: <code>Error: UPGRADE FAILED: cannot patch Deployment because it is invalid: spec.selector is immutable</code>. Какво е проблемът и как се fix-ва?",
    "options": [
      "Helm версията е несъвместима с K8s версията",
      "Промени се label selector на Deployment (immutable след creation). Fix: helm upgrade --force или ръчно изтрий Deployment и пусни upgrade",
      "values.yaml има syntax грешка в selector секцията",
      "Pod templates са locked след първи deploy"
    ],
    "correct": 1,
    "explanation": "K8s Deployment spec.selector е immutable след creation. Ако промениш matchLabels в chart upgrade, K8s отказва patch-а. --force кара Helm да delete + recreate (downtime!). По-безопасно: helm upgrade --cleanup-on-fail или blue-green deployment strategy."
  },
  {
    "id": "helm-012",
    "topic": "Helm",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Helm secrets management: как безопасно съхраняваш database password в Helm chart?",
    "options": [
      "Директно в values.yaml, commit-нат в Git",
      "Base64-encoded в values.yaml — достатъчно защитено",
      "Encrypted с helm-secrets plugin (SOPS/age) → commit-ваш encrypted файл; или External Secrets Operator pull-ва от AWS Secrets Manager/Vault",
      "В отделен secret.yaml с stringData field"
    ],
    "correct": 2,
    "explanation": "Plaintext/base64 в Git е security fail. Два валидни подхода: (1) helm-secrets + SOPS: encrypted values файл в Git, decrypt при deploy. (2) External Secrets Operator: K8s secret се попълва от AWS Secrets Manager/Vault при deploy. Helm chart reference-ва secret by name, не знае стойността."
  },
  {
    "id": "helm-013",
    "topic": "Helm",
    "type": "fill_blank",
    "difficulty": "easy",
    "question": "helm history myapp показва _____ на release-а.",
    "options": [
      "Git commit history за chart файловете",
      "Списък с revision-и — всеки upgrade/rollback е отделна revision с status и timestamp",
      "Само последните 3 deployment-а"
    ],
    "correct": 1,
    "explanation": "Helm пази history на всеки release в Secrets в namespace-а (helm.sh/release.v1). helm history myapp показва: REVISION, UPDATED, STATUS (deployed/failed/superseded), CHART, APP VERSION, DESCRIPTION. helm rollback myapp 3 връща до точна revision."
  },
  {
    "id": "helm-014",
    "topic": "Helm",
    "type": "mcq",
    "difficulty": "easy",
    "question": "helm lint ./mychart какво прави?",
    "options": [
      "Deploy-ва chart-а в test namespace и проверява дали pods стартират",
      "Сравнява chart-а с Helm registry за updates",
      "Валидира chart-а срещу Kubernetes API schema",
      "Статичен анализ на chart структурата — проверява YAML синтаксис, required fields в Chart.yaml, template syntax грешки"
    ],
    "correct": 3,
    "explanation": "helm lint е offline static analysis — не се свързва с K8s API. Проверява: Chart.yaml валидност, templates за syntax грешки, best practices. helm template + kubectl --dry-run=server прави по-задълбочена валидация срещу реален K8s API."
  },
  {
    "id": "helm-015",
    "topic": "Helm",
    "type": "true_false",
    "difficulty": "medium",
    "question": "ВЯРНО или ГРЕШНО: helm upgrade --atomic автоматично rollback-ва към предишната revision ако upgrade fail-не.",
    "options": [
      "Вярно",
      "Грешно"
    ],
    "correct": 0,
    "explanation": "Вярно. --atomic = --wait + автоматичен rollback при failure. Helm изчаква всички ресурси да станат Ready в рамките на timeout. Ако timeout-не или deployment fail-не, Helm автоматично rollback-ва към предишната revision. Удобно за CI/CD pipelines за self-healing deploys."
  },
  {
    "id": "helm-016",
    "topic": "Helm",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Helm lookup функцията позволява какво в templates?",
    "options": [
      "Query-ва live Kubernetes cluster за съществуващи ресурси — напр. вземи external IP от LoadBalancer Service",
      "Lookup-ва стойности от values.yaml по key path",
      "Lookup-ва Helm release history за предишни values",
      "Търси secrets в HashiCorp Vault по key"
    ],
    "correct": 0,
    "explanation": "lookup 'v1' 'Service' 'prod' 'payment-svc' query-ва live K8s API. Полезно за: взимане на external IP на съществуващ LB, проверка дали secret вече съществува, conditional template logic базирано на cluster state. Работи само при helm install/upgrade, не при helm template (offline)."
  },
  {
    "id": "helm-017",
    "topic": "Helm",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Как Helm 3 третира CRD-та в crds/ директорията по-различно от templates/?",
    "options": [
      "CRD-тата в crds/ се ignore-ват — трябва ги сложиш в templates/",
      "CRD-тата в crds/ се инсталират ПРЕДИ templates/ и никога не се upgrade-ват или delete-ват от Helm за безопасност",
      "CRD-тата се upgrade-ват при всеки helm upgrade автоматично",
      "crds/ директорията е за documentation, не за реални CRD файлове"
    ],
    "correct": 1,
    "explanation": "Helm 3 инсталира CRD-та от crds/ само при helm install (не upgrade). Никога не ги изтрива (helm uninstall не трие CRD-та — защита срещу data loss). За upgrade на CRDs трябва ръчна kubectl apply. Ако искаш managed CRD lifecycle — сложи ги в templates/ с --create-namespace logic."
  },
  {
    "id": "helm-018",
    "topic": "Helm",
    "type": "fill_blank",
    "difficulty": "medium",
    "question": "OCI registry поддръжка в Helm позволява да push-неш chart с командата helm push mychart-1.0.0.tgz _____ вместо да ползваш традиционен Helm repository.",
    "options": [
      "https://my-helm-repo.example.com",
      "oci://my-registry.example.com/charts",
      "docker://my-registry.example.com/charts"
    ],
    "correct": 1,
    "explanation": "OCI (Open Container Initiative) поддръжка е в Helm от v3.8. Charts се съхраняват като OCI artifacts в container registry-та (ECR, GCR, Harbor, GHCR). helm push, helm pull, helm install oci://... работят директно. Предимство: едно registry за images и charts."
  },
  {
    "id": "helm-019",
    "topic": "Helm",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Имаш parent chart с subchart 'redis'. Как override-ваш redis.image.tag от parent values.yaml?",
    "options": [
      "image.tag: latest (директно без prefix)",
      "subchart.redis.image.tag: '7.2'",
      "redis.image.tag: '7.2' — subchart values се namespace-ват по chart name в parent values.yaml",
      "Не може — subchart values не могат да се override-ват от parent"
    ],
    "correct": 2,
    "explanation": "В Helm parent/subchart отношение: parent values.yaml може да override-ва subchart values под namespace = subchart name. Ако subchart се казва 'redis' и има value 'image.tag', го override-ваш с redis.image.tag: '7.2' в parent values.yaml. Global values се достъпват с .Values.global.* и са видими за всички subcharts."
  },
  {
    "id": "helm-020",
    "topic": "Helm",
    "type": "ordering",
    "difficulty": "medium",
    "question": "Наредете приоритета на Helm values (от най-нисък към най-висок):",
    "items": [
      "--set key=value (command line)",
      "values.yaml в chart-а (default values)",
      "--values custom-values.yaml (файл)",
      "Subchart default values"
    ],
    "correct_order": [
      3,
      1,
      2,
      0
    ],
    "explanation": "Приоритет (нисък→висок): Subchart defaults → chart values.yaml → --values файл → --set. --set винаги печели. Практически: default values в chart-а, per-env overrides в отделни values files, emergency tweaks с --set. Никога не commit-вай secrets в никой от тях."
  },
  {
    "id": "flux-008",
    "topic": "Flux",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Flux Image Automation се грижи за какво?",
    "options": [
      "Автоматично изтегля container images при deploy",
      "Сканира images за vulnerabilities преди deploy",
      "Пресъздава ImagePullSecrets при изтичане",
      "Следи container registry за нови image tags, избира tag по policy, и автоматично commit-ва промяната обратно в Git repo"
    ],
    "correct": 3,
    "explanation": "Image Automation е 3-компонентна система: ImageRepository (следи registry), ImagePolicy (избира tag по semver/alphabetical/numerical правило), ImageUpdateAutomation (commit-ва новия tag в Git). Резултат: нов image → Flux открива → update Git → Flux apply-ва → cluster обновен. Пълен GitOps loop."
  },
  {
    "id": "flux-009",
    "topic": "Flux",
    "type": "fill_blank",
    "difficulty": "medium",
    "question": "OCIRepository source type в Flux позволява да sync-ваш manifests директно от _____ вместо от Git.",
    "options": [
      "S3 bucket",
      "OCI container registry (ECR, GCR, Harbor)",
      "Helm repository index"
    ],
    "correct": 1,
    "explanation": "OCIRepository е Flux source, аналогичен на GitRepository, но за OCI artifacts. Можеш да packaging-неш K8s manifests или Helm charts като OCI image и да ги deploy-ваш. Полезно за: air-gapped environments, унифициран artifact store (images + configs в едно registry)."
  },
  {
    "id": "flux-010",
    "topic": "Flux",
    "type": "mcq",
    "difficulty": "medium",
    "question": "flux bootstrap github --owner=myorg --repository=fleet-infra какво прави?",
    "options": [
      "Инсталира Flux controllers в cluster-а, създава Git repository (ако не съществува), commit-ва Flux component manifests в него, и setup-ва GitRepository + Kustomization за self-management",
      "Само инсталира Flux CLI на local machine",
      "Създава GitHub Actions workflow за Flux",
      "Само валидира GitHub credentials"
    ],
    "correct": 0,
    "explanation": "bootstrap е end-to-end setup: (1) Flux controllers в cluster (flux-system namespace), (2) Git repo с Flux manifests, (3) Flux watch-ва собствения си repo — self-managed/self-updated. Промени в Flux version → commit в repo → Flux upgrade-ва себе си. 'GitOps all the way down.'"
  },
  {
    "id": "flux-011",
    "topic": "Flux",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Flux Kustomization има healthChecks. Какво се случва ако health check fail-не след apply?",
    "options": [
      "Flux незабавно rollback-ва към предишния commit",
      "Kustomization влиза в Failed state, спира reconciliation на зависими Kustomizations (ако има dependsOn), и alert-ва чрез Notification controller",
      "Flux увеличава reconciliation interval и опитва по-рядко",
      "Health checks са informational — нямат ефект върху reconciliation"
    ],
    "correct": 1,
    "explanation": "Flux няма automatic rollback (за разлика от Helm --atomic). При health check failure: Kustomization status = Failed. dependsOn механизмът спира downstream Kustomizations. Notification controller може да изпрати alert в Slack/PagerDuty. Fix: оправи manifest в Git → Flux reconcile."
  },
  {
    "id": "flux-012",
    "topic": "Flux",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Основната разлика между Flux и ArgoCD е:",
    "options": [
      "Flux е по-стар и по-малко функционален от ArgoCD",
      "ArgoCD не поддържа Helm; Flux поддържа",
      "ArgoCD има богат UI с визуализация на resource tree; Flux е CLI-first без built-in UI, но е по-модуларен и Kubernetes-native (всичко е CRD). И двата правят GitOps.",
      "Flux работи само с GitHub; ArgoCD е agnostic"
    ],
    "correct": 2,
    "explanation": "И двата са CNCF graduated GitOps tools. ArgoCD: богат UI, application-centric model, built-in RBAC. Flux: operators/controllers model, по-добра Helm automation, Image Automation, no UI (ползваш kubectl или Weave GitOps). Изборът зависи от team preference и UI needs."
  },
  {
    "id": "flux-013",
    "topic": "Flux",
    "type": "true_false",
    "difficulty": "easy",
    "question": "ВЯРНО или ГРЕШНО: flux reconcile kustomization myapp --with-source принудително sync-ва без да чака следващия interval.",
    "options": [
      "Вярно",
      "Грешно"
    ],
    "correct": 0,
    "explanation": "Вярно. --with-source включва и source reconciliation (pull от Git). Без флага: reconcile Kustomization с вече cached source. С флага: първо pull от Git, после apply. Полезно при debug: 'току що push-нах commit, искам Flux да го apply сега.'"
  },
  {
    "id": "flux-014",
    "topic": "Flux",
    "type": "mcq",
    "difficulty": "medium",
    "question": "kubectl annotate gitrepository fleet-infra reconcile.fluxcd.io/requestedAt=$(date +%s) какво прави?",
    "options": [
      "Timestamp-ва последния commit за audit trail",
      "Suspend-ва GitRepository за maintenance",
      "Инвалидира Flux cache за source-а",
      "Trigger-ва immediate reconciliation чрез промяна на annotation стойността — Flux watch-ва тази annotation"
    ],
    "correct": 3,
    "explanation": "Flux controllers watch-ват requestedAt annotation. При промяна → immediate reconciliation loop. Еквивалент на flux reconcile source git fleet-infra. Полезно за automation scripts и webhooks."
  },
  {
    "id": "flux-015",
    "topic": "Flux",
    "type": "mcq",
    "difficulty": "hard",
    "question": "SOPS (Secrets OPerationS) интеграция с Flux позволява какво?",
    "options": [
      "Secrets се съхраняват encrypted в Git repo; Flux decrypt-ва с KMS/age key при apply — plaintext никога не влиза в Git",
      "Flux автоматично ротира secrets на всеки 30 дни",
      "Flux push-ва secrets в Kubernetes Secrets Store CSI",
      "SOPS е само за HashiCorp Vault integration"
    ],
    "correct": 0,
    "explanation": "SOPS + Flux: (1) Encrypting secrets с AWS KMS, GCP KMS, или age key. (2) Commit-ваш encrypted YAML. (3) Flux има достъп до decryption key (KMS role или age private key в Kubernetes Secret). (4) При apply, Flux decrypt-ва in-memory преди да създаде K8s Secret. Auditable, GitOps-compliant secret management."
  },
  {
    "id": "flux-016",
    "topic": "Flux",
    "type": "fill_blank",
    "difficulty": "medium",
    "question": "Flux PostBuild variable substitution позволява в Kustomization да ползваш _____ за inject-ване на runtime стойности като namespace или cluster name без да дублираш manifests.",
    "options": [
      "Helm --set команди",
      "spec.postBuild.substitute map в Kustomization CRD",
      "ConfigMap с environment variables"
    ],
    "correct": 1,
    "explanation": "PostBuild substitute: в Kustomization spec дефинираш substitute: {CLUSTER_NAME: production, REGION: eu-west-1}. В manifests ползваш ${CLUSTER_NAME}. Flux substituteFrom може и да чете от ConfigMap или Secret. Мощен за multi-cluster deployments от едно Git repo."
  },
  {
    "id": "flux-017",
    "topic": "Flux",
    "type": "mcq",
    "difficulty": "medium",
    "question": "flux suspend kustomization myapp какво постига?",
    "options": [
      "Изтрива всички K8s ресурси управлявани от Kustomization-а",
      "Спира reconciliation loop-а — Flux вече не sync-ва промени от Git за тази Kustomization, но съществуващите ресурси остават непокътнати",
      "Pause-ва всички pods в namespace-а",
      "Блокира нови commits в Git repo-то"
    ],
    "correct": 1,
    "explanation": "suspend: true в Kustomization (или чрез flux suspend) спира reconciliation. Ресурсите остават as-is. Полезно за: maintenance window (не искаш автоматичен sync по време на manual operation), debugging, emergency freeze. flux resume kustomization myapp след това."
  },
  {
    "id": "flux-018",
    "topic": "Flux",
    "type": "diagnosis",
    "difficulty": "hard",
    "question": "flux get kustomizations показва: NOT READY — Health check timeout. Как debug-ваш?",
    "options": [
      "Рестартирай flux controllers",
      "1) flux events --for Kustomization/myapp 2) kubectl get all -n target-namespace (кой ресурс не е Ready?) 3) kubectl describe <failing-resource> 4) Провери image pull, resource limits, configmap refs",
      "Увеличи healthCheck timeout в Kustomization spec",
      "flux reconcile --force ще оправи проблема"
    ],
    "correct": 1,
    "explanation": "Health check timeout = deployed но не healthy. Debug order: (1) flux events показва последните events, (2) namespace-ът — кой pod/deployment е NotReady, (3) describe failing resource за конкретната грешка. Чести причини: CrashLoopBackOff, ImagePullBackOff, PVC pending."
  },
  {
    "id": "flux-019",
    "topic": "Flux",
    "type": "true_false",
    "difficulty": "easy",
    "question": "ВЯРНО или ГРЕШНО: Flux Notification Controller може да изпрати alert в Slack при успешен или failed deployment.",
    "options": [
      "Вярно",
      "Грешно"
    ],
    "correct": 0,
    "explanation": "Вярно. Notification Controller се конфигурира с Provider (Slack webhook, PagerDuty, GitHub commit status) и Alert (кои events да trigger-ват notification). Можеш да alert-ваш за: Ready events (success), Failed events, Progressing (deploy started)."
  },
  {
    "id": "flux-020",
    "topic": "Flux",
    "type": "mcq",
    "difficulty": "medium",
    "question": "При multi-cluster setup с Flux, кой е препоръчителният pattern?",
    "options": [
      "Hub-and-spoke: management cluster с Flux управлява workload clusters чрез Kubeconfig secrets за remote apply",
      "Single Flux instance, multiple Git repos",
      "Отделен Flux installation в всеки cluster; всеки управлява само себе си",
      "ArgoCD ApplicationSets — Flux не поддържа multi-cluster"
    ],
    "correct": 2,
    "explanation": "Препоръчителният Flux pattern: отделен Flux в всеки cluster (GitOps agent), всеки sync-ва собствен path в Git repo (например clusters/production/, clusters/staging/). По-resilient — cluster failure не засяга другите. Hub-and-spoke е валиден при Cluster API management clusters."
  },
  {
    "id": "net-011",
    "topic": "Networking",
    "type": "mcq",
    "difficulty": "medium",
    "question": "CoreDNS в Kubernetes resolve-ва <code>payment-service.production.svc.cluster.local</code>. Какви са частите на това FQDN?",
    "options": [
      "service-name.cluster-name.svc.domain",
      "pod-name.deployment-name.namespace.domain",
      "service-name.region.availability-zone.domain",
      "service-name.namespace.svc.cluster-domain — payment-service=service, production=namespace, svc=service type, cluster.local=cluster domain"
    ],
    "correct": 3,
    "explanation": "K8s DNS FQDN формат: <service>.<namespace>.svc.<cluster-domain>. cluster.local е default cluster domain. Short forms работят от същия namespace: payment-service (само name), payment-service.production (cross-namespace). CoreDNS search path добавя суфикси автоматично."
  },
  {
    "id": "net-012",
    "topic": "Networking",
    "type": "diagnosis",
    "difficulty": "medium",
    "question": "Pod не може да resolve DNS имена. <code>nslookup kubernetes.default</code> fail-ва. Какво проверяваш първо?",
    "options": [
      "Network Policy блокира UDP порт 53",
      "1) CoreDNS pods running? (kubectl get pods -n kube-system) 2) CoreDNS ConfigMap за misconfig 3) Pod's /etc/resolv.conf — сочи ли към ClusterIP на CoreDNS? 4) Network Policy блокира UDP/53?",
      "kubectl exec в CoreDNS pod и рестартирай",
      "Провери AWS Route53 конфигурация"
    ],
    "correct": 1,
    "explanation": "DNS debug ladder: (1) CoreDNS pods healthy? Crash → не има DNS. (2) Pod resolv.conf — nameserver трябва да е ClusterIP на kube-dns Service (обикновено 10.96.0.10). (3) Network Policy UDP/53 egress. (4) CoreDNS ConfigMap Corefile — custom forward rules. kubectl exec pod -- nslookup kubernetes.default 10.96.0.10 за директен тест."
  },
  {
    "id": "net-013",
    "topic": "Networking",
    "type": "mcq",
    "difficulty": "easy",
    "question": "Каква е разликата между Service type ClusterIP и NodePort?",
    "options": [
      "ClusterIP: достъпен само в cluster-а на virtual IP. NodePort: expose-ва service на static port (30000-32767) на ВСЕКИ node's IP — достъпен от external мрежата",
      "ClusterIP е за external трафик; NodePort е за internal",
      "NodePort е deprecated от LoadBalancer",
      "ClusterIP поддържа UDP; NodePort само TCP"
    ],
    "correct": 0,
    "explanation": "ClusterIP = internal only, virtual IP виден само в cluster. NodePort = ClusterIP + port binding на всеки node. External client → NodeIP:NodePort → kube-proxy → pod. NodePort рядко се ползва в production (не е HA, лоша security). LoadBalancer надгражда NodePort с cloud LB."
  },
  {
    "id": "net-014",
    "topic": "Networking",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Ingress vs LoadBalancer Service — кога ползваш кое?",
    "options": [
      "LoadBalancer за HTTP, Ingress за TCP/UDP",
      "LoadBalancer Service: L4 (TCP/UDP), 1 cloud LB per service — скъпо при много services. Ingress: L7 (HTTP/HTTPS), 1 cloud LB за много services, path/host routing, TLS termination",
      "Ingress е deprecated — всичко трябва с LoadBalancer",
      "Те са еквивалентни — избираш на случаен принцип"
    ],
    "correct": 1,
    "explanation": "LoadBalancer = 1 AWS/GCP/Azure LB per Service → $$$ при 20 services. Ingress = 1 LB (NGINX/Kong/Traefik) → route по hostname/path към множество services. Ingress за HTTP/HTTPS workloads е standard. LoadBalancer директно за non-HTTP (TCP databases, WebSocket на dedicated port)."
  },
  {
    "id": "net-015",
    "topic": "Networking",
    "type": "manifest",
    "difficulty": "medium",
    "question": "Тази NetworkPolicy какво позволява?",
    "code": "apiVersion: networking.k8s.io/v1\nkind: NetworkPolicy\nmetadata:\n  name: allow-from-api\n  namespace: production\nspec:\n  podSelector:\n    matchLabels:\n      app: database\n  ingress:\n  - from:\n    - podSelector:\n        matchLabels:\n          app: api-service",
    "options": [
      "api-service може да достъпи database; всички останали са блокирани",
      "database може да достъпи api-service",
      "Всички pods в production namespace могат да достъпят database",
      "api-service е блокиран от database"
    ],
    "correct": 0,
    "explanation": "podSelector: database = тази политика се прилага за database pods. ingress from api-service = само pods с app=api-service могат да инициират connection КЪМ database. Всеки друг pod е blocked. egress от database не е ограничен (няма egress секция)."
  },
  {
    "id": "net-016",
    "topic": "Networking",
    "type": "fill_blank",
    "difficulty": "easy",
    "question": "TLS termination на Ingress ниво означава, че TLS се _____ при Ingress controller-а и трафикът към backend pods може да е plain HTTP (ако не е re-encrypted).",
    "options": [
      "инициира",
      "декриптира (terminate-ва)",
      "удвоява"
    ],
    "correct": 1,
    "explanation": "TLS termination: Ingress controller decrypt-ва TLS от client. Backend pods получават plain HTTP (или re-encrypted ако е конфигурирано HTTPS to backend). Предимство: сертификатът се управлява на едно място. Недостатък: трафикът в cluster-а е unencrypted (компенсираш с mTLS service mesh)."
  },
  {
    "id": "net-017",
    "topic": "Networking",
    "type": "mcq",
    "difficulty": "hard",
    "question": "ndots:5 в /etc/resolv.conf на pod означава какво и защо е важно за performance?",
    "options": [
      "Pod ще пробва максимум 5 DNS servers",
      "Кешира DNS отговори за 5 секунди",
      "Ако hostname-ът съдържа по-малко от 5 точки, resolver опитва ВСИЧКИ search domain суфикси преди да probe-не absolute name — причинява extra DNS lookups",
      "Ограничава recursion depth до 5 нива"
    ],
    "correct": 2,
    "explanation": "ndots:5 + search domains: при resolve на 'api.payment' (2 точки < 5), resolver опитва: api.payment.production.svc.cluster.local, api.payment.svc.cluster.local, api.payment.cluster.local, api.payment... — множество failed lookups преди absolute. За external domains (api.stripe.com) = 5 extra lookups. Fix: завършвай FQDN с точка api.stripe.com. или намали ndots."
  },
  {
    "id": "net-018",
    "topic": "Networking",
    "type": "mcq",
    "difficulty": "medium",
    "question": "HTTP/2 multiplexing решава кой HTTP/1.1 проблем?",
    "options": [
      "HTTP/1.1 не поддържа TLS; HTTP/2 изисква TLS",
      "HTTP/1.1 не поддържа compression; HTTP/2 добавя gzip",
      "HTTP/1.1 е stateful; HTTP/2 е stateless",
      "HTTP/1.1 head-of-line blocking: един бавен response блокира connection-а. HTTP/2 multiplexing: много requests/responses по един TCP connection паралелно — без блокиране"
    ],
    "correct": 3,
    "explanation": "HTTP/1.1 pipelining е теоретично — реално browsers отварят 6-8 паралелни connections за workaround. HTTP/2 streams: много logical streams в един TCP connection, всеки с приоритет. Без head-of-line blocking на application layer. Резултат: по-малко connections, по-бързо зареждане, по-малко overhead."
  },
  {
    "id": "net-019",
    "topic": "Networking",
    "type": "true_false",
    "difficulty": "medium",
    "question": "ВЯРНО или ГРЕШНО: Service mesh (като Linkerd) автоматично retry-ва failed gRPC requests, без промяна в application кода.",
    "options": [
      "Вярно",
      "Грешно"
    ],
    "correct": 0,
    "explanation": "Вярно. Linkerd има retry budgets — дефинираш колко % от requests могат да се retry-ват. Linkerd proxy прехваща failed requests (например gRPC status UNAVAILABLE) и retry-ва прозрачно за application-а. Ограничаваш с maxRetries за да не amplify-ваш load при cascading failures."
  },
  {
    "id": "net-020",
    "topic": "Networking",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Kong API Gateway rate limiting plugin блокира request-а. Какъв HTTP status код връща?",
    "options": [
      "429 Too Many Requests",
      "401 Unauthorized",
      "403 Forbidden",
      "503 Service Unavailable"
    ],
    "correct": 0,
    "explanation": "429 Too Many Requests е стандартният отговор за rate limiting (RFC 6585). Kong включва Retry-After header. Разлика: 401 = auth missing, 403 = auth OK но unauthorized, 429 = auth OK, authorized, но rate limit exceeded. Клиентите трябва да имплементират exponential backoff при 429."
  },
  {
    "id": "k8s-009",
    "topic": "K8s Core",
    "type": "mcq",
    "difficulty": "medium",
    "question": "HPA (Horizontal Pod Autoscaler) и VPA (Vertical Pod Autoscaler) — каква е ключовата разлика?",
    "options": [
      "HPA е за stateful apps; VPA е за stateless",
      "HPA scale-ва брой replicas при натоварване. VPA автоматично коригира resource requests/limits на pods (изисква pod restart). Не се препоръчват заедно с memory target.",
      "VPA е deprecated в K8s 1.28+",
      "HPA работи само с CPU; VPA само с memory"
    ],
    "correct": 1,
    "explanation": "HPA: scale out/in — повече/по-малко pod instances. VPA: right-size — коригира requests/limits (изисква pod restart за Apply mode). Кога кое: HPA за stateless, бурст трафик. VPA за batch jobs, apps с неизвестни resource нужди. Внимавай: HPA + VPA с overlapping metrics = conflict."
  },
  {
    "id": "k8s-010",
    "topic": "K8s Core",
    "type": "manifest",
    "difficulty": "hard",
    "question": "Какво прави тази PodDisruptionBudget конфигурация по време на node drain?",
    "code": "apiVersion: policy/v1\nkind: PodDisruptionBudget\nmetadata:\n  name: payment-pdb\nspec:\n  minAvailable: 2\n  selector:\n    matchLabels:\n      app: payment-service",
    "options": [
      "Максимум 2 pods могат да бъдат disrupted едновременно",
      "Минимум 2 pods от payment-service трябва да са Available по всяко време — drain ще чака ако eviction би оставил под 2 ready pods",
      "Payment-service pods не могат да се evict-ват изобщо",
      "PDB важи само за scheduled maintenance, не за node failures"
    ],
    "correct": 1,
    "explanation": "minAvailable: 2 = 'поне 2 pods винаги Ready.' При 3 replicas: kubectl drain може да evict-не 1 pod. При 2 replicas: drain ще се блокира (не може да evict-не нито един без да наруши PDB). maxUnavailable е алтернативата. PDB е критичен за zero-downtime maintenance."
  },
  {
    "id": "k8s-011",
    "topic": "K8s Core",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Каква е разликата между Role и ClusterRole в K8s RBAC?",
    "options": [
      "Role е за admin; ClusterRole е за regular users",
      "ClusterRole е deprecated — ползвай само Role",
      "Role е namespace-scoped — дава permissions само в един namespace. ClusterRole е cluster-wide — за non-namespaced ресурси (nodes, PV) или reusable cross-namespace permissions",
      "Role поддържа само get/list; ClusterRole поддържа всички verbs"
    ],
    "correct": 2,
    "explanation": "Role + RoleBinding = namespace-scoped. ClusterRole + ClusterRoleBinding = cluster-wide. Но ClusterRole + RoleBinding = ClusterRole permissions само в конкретен namespace (reuse на role definition). Типичен pattern: ClusterRole 'view' дефинира read permissions, RoleBinding го прилага в конкретен namespace."
  },
  {
    "id": "k8s-012",
    "topic": "K8s Core",
    "type": "mcq",
    "difficulty": "easy",
    "question": "ConfigMap vs Secret в Kubernetes — каква е основната разлика?",
    "options": [
      "ConfigMap е за strings; Secret е за binary данни",
      "Secrets се inject-ват само като env vars; ConfigMaps само като volume mounts",
      "ConfigMaps поддържат до 1MB; Secrets до 100KB",
      "ConfigMap съхранява non-sensitive config (plaintext). Secret съхранява sensitive data (base64-encoded, но НЕ encrypted by default — изисква Encryption at Rest конфигурация)"
    ],
    "correct": 3,
    "explanation": "Base64 в Secret е encoding, не encryption — всеки с kubectl get secret може да decode-не. За реална сигурност: (1) Encryption at Rest (EncryptionConfiguration в API server), (2) RBAC ограничение за secret access, (3) External Secrets от Vault/AWS SM. ConfigMap е за app config, feature flags, non-sensitive settings."
  },
  {
    "id": "k8s-013",
    "topic": "K8s Core",
    "type": "mcq",
    "difficulty": "medium",
    "question": "StatefulSet vs Deployment — кога задължително ползваш StatefulSet?",
    "options": [
      "При приложения с persistent storage PER POD, stable network identity (pod-0, pod-1), или ordered startup/shutdown — databases, Kafka, Zookeeper, Elasticsearch",
      "При всяко production deployment — StatefulSets са по-стабилни",
      "При повече от 10 replicas",
      "При cross-AZ deployments"
    ],
    "correct": 0,
    "explanation": "StatefulSet гарантира: (1) Stable pod names (redis-0, redis-1 — не random hash), (2) Ordered rolling update (pod-2 се update-ва след pod-1 е Ready), (3) PVC per pod (redis-0 винаги получава своя volume). Deployment pods са interchangeable — произволен pod може да изчезне и нов да го замени."
  },
  {
    "id": "k8s-014",
    "topic": "K8s Core",
    "type": "fill_blank",
    "difficulty": "easy",
    "question": "DaemonSet гарантира, че _____ на всеки node в cluster-а (или subset от nodes) върви точно по един pod.",
    "options": [
      "Deployment replica",
      "pod от дефинирания template",
      "Job instance"
    ],
    "correct": 1,
    "explanation": "DaemonSet = 'един pod на node'. При нов node — DaemonSet автоматично schedule-ва pod. При remove на node — pod-ът се изтрива. Типични use cases: log collectors (Fluent Bit), monitoring agents (node_exporter, Datadog agent), CNI plugins, kube-proxy."
  },
  {
    "id": "k8s-015",
    "topic": "K8s Core",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Каква е разликата между resource requests и resource limits в Pod spec?",
    "options": [
      "Requests и limits са едно и също — различен синтаксис",
      "Requests: гарантирано minimum за scheduling (scheduler ги ползва за bin-packing). Limits: максимум — при CPU exceed се throttle-ва, при memory exceed pod-ът се OOM kill-ва",
      "Limits са за production; requests са за development",
      "Requests се задават в Namespace; limits в Pod"
    ],
    "correct": 1,
    "explanation": "Requests = scheduler promise. Ако node има 4CPU free и pod иска 2CPU → schedule. Limits = kernel enforcement. CPU limit: cgroup throttle (pod работи по-бавно). Memory limit: OOM kill (pod се рестартира). Best practice: requests ≈ average usage; limits = peak + buffer. Без limits = noisy neighbor проблем."
  },
  {
    "id": "k8s-016",
    "topic": "K8s Core",
    "type": "true_false",
    "difficulty": "medium",
    "question": "ВЯРНО или ГРЕШНО: LimitRange в namespace автоматично задава default resource requests/limits на pods, които нямат дефинирани такива.",
    "options": [
      "Вярно",
      "Грешно"
    ],
    "correct": 0,
    "explanation": "Вярно. LimitRange admission controller се прилага при pod creation. Ако pod няма requests/limits — LimitRange ги инжектира автоматично. Също задава min/max constraints — pod с limits над max-а се reject-ва. Защита срещу unbounded containers в namespace."
  },
  {
    "id": "k8s-017",
    "topic": "K8s Core",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Mutating Admission Webhook vs Validating Admission Webhook — каква е разликата?",
    "options": [
      "Mutating е за CRDs; Validating е за core resources",
      "Validating се изпълнява преди Mutating в admission chain",
      "Mutating webhook може да промени (mutate) обекта преди persistence — inject sidecar, add labels. Validating webhook само одобрява или отхвърля — не може да модифицира",
      "И двата са еднакви — просто различни имена"
    ],
    "correct": 2,
    "explanation": "Admission flow: Mutating webhooks ПЪРВО (могат да промят), после Validating (само approve/reject). Примери: Mutating — Linkerd sidecar injection, Karpenter NodePool defaults. Validating — Kyverno policies (reject pods без required labels), OPA Gatekeeper. Редът е важен — mutating може да смени нещо, после validating проверява финалния резултат."
  },
  {
    "id": "k8s-018",
    "topic": "K8s Core",
    "type": "manifest",
    "difficulty": "medium",
    "question": "Какво прави тази CronJob конфигурация?",
    "code": "spec:\n  schedule: \"0 2 * * *\"\n  concurrencyPolicy: Forbid\n  successfulJobsHistoryLimit: 3\n  failedJobsHistoryLimit: 1",
    "options": [
      "Стартира job на всеки 2 минути, позволява concurrent runs",
      "Стартира job в 02:00 всеки ден; Forbid = нов run не стартира ако предишният още върви; пази история на 3 success + 1 failed jobs",
      "Стартира job в 2 сутринта само в събота",
      "Ограничава job-а до 2 паралелни pods"
    ],
    "correct": 1,
    "explanation": "0 2 * * * = cron за 02:00 всеки ден. concurrencyPolicy: Forbid = ако предишният Job не е завършил, новият се skip-ва (не се стартира). Алтернативи: Allow (паралелни runs) и Replace (kill стария, стартирай нов). History limits контролират колко Job обекти остават в cluster-а."
  },
  {
    "id": "k8s-019",
    "topic": "K8s Core",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Init containers в Pod spec се изпълняват кога и каква е основната им цел?",
    "options": [
      "Паралелно с main containers — за initialization логика",
      "При всеки restart на main container",
      "Само при първото стартиране на Pod, не при restart",
      "Последователно ПРЕДИ main containers стартират — трябва да завършат успешно (exit 0) иначе Pod остава в Init state. Цел: dependency checks, schema migrations, secret fetching"
    ],
    "correct": 3,
    "explanation": "Init containers са ordered setup стъпки. Всеки трябва exit 0 преди следващият да стартира. Примери: wait-for-database (nslookup/curl loop), git clone на config, kubectl apply на schema. Ако init container fail-ва → Pod остава в Init:Error → K8s restart-ва само init container, не main container."
  },
  {
    "id": "k8s-020",
    "topic": "K8s Core",
    "type": "ordering",
    "difficulty": "medium",
    "question": "Наредете фазите на Pod lifecycle:",
    "items": [
      "Running — поне един container работи",
      "Pending — Pod е приет от K8s, чака scheduling или image pull",
      "Succeeded/Failed — всички containers са завършили",
      "ContainerCreating — scheduled на node, image pull и container start"
    ],
    "correct_order": [
      1,
      3,
      0,
      2
    ],
    "explanation": "1) Pending: API accept-ва Pod, scheduler търси node. 2) ContainerCreating: scheduler е избрал node, kubelet pull-ва image и стартира containers. 3) Running: main process върви. 4) Succeeded (exit 0) или Failed (non-zero). OOMKilled → Failed → restart ако restartPolicy: Always."
  },
  {
    "id": "proto-005",
    "topic": "Protocols",
    "type": "mcq",
    "difficulty": "medium",
    "question": "DNS resolution: browser прави заявка за api.nexo.io. В какъв ред се проверяват caches?",
    "options": [
      "Browser cache → OS cache → /etc/hosts → Recursive resolver (ISP/Google 8.8.8.8) → Root nameservers → TLD (.io) → Authoritative nameserver за nexo.io",
      "DNS server директно — browser няма cache",
      "OS cache → Browser cache → DNS server",
      "Recursive resolver → Browser cache → OS cache"
    ],
    "correct": 0,
    "explanation": "DNS resolution е hierarchical cache lookup. Browser check first (chrome://net-internals/#dns). OS DNS cache second. /etc/hosts override-ва DNS entirely. Recursive resolver query-ва root → TLD → authoritative при cache miss. TTL контролира cache duration — нисък TTL = по-бързо propagation, повече DNS load."
  },
  {
    "id": "proto-006",
    "topic": "Protocols",
    "type": "mcq",
    "difficulty": "hard",
    "question": "TLS 1.3 handshake е по-бърз от TLS 1.2. Защо?",
    "options": [
      "TLS 1.3 ползва по-слаба криптография за скорост",
      "TLS 1.3 намалява handshake от 2 round-trips до 1 (1-RTT), и поддържа 0-RTT resumption за познати connections — не се изисква пълен handshake при reconnect",
      "TLS 1.3 не изисква certificate verification",
      "TLS 1.3 работи само по UDP (QUIC) — по-бърз transport"
    ],
    "correct": 1,
    "explanation": "TLS 1.2: 2-RTT handshake (ClientHello, ServerHello, Certificate, Key exchange, Finished). TLS 1.3: 1-RTT (съкратен handshake), 0-RTT за session resumption. Елиминира остарели cipher suites. Резултат: ~100-200ms по-малко latency при нова connection — значително при mobile/high-latency networks."
  },
  {
    "id": "proto-007",
    "topic": "Protocols",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Кои HTTP методи са idempotent (повтарянето дава същия резултат)?",
    "options": [
      "Само GET",
      "Всички HTTP методи са idempotent",
      "GET, PUT, DELETE, HEAD, OPTIONS — всички с изключение на POST и PATCH",
      "GET и POST"
    ],
    "correct": 2,
    "explanation": "Idempotent = N calls = 1 call резултат. GET: read, нищо не се променя. PUT: replace resource (same result if repeated). DELETE: first call deletes, subsequent return 404 (still idempotent — state е same). POST: creates new resource (not idempotent). PATCH: not idempotent by default (increment operations). Важно за retry логика."
  },
  {
    "id": "proto-008",
    "topic": "Protocols",
    "type": "diagnosis",
    "difficulty": "easy",
    "question": "API връща 502 Bad Gateway. Кой компонент обикновено е отговорен?",
    "options": [
      "Client-ът има bug в request-а",
      "Proxy/load balancer (Nginx, Kong, AWS ALB) не може да достигне до upstream backend — backend е down или connection refused",
      "DNS resolution fail-ва",
      "TLS сертификатът е изтекъл"
    ],
    "correct": 1,
    "explanation": "502 = proxy received invalid response (или no response) от upstream. Proxy е running, но backend не е. Debug: провери backend service health, pod status, network path proxy→backend. 503 = Service Unavailable (backend overloaded или down). 504 = Gateway Timeout (backend бавен, proxy timeout-ва)."
  },
  {
    "id": "proto-009",
    "topic": "Protocols",
    "type": "mcq",
    "difficulty": "medium",
    "question": "TCP 3-way handshake: SYN → SYN-ACK → ACK. Кога в K8s context може да видиш SYN timeouts?",
    "options": [
      "При висок CPU на application",
      "При висока memory usage",
      "При DNS cache miss",
      "При пълна connection queue на server (SYN flood / overload), iptables/Security Group блокира SYN пакети, или pod не listen-ва на порта"
    ],
    "correct": 3,
    "explanation": "SYN timeout = connection никога не се установява. Причини: (1) network блокира (SG, NetworkPolicy, firewall), (2) application не listen-ва на expected port (docker run -p грешен port?), (3) SYN backlog изчерпан (overloaded server queue). Диагностика: tcpdump в pod за SYN/RST packets, check pod port bindings."
  },
  {
    "id": "proto-010",
    "topic": "Protocols",
    "type": "true_false",
    "difficulty": "medium",
    "question": "ВЯРНО или ГРЕШНО: gRPC изисква HTTP/2, затова не работи зад всички reverse proxies и CDN-и без допълнителна конфигурация.",
    "options": [
      "Вярно",
      "Грешно"
    ],
    "correct": 0,
    "explanation": "Вярно. gRPC = HTTP/2 (задължително). Много proxies (Nginx с default config, AWS Classic ELB) не поддържат HTTP/2 end-to-end. AWS ALB поддържа gRPC от 2020. Nginx изисква grpc_pass директива. CDN-и рядко поддържат gRPC streaming. Затова gRPC е препоръчан за internal service-to-service, не за public API."
  },
  {
    "id": "proto-011",
    "topic": "Protocols",
    "type": "mcq",
    "difficulty": "medium",
    "question": "CORS (Cross-Origin Resource Sharing) — браузерът прави preflight OPTIONS заявка. Кога и защо?",
    "options": [
      "При cross-origin заявки с non-simple methods (PUT, DELETE, PATCH) или custom headers — браузерът пита сървъра 'Позволяваш ли тази заявка?' преди да я изпрати",
      "При всяка HTTPS заявка",
      "Само при API заявки от localhost",
      "При заявки над 1MB"
    ],
    "correct": 0,
    "explanation": "Simple requests (GET, POST с basic headers) нямат preflight. Non-simple (custom headers, PUT/DELETE) → браузерът изпраща OPTIONS → проверява Access-Control-Allow-Origin, Access-Control-Allow-Methods headers. Ако сървърът не отговори правилно → браузерът блокира основната заявка. CORS е BROWSER enforcement — curl/Postman нямат CORS."
  },
  {
    "id": "proto-012",
    "topic": "Protocols",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Circuit breaker pattern в микросервисна архитектура — какъв проблем решава?",
    "options": [
      "Ограничава броя concurrent connections",
      "Предотвратява cascading failures: ако downstream service fail-ва, circuit breaker 'отваря' и спира да изпраща заявки — дава back-end time to recover и не изчерпва connection pools на caller-а",
      "Балансира load между instances",
      "Криптира service-to-service трафик"
    ],
    "correct": 1,
    "explanation": "Без circuit breaker: payment-service fail-ва → api-gateway чака timeout × N concurrent requests → api-gateway изчерпва thread pool → api-gateway fail-ва. Cascade. С circuit breaker: след N failures, circuit opens → immediate fail-fast (503) без timeout wait → caller остава responsive → backend може да се recover-не."
  },
  {
    "id": "proto-013",
    "topic": "Protocols",
    "type": "fill_blank",
    "difficulty": "easy",
    "question": "Exponential backoff при retry означава, че wait time се _____ при всеки следващ retry (например: 1s, 2s, 4s, 8s, 16s).",
    "options": [
      "намалява",
      "удвоява (или умножава по фактор)",
      "остава постоянен"
    ],
    "correct": 1,
    "explanation": "Exponential backoff + jitter е стандартният retry pattern. Jitter добавя randomness (например ±20%) за да предотврати thundering herd — ако 1000 clients retry едновременно при fixed interval → DOS на recovering service. AWS SDK-та имат built-in exponential backoff."
  },
  {
    "id": "proto-014",
    "topic": "Protocols",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Server-Sent Events (SSE) vs WebSockets — кога предпочиташ SSE?",
    "options": [
      "SSE е по-добър за bidirectional real-time communication",
      "WebSockets са deprecated в полза на SSE",
      "SSE: unidirectional server→client push, works over plain HTTP/1.1, automatic reconnect built-in, simpler. WebSockets: bidirectional, requires upgrade protocol. SSE за: live feeds, notifications, dashboards. WS за: chat, collaborative editing.",
      "SSE изисква HTTP/2; WebSockets работят с HTTP/1.1"
    ],
    "correct": 2,
    "explanation": "SSE предимства: works through HTTP proxies/firewalls (port 80/443), automatic reconnection, event IDs за resume. Ограничение: server→client only (client трябва да прави отделни HTTP POST за server комуникация). WebSocket е по-подходящ за truly bidirectional (чат, online games, collaborative tools)."
  },
  {
    "id": "proto-015",
    "topic": "Protocols",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Кой load balancing алгоритъм е най-подходящ за services с variable response time?",
    "options": [
      "Round Robin — равномерно разпределение",
      "IP Hash — sticky sessions по IP",
      "Random — непредсказуемо разпределение",
      "Least Connections (или Least Response Time) — изпраща заявката към backend с най-малко активни connections (или най-бърз response time)"
    ],
    "correct": 3,
    "explanation": "Round Robin игнорира response time — бавен backend получава същия % заявки като бърз. Least Connections: умен — ако backend е бавен, натрупва connections и получава по-малко нови заявки автоматично. Linkerd ползва EWMA (Exponentially Weighted Moving Average) за още по-прецизен balancing."
  },
  {
    "id": "proto-016",
    "topic": "Protocols",
    "type": "true_false",
    "difficulty": "easy",
    "question": "ВЯРНО или ГРЕШНО: REST изисква JSON формат за request/response body.",
    "options": [
      "Вярно",
      "Грешно"
    ],
    "correct": 1,
    "explanation": "Грешно. REST е архитектурен стил (Representational State Transfer) — не дефинира формат. REST API може да използва JSON, XML, YAML, HTML, Protobuf, или друг формат. Клиентът указва предпочетения format чрез Accept header, сървърът чрез Content-Type. JSON е de-facto стандарт, но не задължителен."
  },
  {
    "id": "proto-017",
    "topic": "Protocols",
    "type": "mcq",
    "difficulty": "medium",
    "question": "GraphQL vs REST — кой проблем решава GraphQL?",
    "options": [
      "Over-fetching (REST връща повече данни от нужното) и under-fetching (trябват N+1 requests за свързани данни). GraphQL: клиентът указва ТОЧНО какви полета иска — един request, нито повече нито по-малко",
      "GraphQL е по-бърз заради бинарен протокол",
      "GraphQL замества REST напълно за всички use cases",
      "GraphQL не изисква schema — по-гъвкав"
    ],
    "correct": 0,
    "explanation": "REST: GET /user/123 → получаваш всичко. GET /user/123/posts → втора заявка. GraphQL: едно query за user + posts + коментари. Предимства: type safety, schema, self-documented API. Недостатъци: caching по-трудно (всичко е POST), complexity, N+1 problem server-side. Добър за: mobile apps (bandwidth), BFF (Backend for Frontend)."
  },
  {
    "id": "proto-018",
    "topic": "Protocols",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Healthcheck endpoints — каква е разликата между /health/live и /health/ready?",
    "options": [
      "Те са еднакви — просто конвенции без разлика",
      "Liveness (/live): 'Трябва ли да се рестартира процесът?' (deadlock, fatal error). Readiness (/ready): 'Готов ли е да получава трафик?' (DB connected, caches loaded). K8s ги ползва по различен начин.",
      "Liveness е за Kubernetes; Readiness е за Load Balancers",
      "Ready check е само при startup; Live check е постоянен"
    ],
    "correct": 1,
    "explanation": "K8s livenessProbe fail → restart pod (fix deadlocks). K8s readinessProbe fail → remove pod от Service endpoints (спира да получава трафик, но не се рестартира). startupProbe: дава grace period при бавен startup (не trigger-ва liveness преди app е started). Три различни проблема, три различни probes."
  },
  {
    "id": "proto-019",
    "topic": "Protocols",
    "type": "fill_blank",
    "difficulty": "medium",
    "question": "mTLS (mutual TLS) е различно от стандартен TLS по това, че _____ доказва своята идентичност с X.509 сертификат по време на handshake.",
    "options": [
      "само сървърът",
      "и клиентът, и сървърът",
      "само клиентът"
    ],
    "correct": 1,
    "explanation": "Standard TLS: само сървърът показва сертификат (клиентът verify-ва). mTLS: и сървърът, И клиентът показват сертификати — двупосочна аутентикация. Linkerd, Istio използват mTLS за service identity. Без mTLS — service A не може да е сигурен, че говори с легитимен service B (а не с malicious pod)."
  },
  {
    "id": "proto-020",
    "topic": "Protocols",
    "type": "mcq",
    "difficulty": "easy",
    "question": "HTTP 301 vs 302 redirect — каква е разликата?",
    "options": [
      "301 е за HTTP→HTTPS; 302 е за domain redirect",
      "302 е по-бърз от 301",
      "301 Moved Permanently: browsers и search engines cache-ват redirect-а — следващите заявки отиват директно. 302 Found (Temporary): не се cache-ва — следващата заявка пак проверява оригиналния URL",
      "301 е deprecated; използвай само 308"
    ],
    "correct": 2,
    "explanation": "301 = permanent. Search engine прехвърля SEO juice. Browser cache-ва — може да не провери оригинала никога повече. Ползвай за HTTP→HTTPS, domain migrations. 302 = temporary. Ползвай когато redirected URL може да се промени (maintenance page, A/B test). 307/308 са modern equivalents с method preservation."
  },
  {
    "id": "tf-006",
    "topic": "Terraform",
    "type": "mcq",
    "difficulty": "medium",
    "question": "terraform import aws_s3_bucket.main my-prod-bucket какво прави?",
    "options": [
      "Изтегля S3 bucket content в Terraform state",
      "Копира S3 bucket от prod в staging",
      "Генерира HCL код от съществуващия bucket",
      "Свързва вече съществуващ AWS ресурс с Terraform state без да го пресъздава — след това Terraform 'знае' за него и може да го управлява"
    ],
    "correct": 3,
    "explanation": "terraform import = 'адопти ресурс в state.' Ресурсът ТРЯБВА да съществува и в .tf код. Import само добавя в state — не генерира код. След import: terraform plan трябва да покаже 'no changes' (ако кодът пасва на реалността). Ако план показва changes → трябва да adjust-неш кода."
  },
  {
    "id": "tf-007",
    "topic": "Terraform",
    "type": "fill_blank",
    "difficulty": "easy",
    "question": "Remote state backend в AWS се конфигурира с S3 за storage и _____ за state locking.",
    "options": [
      "CloudWatch",
      "DynamoDB (единична таблица с LockID primary key)",
      "SQS queue"
    ],
    "correct": 1,
    "explanation": "S3 + DynamoDB = стандартният AWS Terraform backend. S3: versioned bucket за state файла (backup, history). DynamoDB: distributed lock — terraform apply записва lock entry, release при край. Ако Terraform crash-не без release → 'Error: state locked.' Fix: terraform force-unlock <lock-id>."
  },
  {
    "id": "tf-008",
    "topic": "Terraform",
    "type": "diagnosis",
    "difficulty": "medium",
    "question": "terraform apply дава: <code>Error: Error acquiring the state lock: ConditionalCheckFailedException</code>. Какво е причината и как се fix-ва?",
    "options": [
      "State файлът е corrupt — изтрий и пусни terraform init",
      "Друг terraform apply върви в момента ИЛИ предишен apply е crash-нал без release на lock. Fix: terraform force-unlock <lock-id> след проверка че наистина няма активен apply",
      "DynamoDB table не съществува — пусни terraform init",
      "AWS credentials са изтекли"
    ],
    "correct": 1,
    "explanation": "ConditionalCheckFailedException = DynamoDB lock е зает. Ако колегата ти apply-ва — изчакай. Ако е orphan lock от crash — terraform show lock ID, verify с AWS Console, после terraform force-unlock <id>. Никога не force-unlock без да си сигурен, че няма активен apply — risk от конкурентни промени и state corruption."
  },
  {
    "id": "tf-009",
    "topic": "Terraform",
    "type": "mcq",
    "difficulty": "medium",
    "question": "terraform data source в Terraform — за какво се използва?",
    "options": [
      "За четене на данни от external sources (AWS APIs, remote state) без да управляваш ресурса — напр. вземи AMI ID на latest EKS-optimized AMI",
      "За дефиниране на output values",
      "За съхраняване на sensitive variables",
      "За import на съществуващи ресурси"
    ],
    "correct": 0,
    "explanation": "Data source = read-only lookup. Примери: data.aws_ami.eks_optimized (latest AMI), data.aws_vpc.main (вземи VPC по tag), data.terraform_remote_state.network (read output от друг Terraform state). Не создава ресурси — само чете. Ключово за cross-state referencing."
  },
  {
    "id": "tf-010",
    "topic": "Terraform",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Кой е проблемът с count = length(var.environments) при управление на resources?",
    "options": [
      "count не може да работи с variables",
      "Ако премахнеш средния елемент от var.environments, Terraform пренарежда индексите → destroy + recreate на всички ресурси след него. for_each = map решава с named keys",
      "length() функцията не работи с list variables",
      "count не може да exceed 10"
    ],
    "correct": 1,
    "explanation": "var.environments = ['dev', 'staging', 'prod']. Ресурсите са: [0]=dev, [1]=staging, [2]=prod. Премахни 'staging': [0]=dev, [1]=prod. Terraform вижда 'index 1 changed' → destroy old + create new resource за 'prod'. Опасно! for_each с map: {'dev': ..., 'staging': ..., 'prod': ...} — remove 'staging' засяга САМО staging ресурса."
  },
  {
    "id": "tf-011",
    "topic": "Terraform",
    "type": "true_false",
    "difficulty": "medium",
    "question": "ВЯРНО или ГРЕШНО: terraform workspace select production управлява отделен state файл за production среда.",
    "options": [
      "Вярно",
      "Грешно"
    ],
    "correct": 0,
    "explanation": "Вярно. Workspaces = изолирани state files с един и същи код. terraform.tfstate.d/production/terraform.tfstate. Но внимавай: workspaces не са идеални за production isolation — един грешен terraform destroy -workspace=production изтрива production. По-добра практика: отделни directories + отделни state backends за critical environments."
  },
  {
    "id": "tf-012",
    "topic": "Terraform",
    "type": "mcq",
    "difficulty": "medium",
    "question": "lifecycle { ignore_changes = [tags] } в resource блок казва на Terraform какво?",
    "options": [
      "Изтривай ресурса ако tags се променят",
      "Tags не могат да се задават за този ресурс",
      "Игнорирай разлики в tags при plan/apply — не предлагай changes ако само tags са различни (useful за tags управлявани от AWS автоматично, като aws:eks:cluster-name)",
      "Прилагай changes само ако tags са различни"
    ],
    "correct": 2,
    "explanation": "ignore_changes предотвратява Terraform да 'поправя' атрибути, управлявани извън Terraform. Примери: tags добавени от AWS (eks:cluster, kubernetes.io/cluster/*), ASG desired_capacity (управлявана от autoscaler), last_modified timestamps. Без ignore_changes → постоянен drift на всеки plan."
  },
  {
    "id": "tf-013",
    "topic": "Terraform",
    "type": "fill_blank",
    "difficulty": "easy",
    "question": "sensitive = true на Terraform variable или output означава, че стойността _____.",
    "options": [
      "е encrypted в state файла",
      "е redacted в план output и logs (показва се като <sensitive>) но все пак се съхранява plaintext в state",
      "не може да се pass-не между modules"
    ],
    "correct": 1,
    "explanation": "sensitive = true скрива стойността от terminal output и log files — защита срещу accidental exposure. НО: state файлът съдържа стойността plaintext. Затова state файлът се encrypted (S3 server-side encryption) и достъпът се restrict-ва строго. Sensitive не = secure storage — само display protection."
  },
  {
    "id": "tf-014",
    "topic": "Terraform",
    "type": "mcq",
    "difficulty": "hard",
    "question": "terraform apply -target=aws_eks_cluster.main какво прави и кога трябва да се ползва?",
    "options": [
      "Стандартна практика — target-ирай всеки ресурс",
      "Валидира само конкретния ресурс",
      "Изтрива всички ресурси освен target-а",
      "Apply-ва само конкретния ресурс (и неговите dependencies). Emergency use само — нарушава dependency graph и може да остави state в inconsistent state"
    ],
    "correct": 3,
    "explanation": "-target е 'break glass' tool за emergencies — дебъгване на конкретен ресурс, unblocking stalled apply. НЕ за routine use — Terraform ясно казва 'For exceptional use only' в документацията. Проблем: може да apply-неш changes без да apply-неш dependents → inconsistent infrastructure."
  },
  {
    "id": "tf-015",
    "topic": "Terraform",
    "type": "mcq",
    "difficulty": "medium",
    "question": "moved блок в Terraform (>= 1.1) решава какъв проблем?",
    "options": [
      "Декларативно rename-ва ресурс в state без destroy+recreate — ако преименуваш aws_instance.old на aws_instance.new, moved блок предотвратява unnecessary replacement",
      "Мести state файла от local към remote backend",
      "Мести ресурс от един workspace в друг",
      "Import-ва ресурс от един AWS account в друг"
    ],
    "correct": 0,
    "explanation": "Без moved: rename resource в .tf → Terraform вижда 'delete old, create new' → downtime. С moved { from = aws_instance.old; to = aws_instance.new }: Terraform знае, че ресурсът е само renamed → no-op (нищо в AWS). Критично при refactoring — извличане в modules, rename за naming convention."
  },
  {
    "id": "tf-016",
    "topic": "Terraform",
    "type": "true_false",
    "difficulty": "easy",
    "question": "ВЯРНО или ГРЕШНО: terraform plan -out=tfplan.binary запазва plan в бинарен файл, и след това terraform apply tfplan.binary прилага ТОЧНО тази plan без нов план.",
    "options": [
      "Вярно",
      "Грешно"
    ],
    "correct": 0,
    "explanation": "Вярно. Стандартният CI/CD pattern: (1) terraform plan -out=plan.tfplan при PR → инспектирай. (2) terraform apply plan.tfplan при merge → apply ТОЧНО одобрения план, без нов refresh/plan. Гарантира, че apply-ваш точно това, което е review-нато — дори ако реалността се е променила между plan и apply."
  },
  {
    "id": "tf-017",
    "topic": "Terraform",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Terraform local values (locals {}) — каква е разликата от variables?",
    "options": [
      "Locals са за numbers; variables за strings",
      "Variables са input (от user/tfvars/env). Locals са computed intermediate values — expressions evaluated ВЪТРЕ в конфигурацията, не се override-ват отвън",
      "Locals могат да съдържат secrets; variables не",
      "Няма разлика — синоними"
    ],
    "correct": 1,
    "explanation": "locals { common_tags = merge(var.default_tags, {env: var.environment}) } — изчисляваш веднъж, ползваш навсякъде с local.common_tags. Предотвратява duplication. Variables са external interface (terraform apply -var или .tfvars). Locals са internal, не могат да се override-ват от outside."
  },
  {
    "id": "tf-018",
    "topic": "Terraform",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Terraform provider version constraints ~> 5.0 означава?",
    "options": [
      "Точно версия 5.0",
      "Всяка версия >= 5.0",
      "Пессимистичен constraint: >= 5.0 AND < 6.0 — позволява patch/minor updates но не major",
      "Само версии 5.x.x без minor updates (>= 5.0.0, < 5.1.0)"
    ],
    "correct": 2,
    "explanation": "~> е 'pessimistic constraint operator'. ~> 5.0 = >= 5.0, < 6.0 (позволява minor). ~> 5.0.1 = >= 5.0.1, < 5.1.0 (само patch). Препоръка: pin major version (~> 5.0) за providers — major версии имат breaking changes. .terraform.lock.hcl lock-ва точните versions за reproducible terraform init."
  },
  {
    "id": "tf-019",
    "topic": "Terraform",
    "type": "diagnosis",
    "difficulty": "medium",
    "question": "terraform plan показва: <code>-/+ aws_eks_node_group.workers (forces replacement)</code>. Какво означава -/+?",
    "options": [
      "Ресурсът се update-ва in-place",
      "Ресурсът ще се ИЗТРИЕ и пресъздаде (destroy + create). Промяната в атрибута не може да се приложи in-place — изисква нов resource. При node group = downtime ако не e managed rolling update",
      "Ресурсът е optional и може да се пропусне",
      "Terraform не е сигурен дали да create или delete"
    ],
    "correct": 1,
    "explanation": "-/+ в план = replace. + е create, - е destroy. Forced replacement означава атрибутът е 'Forces new resource' в AWS provider документацията — например смяна на AMI type, subnet. При EKS node group replace: AWS drain стари nodes, провизионира нови. Управлявано от AWS → не е downtime, но е disruption. Внимавай при production."
  },
  {
    "id": "tf-020",
    "topic": "Terraform",
    "type": "fill_blank",
    "difficulty": "medium",
    "question": "terraform output -raw db_password е полезно в CI/CD за _____.",
    "options": [
      "криптиране на sensitive outputs",
      "извличане на output стойност без quotes/newlines — директно в shell variable: DB_PASS=$(terraform output -raw db_password)",
      "показване на всички outputs наведнъж"
    ],
    "correct": 1,
    "explanation": "-raw = strip quotes и trailing newline. Без -raw: terraform output db_password → \"mypassword\" (с quotes). В bash: DB_PASS=$(terraform output -raw db_password) → DB_PASS=mypassword (без quotes). Критично при script-ване. Но: sensitive outputs изискват -json или explicit terraform output <name> за достъп."
  },
  {
    "id": "auth-008",
    "topic": "Auth",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Каква е разликата между OAuth2 и OIDC (OpenID Connect)?",
    "options": [
      "OIDC е по-стар от OAuth2",
      "OAuth2 ползва JWT; OIDC ползва opaque tokens",
      "Те са едно и също нещо с различни имена",
      "OAuth2 е за authorization; OIDC е за authentication и е изграден върху OAuth2 — добавя ID token (JWT) за user identity"
    ],
    "correct": 3,
    "explanation": "OAuth2 е authorization framework — 'дай достъп до мой ресурс на third-party app.' Не дефинира кой е user-ът. OIDC разширява OAuth2 с /userinfo endpoint и ID token (JWT) с user claims (sub, email, name). Google Login, GitHub SSO са OIDC. 'Login with Google' = OIDC. 'Allow app to read Gmail' = OAuth2."
  },
  {
    "id": "auth-009",
    "topic": "Auth",
    "type": "mcq",
    "difficulty": "hard",
    "question": "OAuth2 PKCE (Proof Key for Code Exchange) защо е задължителен за SPA и mobile apps?",
    "options": [
      "PKCE замества client_secret в public clients (SPA/mobile не могат да пазят secrets)",
      "PKCE е по-бърз от стандартния flow",
      "PKCE е задължителен само за mobile, не за SPA",
      "PKCE криптира authorization code"
    ],
    "correct": 0,
    "explanation": "SPA и mobile app не могат да пазят client_secret сигурно (кодът е в браузъра/device). PKCE: app генерира code_verifier (random string), hash-ва го като code_challenge, изпраща challenge при authorization request. При token exchange изпраща verifier. Auth server проверява hash. Дори authorization code да е intercepted — без verifier е безполезен."
  },
  {
    "id": "auth-010",
    "topic": "Auth",
    "type": "fill_blank",
    "difficulty": "easy",
    "question": "OAuth2 Client Credentials flow е подходящ за _____ authentication — без human user involvement.",
    "options": [
      "мобилни приложения",
      "machine-to-machine (M2M) / service-to-service",
      "social login (Google, GitHub)"
    ],
    "correct": 1,
    "explanation": "Client Credentials: service-A иска access token с client_id + client_secret директно от Auth Server (без user redirect). Типично за: microservices, batch jobs, CI/CD pipelines, APIs без user context. Нямаш refresh token — access token се иска наново при изтичане."
  },
  {
    "id": "auth-011",
    "topic": "Auth",
    "type": "mcq",
    "difficulty": "medium",
    "question": "JWT claim 'exp' vs 'iat' — каква е разликата?",
    "options": [
      "exp = encrypted at, iat = issued at",
      "exp = expiration time (unix timestamp след който token е невалиден). iat = issued at (кога е издаден). Сървърът проверява exp < now() за да реши дали token е валиден",
      "Двата са идентични — просто синоними",
      "exp е в секунди; iat е в milliseconds"
    ],
    "correct": 1,
    "explanation": "Стандартни JWT claims (RFC 7519): iss (issuer), sub (subject), aud (audience), exp (expiry unix timestamp), nbf (not before), iat (issued at), jti (JWT ID — unique token identifier за revocation). Всички са optional но exp е критичен за security — token без exp е вечен."
  },
  {
    "id": "auth-012",
    "topic": "Auth",
    "type": "diagnosis",
    "difficulty": "hard",
    "question": "Service A получава JWT от клиент и трябва да провери дали е валиден. Какви проверки трябва да направи?",
    "options": [
      "Само декодира payload и вярва на данните",
      "1) Верификация на signature с public key/secret 2) exp не е изтекъл 3) iss (issuer) е expected auth server 4) aud (audience) включва тази service 5) Опционално: token не е в revocation list",
      "Само проверява дали exp не е изтекъл",
      "Изпраща token към Auth Server за validation при всяка заявка"
    ],
    "correct": 1,
    "explanation": "JWT verification checklist: (1) Signature — без valid signature token е forgeable. (2) exp — изтекъл token = unauthorized. (3) iss — не вярвай на token от unexpected issuer. (4) aud — token може да е валиден за друг service, не за теб. (5) Revocation check е скъп (DB lookup) — компромис между security и performance."
  },
  {
    "id": "auth-013",
    "topic": "Auth",
    "type": "true_false",
    "difficulty": "medium",
    "question": "ВЯРНО или ГРЕШНО: HTTP-only cookie е по-сигурен начин за съхранение на auth token в браузъра, защото JavaScript не може да го прочете.",
    "options": [
      "Вярно",
      "Грешно"
    ],
    "correct": 0,
    "explanation": "Вярно. HTTP-only cookie: недостъпен за document.cookie или JavaScript → защитен срещу XSS attack. localStorage/sessionStorage са достъпни от JS → XSS може да открадне token. Tradeoff: cookies са vulnerable на CSRF (Secure + SameSite=Strict/Lax mitigation). Best practice: HTTP-only Secure SameSite=Lax cookie за session token."
  },
  {
    "id": "auth-014",
    "topic": "Auth",
    "type": "mcq",
    "difficulty": "medium",
    "question": "API Key authentication — каква е слабостта спрямо JWT?",
    "options": [
      "API Keys не се поддържат от REST APIs",
      "JWT е по-бавен от API Key",
      "API Key е static, long-lived secret — ако leaked, valid до revocation. Без built-in expiry, audience, scope. JWT е short-lived, verifiable без DB lookup, contains claims",
      "API Keys не могат да се revoke-ват"
    ],
    "correct": 2,
    "explanation": "API Keys са прости и работят, но: (1) static = дълго exposure window при leak, (2) без built-in expiry (трябва manual rotation), (3) granularity — обикновено дава full access или нищо, (4) revocation изисква server-side lookup. Подходящи за: server-to-server, CI/CD, simple integrations. JWTs за: user sessions, fine-grained permissions."
  },
  {
    "id": "auth-015",
    "topic": "Auth",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Zero-trust security model в K8s контекст — какви слоеве имплементира?",
    "options": [
      "Само HTTPS навсякъде",
      "Само firewall rules на VPC ниво",
      "Zero-trust изисква external identity provider само",
      "Множество overlapping слоя: mTLS между services (Linkerd/Istio), NetworkPolicy за network segmentation, RBAC за K8s API access, Pod Security Standards, short-lived credentials (IRSA), Admission Controllers за policy enforcement"
    ],
    "correct": 3,
    "explanation": "Zero-trust = 'never trust, always verify' на ВСЕКИ слой. В K8s: (1) Network: NetworkPolicy default-deny + mTLS за east-west. (2) Identity: IRSA/Pod Identity за AWS resources. (3) K8s API: RBAC с least privilege. (4) Workload: PSS restricted + non-root containers. (5) Secrets: External Secrets от Vault/KMS. Нито един слой сам по себе си е достатъчен."
  },
  {
    "id": "auth-016",
    "topic": "Auth",
    "type": "fill_blank",
    "difficulty": "medium",
    "question": "Secret rotation best practice: credentials трябва да са _____ — приложението не hard-code-ва тях и може да получи нови без restart.",
    "options": [
      "base64-encoded в ConfigMap",
      "externally managed и dynamic — pull-нати от Vault/AWS Secrets Manager при startup или чрез sidecar с auto-renewal",
      "съхранявани в Git с encryption"
    ],
    "correct": 1,
    "explanation": "Dynamic secrets (Vault lease model): credential живее X минути, Vault auto-rotate-ва. Application SDK обновява credential преди изтичане без restart. Минимален blast radius при leak — credential expires soon anyway. Vault Database Secrets Engine: генерира temporary DB credentials per-request."
  },
  {
    "id": "auth-017",
    "topic": "Auth",
    "type": "mcq",
    "difficulty": "medium",
    "question": "K8s Service Account token projection (projected volumes) — как се различава от legacy auto-mounted service account token?",
    "options": [
      "Projected tokens са audience-bound, time-limited (default 1h, auto-renewed от kubelet), и не са stored в Secrets. Legacy tokens са long-lived, unbounded, stored in Secrets — security risk",
      "Projected tokens са по-дълги от legacy tokens",
      "Legacy tokens са по-сигурни — encrypted in etcd",
      "Разлика няма — просто различен синтаксис в Pod spec"
    ],
    "correct": 0,
    "explanation": "Legacy SA tokens (K8s < 1.21): вечни, stored в Secret, автоматично mount-нати. Security nightmare. Projected SA tokens (bound tokens): (1) audience specific (само за K8s API), (2) time-limited (kubelet renew-ва преди expire), (3) не са в Secret обект. IRSA/Pod Identity ползват projected tokens."
  },
  {
    "id": "auth-018",
    "topic": "Auth",
    "type": "true_false",
    "difficulty": "easy",
    "question": "ВЯРНО или ГРЕШНО: RBAC 'least privilege' означава да дадеш на всеки service само permissions-те, от които реално се нуждае — нищо повече.",
    "options": [
      "Вярно",
      "Грешно"
    ],
    "correct": 0,
    "explanation": "Вярно. Least privilege е core security principle. В K8s: payment-service има Role с permissions само за четене на Secrets в production namespace — не cluster-admin. Ако payment-service е компрометиран → attacker получава само тези permissions. Cluster-admin за всичко = 'blast radius = entire cluster.'"
  },
  {
    "id": "auth-019",
    "topic": "Auth",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Token introspection (OAuth2 RFC 7662) — кога е необходима спрямо local JWT verification?",
    "options": [
      "Винаги — local verification е несигурна",
      "При opaque tokens (не JWT) или когато трябва real-time revocation check — local JWT verify не знае дали token е revoke-нат преди exp",
      "Само за mobile applications",
      "Token introspection е deprecated"
    ],
    "correct": 1,
    "explanation": "Local JWT verify: бързо, без network call, но токенът може да е revoke-нат (logout, security incident) и пак ще бъде приет до exp. Introspection: network call към Auth Server → always fresh status, но adds latency + Auth Server dependency. Компромис: short JWT TTL (5-15 min) + local verify за performance, без real-time revocation."
  },
  {
    "id": "auth-020",
    "topic": "Auth",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Защо не трябва да слагаш user password hash в JWT payload?",
    "options": [
      "Паролата е твърде дълга за JWT",
      "JWT не поддържа binary data (hash е binary)",
      "JWT payload е само Base64-encoded (видим от всеки). Дори hash, exposure позволява offline dictionary/brute-force attack. JWT трябва да съдържа само user identifier (sub) и permissions — никога credential data",
      "Password hashes expire твърде бързо за JWT"
    ],
    "correct": 2,
    "explanation": "JWT payload е public (Base64 decode). Никога: passwords (plain или hashed), credit card numbers, PII (освен ако JWE/encrypted), private keys, security questions. JWT е identity assertion, не secret store. Ако трябва sensitive data per-request — store server-side, reference само ID в JWT."
  },
  {
    "id": "docker-001",
    "topic": "Docker",
    "type": "mcq",
    "difficulty": "easy",
    "question": "Каква е основната разлика между Docker container и Virtual Machine?",
    "options": [
      "Containers са по-бавни от VM-и",
      "Container-ите не поддържат networking",
      "VM-ите не могат да run-ват Linux",
      "VM емулира пълен хардуер и има собствено ядро. Container споделя ядрото на host OS и използва namespaces/cgroups за изолация — по-лек, по-бърз старт, по-малко overhead"
    ],
    "correct": 3,
    "explanation": "VM: hypervisor → guest OS (2-3GB) → application. Boot: 30-60 сек. Container: host kernel → container process (50-100MB). Start: секунди. Containers са по-ефективни за density и startup, но по-слаба изолация (споделен kernel). VM-ите са по-силно изолирани — choice depends on security requirements."
  },
  {
    "id": "docker-002",
    "topic": "Docker",
    "type": "fill_blank",
    "difficulty": "easy",
    "question": "Docker image е _____ template за containers; container е running instance на image — аналогично на class vs object в ООП.",
    "options": [
      "mutable (може да се модифицира)",
      "immutable (read-only)",
      "encrypted"
    ],
    "correct": 1,
    "explanation": "Image е immutable. Никога не се модифицира след build. Ако искаш промяна — build нов image. Container добавя thin writable layer отгоре на image layers. При docker rm контейнерът и writable layer-ът се изтриват, image-ът остава. Затова 100 containers от един image не дублират image данните."
  },
  {
    "id": "docker-003",
    "topic": "Docker",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Docker OverlayFS copy-on-write — какъв performance проблем може да причини?",
    "options": [
      "Първото писане в голям файл от base image trigger-ва copy-up на ЦЕЛИЯ файл в writable layer — скъпа операция. Решение: log файлове и data на volumes, не в container filesystem",
      "OverlayFS не поддържа паралелни reads",
      "OverlayFS е бавен само на macOS",
      "copy-on-write причинява data corruption при crash"
    ],
    "correct": 0,
    "explanation": "OverlayFS copy-up: при write, файлът се копира от lower layer в upper (writable) layer, после се modify-ва. Ако файлът е 500MB — copy-up е 500MB I/O при първо писане. За databases, logs, ML model files: mount volume, не пиши в container layer. Containers са ephemeral — data трябва на volumes."
  },
  {
    "id": "docker-004",
    "topic": "Docker",
    "type": "manifest",
    "difficulty": "medium",
    "question": "Защо зависимостите се инсталират ПРЕДИ копиране на application кода?",
    "code": "FROM python:3.11-slim\nWORKDIR /app\nCOPY requirements.txt .\nRUN pip install -r requirements.txt\nCOPY . .\nCMD [\"python\", \"main.py\"]",
    "options": [
      "Защото pip install е бавен и трябва да е в началото",
      "Docker layer caching: ако само кодът се промени, pip install layer идва от cache (не се reinstall-ва). Ако редът е обратен — всяка промяна в кода инвалидира pip cache",
      "requirements.txt трябва да е в working directory",
      "CMD не може да работи ако кодът е преди dependencies"
    ],
    "correct": 1,
    "explanation": "Layer cache invalidation е sequential. Ако Layer N е changed — всички следващи layers (N+1, N+2...) се rebuild-ват. COPY requirements.txt → RUN pip install = бавен layer, рядко се сменя. COPY . . = бърз layer, чест. При code change: само последният layer се rebuild — pip install идва от cache."
  },
  {
    "id": "docker-005",
    "topic": "Docker",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Multi-stage build: защо финалният image е значително по-малък?",
    "options": [
      "Docker компресира финалния image автоматично",
      "Build stage (с compiler, source code, build tools) не влиза в final image — само compiled artifact се копира. Résultat: Production image = runtime + binary (не build chain)",
      "Multi-stage изтрива unnecessary layers автоматично",
      "Final stage не поддържа layers"
    ],
    "correct": 1,
    "explanation": "Пример: Go binary. Build stage: golang:1.21 (700MB) + source code. Final stage: alpine (5MB) + binary (10MB) = 15MB total. Без multi-stage: 720MB+ image. COPY --from=builder /app/binary /usr/local/bin/ копира само binary-то. Security bonus: no compiler, no source code в production image = намалена attack surface."
  },
  {
    "id": "docker-006",
    "topic": "Docker",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Container излиза незабавно след стартиране. Каква е най-вероятната причина?",
    "options": [
      "Container-ите могат да работят максимум 60 секунди",
      "Image не е pull-нат правилно",
      "Main process (PID 1) в container-а е приключил. Container живее докато PID 1 е жив. Ако CMD е background daemon без foreground process — container веднага exits",
      "Не е зададен EXPOSE порт"
    ],
    "correct": 2,
    "explanation": "Container lifecycle = PID 1 lifecycle. Ако CMD е 'nginx' — nginx трябва да стартира в foreground (nginx -g 'daemon off;'). Ако app стартира като background daemon и CMD exit-ва с 0 — container спира. Debug: docker logs <id>, docker run -it <image> /bin/sh за interactive investigation."
  },
  {
    "id": "docker-007",
    "topic": "Docker",
    "type": "fill_blank",
    "difficulty": "easy",
    "question": "docker run -p 8080:3000 означава: трафик на host порт _____ се redirect-ва към container порт 3000.",
    "options": [
      "3000",
      "8080",
      "80"
    ],
    "correct": 1,
    "explanation": "Синтаксис: -p host_port:container_port. 8080:3000 = external clients connect на host:8080 → Docker iptables DNAT → container:3000. Ако application слуша на 3000 вътре, expose-ваш като 8080 отвън. -p 127.0.0.1:8080:3000 = само localhost access (не от external)."
  },
  {
    "id": "docker-008",
    "topic": "Docker",
    "type": "diagnosis",
    "difficulty": "medium",
    "question": "Container A не може да достъпи Container B по hostname. curl B дава 'Name not resolved'. Каква е причината?",
    "options": [
      "Container B няма expose-нат порт",
      "Containers са на различни networks (или на default bridge без custom network). DNS resolution по service name работи само на custom bridge networks, не на default bridge",
      "DNS е изключен в Docker Desktop",
      "Container B трябва да е started преди Container A"
    ],
    "correct": 1,
    "explanation": "Default bridge: containers комуникират по IP, но не по name (без embedded DNS). Custom bridge: Docker embedded DNS (127.0.0.11) resolve-ва container names. Docker Compose автоматично създава custom network — затова в Compose service names работят като hostnames. Fix: docker network create mynet + --network mynet за двата containers."
  },
  {
    "id": "docker-009",
    "topic": "Docker",
    "type": "mcq",
    "difficulty": "medium",
    "question": "docker volume vs bind mount — кога предпочиташ bind mount в development?",
    "options": [
      "Bind mounts са по-бързи в production",
      "Bind mounts работят само на Linux",
      "Named volumes не поддържат file watching",
      "Bind mount за development: mount host source code в container → code changes се виждат незабавно без rebuild. Named volume за production data: managed от Docker, portable, без permission issues"
    ],
    "correct": 3,
    "explanation": "Development workflow: docker run -v $(pwd)/src:/app/src → hot reload без image rebuild. Production: named volumes за persistent data (DB, uploads) — portable между host restarts, backup-able с docker volume. Bind mount permission issues: UID/GID mismatch между host user и container process → chown в entrypoint или --user flag."
  },
  {
    "id": "docker-010",
    "topic": "Docker",
    "type": "mcq",
    "difficulty": "easy",
    "question": "Docker exit code 137 означава?",
    "options": [
      "OOM Kill — container е exceed-нал memory limit и kernel е kill-нал процеса (SIGKILL=9, 128+9=137)",
      "Application грешка (generic error)",
      "Command not found",
      "Permission denied"
    ],
    "correct": 0,
    "explanation": "Docker exit codes: 0=success, 1=app error, 126=permission denied (binary not executable), 127=command not found, 137=OOM kill (128+SIGKILL), 143=graceful shutdown (128+SIGTERM). 137 = memory limit exceeded. Fix: увеличи memory limit, или fix memory leak. Check: docker inspect --format='{{.State.OOMKilled}}' <container>."
  },
  {
    "id": "docker-011",
    "topic": "Docker",
    "type": "manifest",
    "difficulty": "medium",
    "question": "Какво прави ENTRYPOINT vs CMD разграничението в Dockerfile?",
    "code": "ENTRYPOINT [\"nginx\"]\nCMD [\"-g\", \"daemon off;\"]",
    "options": [
      "ENTRYPOINT и CMD са взаимозаменяеми",
      "ENTRYPOINT е executable, CMD е default arguments. docker run myimage -c /etc/nginx.conf ще замени CMD аргументите, но ENTRYPOINT (nginx) остава",
      "CMD се изпълнява преди ENTRYPOINT",
      "ENTRYPOINT не може да се override-ва"
    ],
    "correct": 1,
    "explanation": "ENTRYPOINT е 'командата' — не се replace-ва при docker run args. CMD е 'default arguments' — замества се при docker run <image> <args>. docker run myimage -c /etc/nginx/custom.conf → nginx -c /etc/nginx/custom.conf. Само CMD: docker run <image> /bin/sh ще replace-ва цялото CMD. Pattern: ENTRYPOINT за binary, CMD за default flags."
  },
  {
    "id": "docker-012",
    "topic": "Docker",
    "type": "mcq",
    "difficulty": "medium",
    "question": "docker compose depends_on с condition: service_healthy — каква е разликата от без condition?",
    "options": [
      "Няма разлика — depends_on винаги чака healthy",
      "Без condition: Compose чака само container да е started (process running). С service_healthy: Compose чака healthcheck да pass-не (application ready). Critical за DB dependencies — postgres container може да е started но DB не е initialized",
      "service_healthy е deprecated в Compose v3",
      "Работи само с official Docker images"
    ],
    "correct": 1,
    "explanation": "depends_on без condition = start ordering, не readiness. PostgreSQL може да е 'running' (PID 1 жив) но database-ът още initializ-ва (10-15 сек). Ако web app connect-ва веднага → ConnectionRefused. С healthcheck: test: [\"CMD-SHELL\", \"pg_isready\"], condition: service_healthy → Compose чака реален readiness."
  },
  {
    "id": "docker-013",
    "topic": "Docker",
    "type": "true_false",
    "difficulty": "medium",
    "question": "ВЯРНО или ГРЕШНО: В production, всеки container трябва да има memory limit, защото без него един container с memory leak може да изяде цялата RAM на host-а.",
    "options": [
      "Вярно",
      "Грешно"
    ],
    "correct": 0,
    "explanation": "Вярно. Без limits: container-ът compete-ва с HOST OS и другите containers за памет. OOM killer може да убие критични host процеси. В K8s — абсолютно задължително (иначе noisy neighbor). Docker: --memory=512m. K8s: resources.limits.memory: 512Mi. Sizing: observe actual usage × 1.5-2 за headroom."
  },
  {
    "id": "docker-014",
    "topic": "Docker",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Защо трябва да добавиш USER nonroot в Dockerfile?",
    "options": [
      "За да могат containers да слушат на порт 80",
      "Docker изисква non-root за performance",
      "Root в container, при kernel vulnerability, може да escape-не container isolation и да получи root на host. Non-root user ограничава blast radius при container compromise",
      "Root containers не могат да mount-ват volumes"
    ],
    "correct": 2,
    "explanation": "Container breakout attacks използват kernel vulnerabilities. Root в container = UID 0. Ако attack-ер escape-не → root на host. Non-root user: дори при escape → ограничени host permissions. Best practice: RUN useradd -r -s /bin/false appuser, USER appuser. Потенциален проблем: app пише в директории owned от root → fix permissions в Dockerfile."
  },
  {
    "id": "docker-015",
    "topic": "Docker",
    "type": "mcq",
    "difficulty": "easy",
    "question": "docker system prune -a какво прави?",
    "options": [
      "Изтрива само stopped containers",
      "Рестартира Docker daemon",
      "Изтрива само log файлове",
      "Изтрива: stopped containers, dangling images, unused networks, unused volumes (с --volumes флаг). С -a: и unused images (не само dangling). Опасно ако имаш valuable unused images!"
    ],
    "correct": 3,
    "explanation": "docker system df за да видиш usage преди prune. Безопасен cleanup: docker container prune (stopped containers), docker image prune (само dangling). docker system prune -a е агресивен — изтрива ВСИЧКИ unused images включително тези, от които нямаш running container. Може да trigger-не full re-pull при следващ run."
  },
  {
    "id": "docker-016",
    "topic": "Docker",
    "type": "diagnosis",
    "difficulty": "medium",
    "question": "Container е healthy но application е unreachable. Каква е debug последователността?",
    "options": [
      "Рестартирай container-а",
      "1) docker exec <c> ss -tlnp — на кой порт слуша app? 2) Слуша ли на 0.0.0.0 или 127.0.0.1? 3) docker port <c> — правилен ли е port mapping? 4) docker exec curl localhost:<port> — работи ли от вътре?",
      "Провери DNS resolution",
      "Увеличи memory limit"
    ],
    "correct": 1,
    "explanation": "Healthcheck може да е lightweight endpoint (/ returns 200) докато main endpoints са down. ss -tlnp показва реалните listen sockets. 127.0.0.1:8080 = достъпен само от вътре в container. 0.0.0.0:8080 = достъпен от навсякъде. curl от вътре (docker exec) изолира проблема от port mapping."
  },
  {
    "id": "docker-017",
    "topic": "Docker",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Docker socket /var/run/docker.sock mount в container — защо е сериозен security risk?",
    "options": [
      "Достъп до Docker socket = root-equivalent на host. Container с socket mount може да стартира privileged containers, mount host filesystem, и на практика да escape-не изолацията напълно",
      "Може да cause file corruption",
      "Само ако е mounted read-write, read-only е безопасен",
      "Рискът е само при CI/CD containers, не production"
    ],
    "correct": 0,
    "explanation": "docker.sock = API за Docker daemon = root access. Container с socket mount може: docker run --privileged --pid=host attack-image (full host takeover). CI runners с socket mount са особено рискови — malicious build script = host compromise. Алтернативи: Kaniko, BuildKit без socket, rootless Docker, Podman."
  },
  {
    "id": "docker-018",
    "topic": "Docker",
    "type": "fill_blank",
    "difficulty": "medium",
    "question": "Production Docker logging best practice: application трябва да пише в _____ вместо в log файлове, за да може Docker да ги capture-ва и forward-ва.",
    "options": [
      "файлове в /var/log/app/",
      "stdout и stderr",
      "сокет файл в /tmp/"
    ],
    "correct": 1,
    "explanation": "Docker captures stdout/stderr на PID 1 и ги прави достъпни чрез docker logs. Log drivers (json-file, fluentd, awslogs) forward-ват тези streams. Ако app пише в /app/logs/app.log → docker logs не вижда нищо → нужен е log shipper или volume mount за достъп. 12-factor app principle #11: logs as event streams."
  },
  {
    "id": "docker-019",
    "topic": "Docker",
    "type": "mcq",
    "difficulty": "medium",
    "question": "docker run --read-only flag какво прали и кога е полезен?",
    "options": [
      "Позволява само read операции към Docker registry",
      "Прави container filesystem read-only — processes не могат да пишат в container layers. Подобрява security (не могат да се inject-ват malicious files). Изисква explicit volume mounts за writable paths (tmp, logs)",
      "Предотвратява docker rm на container",
      "Само за development, не работи в production"
    ],
    "correct": 1,
    "explanation": "--read-only = immutable container filesystem. Attack-ер не може да install backdoor tools (wget, bash scripts) в container. App с --read-only трябва explicit tmpfs mounts за /tmp: --tmpfs /tmp:rw,noexec,nosuid,size=65536k. Потенциален issue: apps, които пишат кonfigурация в своята директория — трябва да се fix-нат."
  },
  {
    "id": "docker-020",
    "topic": "Docker",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Каква е разликата между docker stop и docker kill?",
    "options": [
      "Те са еднакви — само различни имена",
      "docker kill е за force remove; docker stop само pause-ва",
      "docker stop: изпраща SIGTERM (graceful shutdown, 10s timeout) после SIGKILL. docker kill: незабавен SIGKILL без grace period. Ползвай stop за production — дава на app шанс да finish requests и close connections",
      "docker stop работи само ако app handle-ва signals"
    ],
    "correct": 2,
    "explanation": "SIGTERM = 'моля, завърши работа'. Well-behaved apps handle-ват SIGTERM: finish current requests, close DB connections, flush buffers. SIGKILL = immediate termination (cannot be caught or ignored). docker stop -t 30 дава 30 секунди grace period. В K8s: terminationGracePeriodSeconds контролира SIGTERM timeout преди SIGKILL."
  },
  {
    "id": "jenkins-001",
    "topic": "Jenkins",
    "type": "mcq",
    "difficulty": "easy",
    "question": "Каква е разликата между Declarative и Scripted Pipeline в Jenkins?",
    "options": [
      "Declarative е за Java проекти; Scripted е за Python",
      "Scripted pipeline е deprecated от Jenkins 2.0",
      "Declarative не поддържа паралелни stages",
      "Declarative: структуриран синтаксис (pipeline { stages { } }), валидируем, препоръчан. Scripted: пълен Groovy код (node { }), по-гъвкав за complex logic, по-труден за четене"
    ],
    "correct": 3,
    "explanation": "Declarative = strict structure, IDE-friendly, easy to validate. Scripted = full Groovy flexibility. Default избор: Declarative. Когато имаш нужда от loops, dynamic stage generation, complex conditions → escape в script { } блок в Declarative, или пиши Scripted. Nexo вероятно има mix от двата."
  },
  {
    "id": "jenkins-002",
    "topic": "Jenkins",
    "type": "manifest",
    "difficulty": "medium",
    "question": "Какво прави post { always { cleanWs() } } в края на pipeline-а?",
    "code": "pipeline {\n  agent any\n  stages {\n    stage('Build') { steps { sh 'mvn package' } }\n  }\n  post {\n    always { cleanWs() }\n    failure { slackSend channel: '#alerts', message: \"FAILED: ${env.JOB_NAME}\" }\n  }\n}",
    "options": [
      "cleanWs() изтрива workspace само при успех",
      "always блокът се изпълнява независимо от резултата (success/failure/aborted). cleanWs() изчиства workspace директорията на agent-а след всеки build",
      "post блокът е незадължителен и се игнорира",
      "failure блокът се изпълнява преди always"
    ],
    "correct": 1,
    "explanation": "post execution order: always (винаги), changed (ако status е различен от предишен), fixed, regression, aborted, failure, success, unstable, unsuccessful, cleanup. always се изпълнява ПОСЛЕДЕН в post секцията (след specific conditions). cleanWs() предотвратява disk exhaustion на agent-и с много builds."
  },
  {
    "id": "jenkins-003",
    "topic": "Jenkins",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Jenkins Controller best practice: защо трябва да имаш 0 executors на Controller?",
    "options": [
      "Controller изпълнява builds → security risk (builds имат достъп до credentials store, job configs, plugin data). Builds трябва на изолирани agents. 0 executors = Controller само orchestrate-ва, не execute-ва",
      "Controller не може физически да изпълнява builds",
      "0 executors подобрява performance на UI",
      "Controller executors са deprecated"
    ],
    "correct": 0,
    "explanation": "Controller = brain (UI, job queue, credentials, plugins). Ако build runs на Controller → malicious build script може да чете /var/jenkins_home (credentials, SSH keys, tokens). Agents са ephemeral и изолирани. Best practice: Controller executors = 0 в Manage Jenkins → System → Executors."
  },
  {
    "id": "jenkins-004",
    "topic": "Jenkins",
    "type": "fill_blank",
    "difficulty": "easy",
    "question": "В Jenkins Declarative Pipeline, credentials се inject-ват чрез _____ в environment секцията, което ги маскира автоматично в build логовете.",
    "options": [
      "secrets()",
      "credentials()",
      "vault()"
    ],
    "correct": 1,
    "explanation": "environment { DB_PASS = credentials('prod-db-password') } — Jenkins inject-ва стойността и автоматично mask-ва в logs (показва се като ****). За username/password credential: Jenkins добавя _USR и _PSW суфикси автоматично. Никога: sh 'echo $MY_SECRET' — дори masked, избягвай printing credentials."
  },
  {
    "id": "jenkins-005",
    "topic": "Jenkins",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Kubernetes agent в Jenkins — какъв е основното предимство пред static agents?",
    "options": [
      "K8s agents са по-бързи от static agents",
      "Ephemeral pods: всеки build получава чист pod (без state leak между builds), автоматично scale (K8s provisioning на нови pods при load), no agent maintenance (pod се изтрива след build)",
      "K8s agents работят само с Java проекти",
      "Static agents са по-евтини от K8s agents"
    ],
    "correct": 1,
    "explanation": "Static agent: дълготраен VM → builds оставят state (temp files, caches, leftover processes). K8s pod agent: spawn за build, kill след края. Всеки build в изолирана среда. Scalability: при 50 паралелни builds → K8s provision-ва 50 pods автоматично. No capacity planning за peak load."
  },
  {
    "id": "jenkins-006",
    "topic": "Jenkins",
    "type": "manifest",
    "difficulty": "medium",
    "question": "Какво прави when { branch 'main' } в stage?",
    "code": "stage('Deploy to Production') {\n  when { branch 'main' }\n  steps {\n    sh './deploy.sh production'\n  }\n}",
    "options": [
      "Stage се изпълнява само ако build е стартиран от main branch",
      "Stage рестартира pipeline на main branch",
      "Stage се skip-ва само на main branch",
      "when изисква environment variable BRANCH=main"
    ],
    "correct": 0,
    "explanation": "when е conditional execution в Declarative Pipeline. branch 'main' = stage се изпълнява само при build на main branch. Ако build е от feature/my-feature → stage се пропуска. Комбинации: when { branch 'main'; environment name: 'DEPLOY', value: 'true' } (AND). when { anyOf { branch 'main'; branch 'release/*' } } (OR)."
  },
  {
    "id": "jenkins-007",
    "topic": "Jenkins",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Jenkins Shared Library — какъв проблем решава?",
    "options": [
      "Споделя artifacts между builds",
      "Позволява паралелни builds на един pipeline",
      "DRY принцип за Jenkinsfiles: общ код (build functions, notification helpers, deploy logic) се дефинира веднъж в отделен Git repo и се import-ва в множество Jenkinsfiles. Промяна в библиотеката се отразява навсякъде",
      "Shared Library е инструмент за secrets management"
    ],
    "correct": 2,
    "explanation": "Без Shared Library: copy-paste на един и същи код в 50 Jenkinsfile-а. Промяна → ръчен update на всеки. С Shared Library: vars/deploy.groovy дефинира deploy() function → всеки Jenkinsfile import-ва @Library('nexo-shared-lib') и вика deploy(). Version-контролирана, testable библиотека."
  },
  {
    "id": "jenkins-008",
    "topic": "Jenkins",
    "type": "mcq",
    "difficulty": "medium",
    "question": "input step в Jenkins pipeline — кога се използва?",
    "options": [
      "За четене на environment variables",
      "За interactive debugging на build грешки",
      "За четене на файлове от workspace",
      "Pause-ва pipeline и чака човешко одобрение преди да продължи — типично преди production deploy. Pipeline остава suspended, не консумира executor"
    ],
    "correct": 3,
    "explanation": "input { message 'Deploy to prod?'; ok 'Yes, ship it'; submitter 'release-team' } — pipeline чака approve от член на release-team group. При timeout (или reject) → pipeline fail-ва или abort-ва. Pipeline е suspended (не заема executor) докато чака. Важно: не слагай input вътре в node { } — ще блокира executor."
  },
  {
    "id": "jenkins-009",
    "topic": "Jenkins",
    "type": "manifest",
    "difficulty": "hard",
    "question": "Какво прави тази parallel секция?",
    "code": "stage('Test') {\n  parallel {\n    stage('Unit Tests') {\n      steps { sh 'mvn test -Dtest=Unit*' }\n    }\n    stage('Integration Tests') {\n      steps { sh 'mvn test -Dtest=Integration*' }\n    }\n    stage('Security Scan') {\n      steps { sh 'trivy image myapp:latest' }\n    }\n  }\n}",
    "options": [
      "Трите stages се изпълняват последователно",
      "Трите stages се изпълняват ПАРАЛЕЛНО на различни executors/agents — намалява total build time",
      "parallel изисква три отделни agents",
      "Security Scan се изпълнява само ако тестовете минат"
    ],
    "correct": 1,
    "explanation": "parallel намалява build time: sequential = sum(times), parallel = max(time). 3 stages по 5 минути: sequential = 15 мин, parallel = 5 мин. Изисква достатъчно executors. failFast: true опция — ако един fail-не, останалите се abort-ват. Полезно за: test suites, multi-platform builds, concurrent scanning."
  },
  {
    "id": "jenkins-010",
    "topic": "Jenkins",
    "type": "true_false",
    "difficulty": "medium",
    "question": "ВЯРНО или ГРЕШНО: Jenkins build triggers с pollSCM са по-добри от webhooks за production pipelines.",
    "options": [
      "Вярно",
      "Грешно"
    ],
    "correct": 1,
    "explanation": "Грешно. pollSCM = Jenkins periodic-но poll-ва Git (всяка минута/5 минути) → ненужен network traffic, latency (до poll interval) преди build стартира. Webhooks: Git изпраща event при push → immediate build trigger, без polling. pollSCM е fallback когато webhooks не могат да се конфигурират (firewall, legacy systems)."
  },
  {
    "id": "jenkins-011",
    "topic": "Jenkins",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Jenkins build е stuck в queue. Какви са причините?",
    "options": [
      "1) Няма свободни executors (всички agents са заети) 2) Нужният agent label не match-ва наличните agents 3) Agent е offline/disconnected 4) Build е waiting на input step",
      "Build queue е limit-ната до 10 builds",
      "Jenkins memory е пълна",
      "Build е в wrong time zone"
    ],
    "correct": 0,
    "explanation": "Queue debug: Jenkins UI → Build Queue section (лява колона). Причина е показана: 'Waiting for next available executor', 'No agents with label X', 'Agent Y is offline'. Fix: scale agents, провери label в pipeline vs agent config, reconnect offline agent. disableConcurrentBuilds() опция също cause-ва queue при concurrent triggers."
  },
  {
    "id": "jenkins-012",
    "topic": "Jenkins",
    "type": "fill_blank",
    "difficulty": "medium",
    "question": "Jenkins Configuration as Code (JCasC) plugin позволява да дефинираш цялата Jenkins конфигурация в _____ файл, commit-нат в Git.",
    "options": [
      "XML",
      "YAML",
      "JSON"
    ],
    "correct": 1,
    "explanation": "JCasC (jenkins.yaml): дефинира security realm, authorization, credentials, global tools, agent configs — всичко без да кликаш в UI. При restart Jenkins зарежда конфигурацията от файла. Критично за: reproducible Jenkins setup, disaster recovery, GitOps за Jenkins itself. Комбинира се с Dockerfile за fully-as-code Jenkins image."
  },
  {
    "id": "jenkins-013",
    "topic": "Jenkins",
    "type": "mcq",
    "difficulty": "hard",
    "question": "CPS (Continuation Passing Style) трансформация в Jenkins Pipeline — каква е практическата последица?",
    "options": [
      "Pipeline кодът се компилира преди изпълнение",
      "Groovy кодът в Pipeline се трансформира за serializable execution — позволява pipeline state да се persist при Jenkins restart. Но: не всички Groovy constructs са CPS-compatible (closures, non-serializable objects трябват @NonCPS annotation)",
      "CPS е само за Scripted pipelines, не Declarative",
      "CPS подобрява performance с 10x"
    ],
    "correct": 1,
    "explanation": "Jenkins трябва да може да pause/resume pipeline (при restart, при input step). За това, pipeline state е serializable. Проблем: стандартни Groovy closures, Java objects с non-serializable fields cause NotSerializableException. Fix: @NonCPS annotation за методи, които не трябва да са CPS-transformed. Практически: избягвай complex Groovy в pipeline steps."
  },
  {
    "id": "jenkins-014",
    "topic": "Jenkins",
    "type": "mcq",
    "difficulty": "medium",
    "question": "archiveArtifacts artifacts: 'target/*.jar' vs stash/unstash — кога кое се ползва?",
    "options": [
      "Те са еднакви — само различен синтаксис",
      "stash е за Docker images; archiveArtifacts е за JAR файлове",
      "archiveArtifacts: запазва artifacts в Jenkins за дълготрайно съхранение (downloadable от UI, между различни builds). stash/unstash: временно споделяне на файлове между stages в един и същи build (по-бързо, не persist-ва след build)",
      "archiveArtifacts работи само с S3 backend"
    ],
    "correct": 2,
    "explanation": "stash name: 'tests', includes: 'target/surefire-reports/**' → unstash 'tests' в следващ stage (различен agent). Без disk I/O overhead на persistent storage. archiveArtifacts: версиониран, downloadable, линкван към build. За production artifacts (JARs, binaries) ползвай artifact repository (Nexus, JFrog) вместо Jenkins storage."
  },
  {
    "id": "jenkins-015",
    "topic": "Jenkins",
    "type": "diagnosis",
    "difficulty": "medium",
    "question": "Jenkins pipeline fail-ва с: <code>org.jenkinsci.plugins.workflow.steps.FlowInterruptedException</code>. Каква е причината?",
    "options": [
      "Syntax грешка в Jenkinsfile",
      "Pipeline е abort-нат (timeout hit, manual abort, или upstream job abort-ва downstream). Не е build failure — е interruption",
      "Jenkins runner е crash-нал",
      "Git checkout е fail-нал"
    ],
    "correct": 1,
    "explanation": "FlowInterruptedException = pipeline е прекъснат, не fail-нал поради code грешка. Причини: (1) timeout(time: 30, unit: 'MINUTES') hit, (2) ръчен abort от UI, (3) parallel stage с failFast: true abort-ва останалите. Check build log за 'Timeout' или 'Aborted' message. В post секцията: aborted { } handler."
  },
  {
    "id": "jenkins-016",
    "topic": "Jenkins",
    "type": "true_false",
    "difficulty": "easy",
    "question": "ВЯРНО или ГРЕШНО: buildDiscarder(logRotator(numToKeepStr: '20')) в options секцията автоматично изтрива стари builds и спестява disk space.",
    "options": [
      "Вярно",
      "Грешно"
    ],
    "correct": 0,
    "explanation": "Вярно. Без retention policy Jenkins пази ВСИЧКИ builds forever → disk exhaustion. logRotator: numToKeepStr='20' (последните 20 builds), daysToKeepStr='30' (builds от последните 30 дни), artifactNumToKeepStr='5' (artifact retention). Critical за production Jenkins — без rotation, /var/jenkins_home расте неограничено."
  },
  {
    "id": "jenkins-017",
    "topic": "Jenkins",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Как Jenkins pipeline publish-ва резултати от unit tests (JUnit XML format)?",
    "options": [
      "Автоматично — Jenkins detect-ва XML файлове",
      "Само с JUnit plugin за Java проекти",
      "Чрез curl към Jenkins REST API",
      "junit 'target/surefire-reports/*.xml' в post { always { } } блока — parse-ва JUnit XML, показва test trends, маркира build като UNSTABLE при test failures"
    ],
    "correct": 3,
    "explanation": "junit step parse-ва standard JUnit XML (Surefire, pytest-junit, Jest, etc.). Показва: test count, failures, skipped, test trend graph. Build status: при test failures → UNSTABLE (жълто), не FAILED (червено) — builds continues, артефактите се archivират, но е clear signal за QA. always { } = report дори при build failure."
  },
  {
    "id": "jenkins-018",
    "topic": "Jenkins",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Multi-branch Pipeline в Jenkins — каква е основната полезност?",
    "options": [
      "Автоматично create-ва/delete-ва Jenkins jobs за всеки branch в Git repo — всеки branch има собствен build history, Jenkinsfile от самия branch (не shared конфигурация)",
      "Позволява един Jenkins job да build-ва multiple Docker images",
      "Multi-branch е само за GitHub, не за GitLab/Bitbucket",
      "Използва само за monorepos"
    ],
    "correct": 0,
    "explanation": "Multi-branch Pipeline: Jenkins scan-ва repo, find-ва branches с Jenkinsfile, create-ва job за всеки. feature/payment-v2 branch → автоматичен job. При merge/delete branch → job се archive-ва. Всеки branch може да има различен Jenkinsfile (или наследява). Стандартът за GitFlow workflows в enterprise."
  },
  {
    "id": "jenkins-019",
    "topic": "Jenkins",
    "type": "fill_blank",
    "difficulty": "medium",
    "question": "Jenkins pipeline timeout опция timeout(time: 30, unit: 'MINUTES') предотвратява _____ — ситуация, в която build виси безкрайно.",
    "options": [
      "memory leak в build процеса",
      "hung builds (замразени builds) — например infinitely waiting на external service или deadlock в тестове",
      "parallel stage conflicts"
    ],
    "correct": 1,
    "explanation": "Hung builds изяждат executors — всички executors заети с hung builds = нови builds не могат да стартират. timeout на pipeline ниво: цял pipeline не може да exceed. timeout на stage ниво: конкретен stage има собствен limit. При timeout: FlowInterruptedException, post { aborted { } } се изпълнява."
  },
  {
    "id": "jenkins-020",
    "topic": "Jenkins",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Jenkins versus GitHub Actions — кое е основното предимство на Jenkins за fintech/enterprise?",
    "options": [
      "Jenkins е по-бърз от GitHub Actions",
      "Jenkins: self-hosted, пълен контрол над execution environment, data не напуска VPC, custom plugin ecosystem, работи с legacy on-prem systems. GitHub Actions: managed (GitHab runs builds), simpler setup, но data exits corporate network",
      "GitHub Actions не поддържа Docker",
      "Jenkins поддържа повече programming languages"
    ],
    "correct": 1,
    "explanation": "Fintech изисква: данните (credentials, source code, artifacts) да не напускат controlled environment. Jenkins на own EC2/K8s = пълен контрол. GitHub Actions Hosted runners = builds на GitHub infrastructure. За regulated industries (banking, crypto) self-hosted е non-negotiable. Jenkins също е по-гъвкав за complex enterprise integrations (legacy SCM, artifact repos, approval workflows)."
  },
  {
    "id": "obs-001",
    "topic": "Observability",
    "type": "mcq",
    "difficulty": "easy",
    "question": "Observability vs Monitoring — каква е основната разлика?",
    "options": [
      "Observability е по-скъпо от Monitoring",
      "Monitoring е за infrastructure; Observability за applications",
      "Monitoring: следиш predefined метрики за known failure modes ('системата работи ли?'). Observability: способността да отговаряш на ПРОИЗВОЛНИ въпроси за системата ('защо се държи така?') — включва metrics + logs + traces",
      "Observability е само за distributed systems"
    ],
    "correct": 2,
    "explanation": "Monitoring = predefined dashboards за known problems. Observability = unknown unknowns — можеш да задаш въпрос, който не си очаквал. Пример: Monitoring alert 'latency > 500ms'. Observability: 'Защо само user X от EU региона на mobile device вижда бавни response за checkout с > 3 items?' — ad-hoc query върху traces + logs."
  },
  {
    "id": "obs-002",
    "topic": "Observability",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Трите стълба на observability са Metrics, Logs и Traces. Кога използваш кой?",
    "options": [
      "Всичките три са еднакво полезни за всеки сценарий",
      "Traces заместват logs напълно в modern systems",
      "Logs са само за compliance, не за debugging",
      "Metrics: aggregate behavior, alerts ('нещо е счупено'). Traces: латентност breakdown, кой service бави ('където се случи'). Logs: детайли за конкретно събитие ('точно какво гръмна'). Три стъпков debug: metrics → traces → logs"
    ],
    "correct": 3,
    "explanation": "Debug flow: (1) Alert — metrics показват error rate spike. (2) Trace — find-ваш бавния service (payment-service p99=8s). (3) Log — в payment-service в този timestamp намираш 'DB connection pool exhausted'. Metrics казват КОЛКО, traces КЪДЕ, logs ЗАЩО. Корелацията (trace_id в logs) затваря loop-а."
  },
  {
    "id": "obs-003",
    "topic": "Observability",
    "type": "fill_blank",
    "difficulty": "easy",
    "question": "Prometheus използва _____ модел за събиране на метрики — агентът вътре в cluster-а периодично изтегля данни от targets.",
    "options": [
      "push",
      "pull",
      "stream"
    ],
    "correct": 1,
    "explanation": "Pull (scrape) модел: Prometheus HTTP GET /metrics на всеки target на всеки scrape interval (default 15s). Предимства: Prom знае дали target е up (scrape fail = down), ти контролираш scrape rate, service discovery е natural. Push (Pushgateway): за short-lived batch jobs, които умират преди следващ scrape."
  },
  {
    "id": "obs-004",
    "topic": "Observability",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Prometheus metric тип Histogram vs Summary — каква е ключовата разлика за latency measurement?",
    "options": [
      "Histogram: predefined buckets, агрегируем (можеш да комбинираш от множество instances). Summary: client-side quantile calculation, NOT агрегируем cross-replicas. За percentiles (p95, p99) при multiple pods — Histogram е задължителен",
      "Histogram е по-точен от Summary",
      "Summary е deprecated в Prom 2.0",
      "Histogram изисква повече CPU; Summary е по-лек"
    ],
    "correct": 0,
    "explanation": "histogram_quantile(0.95, sum by(le)(rate(http_duration_bucket[5m]))) — работи за 100 replicas (sum агрегира buckets). Summary quantile(0.95) е per-instance — не можеш да го sum-неш across replicas meaningful-но. В production с horizontal scaling → Histogram is the only correct choice за latency percentiles."
  },
  {
    "id": "obs-005",
    "topic": "Observability",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Защо никога не трябва да ползваш user_id като Prometheus label?",
    "options": [
      "User IDs не са числа — Prometheus не ги поддържа",
      "High cardinality: 1M users × 10 endpoints × 5 status codes = 50M unique time series. Всяка комбинация е отделен series в TSDB → Prometheus memory/storage срив, query latency се срива",
      "User IDs са PII и GDPR забранява logging",
      "Labels са ограничени до 64 символа"
    ],
    "correct": 1,
    "explanation": "Cardinality = брой unique label combinations. user_id, request_id, IP address, email → exploding cardinality. DataDog charge-ва per unique time series → $2.5M/месец при 50M series. Rule: label само dimensions с < ~100 unique values (status_code, method, region, service). Per-user detail → logs и traces."
  },
  {
    "id": "obs-006",
    "topic": "Observability",
    "type": "mcq",
    "difficulty": "medium",
    "question": "RED method (Rate, Errors, Duration) — за какъв тип systems е подходящ?",
    "options": [
      "Само за databases",
      "За batch jobs и cron tasks",
      "За request-driven services (HTTP APIs, gRPC services) — Rate=RPS, Errors=failed%, Duration=latency distribution (p50/p95/p99)",
      "За infrastructure (CPU, memory, disk)"
    ],
    "correct": 2,
    "explanation": "RED (Tom Wilkie/Weaveworks): Rate = requests/sec (load), Errors = error rate % (reliability), Duration = p95/p99 latency (performance). Три метрики покриват целия user experience на request-driven service. BUILD RED dashboard per service като template — filter с variables за service/namespace. Complement: USE method за infrastructure."
  },
  {
    "id": "obs-007",
    "topic": "Observability",
    "type": "mcq",
    "difficulty": "medium",
    "question": "USE method (Utilization, Saturation, Errors) — за какво се прилага?",
    "options": [
      "За application performance",
      "За database query performance",
      "За Kubernetes pod health",
      "За infrastructure resources: CPU, memory, disk, network. Utilization=% заетост, Saturation=queue/wait (leading indicator преди fail), Errors=hardware грешки"
    ],
    "correct": 3,
    "explanation": "USE (Brendan Gregg): Utilization = ресурсът 80% зает → approaching saturation. Saturation = tasks waiting (load average, disk I/O queue) → performance degradation. Errors = hardware/kernel errors. CPU 90% utilization е OK ако saturation (queue) е 0. CPU 60% с queue depth 20 е проблем. USE е checklist за каждо infrastructure resource."
  },
  {
    "id": "obs-008",
    "topic": "Observability",
    "type": "mcq",
    "difficulty": "hard",
    "question": "SLI, SLO, SLA — наредете ги от по-техническо към по-бизнес-ориентирано и обясни отношението.",
    "options": [
      "SLI (измерване) → SLO (цел) → SLA (контракт). SLI: 'payment API latency < 500ms за 99.5% от requests'. SLO: '99.9% SLI compliance за 30 дни'. SLA: 'Refund ако SLO < 99.5%' — SLA винаги е по-ниско от SLO",
      "SLA → SLO → SLI (бизнес към техническо)",
      "Те са еднакви — само различни имена за нива на contracts",
      "SLA → SLI → SLO (от contractual към measurement)"
    ],
    "correct": 0,
    "explanation": "SLI = objective measurement (what you measure). SLO = target за SLI (what you aim for). SLA = contractual commitment с penalty (what you promise). SLA < SLO = buffer. Ако SLO = 99.9% и SLA = 99.5%, имаш 0.4% buffer преди customer refunds. Error budget = 100% - SLO = 0.1% = 43.2 min/month за 99.9%."
  },
  {
    "id": "obs-009",
    "topic": "Observability",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Error budget е изчерпан. Какво означава това от engineering perspective?",
    "options": [
      "Трябва да увеличиш SLO target-а",
      "Изчерпан budget = SLO е нарушен за периода. Съгласно SRE methodology: freeze нови feature releases, всички engineering resources → reliability работа, докато budget се възстанови",
      "Error budget не може да се изчерпа при добра архитектура",
      "Само SRE team действа — product team продължава нормално"
    ],
    "correct": 1,
    "explanation": "Error budget = разрешен риск. Пълен budget = можеш да правиш рискови deploys. Изчерпан budget = reliability debt. Google SRE: при изчерпан budget, release freeze е автоматичен (не optional). Мотивира product team да инвестира в reliability — feature velocity е tied to error budget health."
  },
  {
    "id": "obs-010",
    "topic": "Observability",
    "type": "fill_blank",
    "difficulty": "medium",
    "question": "Prometheus AlertManager grouping предотвратява _____ — ситуация, при която 50 alerts от един проблем генерират 50 отделни notification-а.",
    "options": [
      "alert duplication",
      "alert storm / notification flooding",
      "alert silence"
    ],
    "correct": 1,
    "explanation": "group_by: ['alertname', 'cluster'] групира всички alerts с еднакви label values в един notification. 50 'PodCrashLooping' alerts от payment-service → 1 Slack message '50 pods crashing'. group_wait, group_interval контролират timing. Без grouping: on-call engineer получава 50 pages → alert fatigue → ignored pages."
  },
  {
    "id": "obs-011",
    "topic": "Observability",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Structured logging (JSON) vs plain text — защо JSON е задължителен в fintech?",
    "options": [
      "JSON е по-малко по размер от plain text",
      "JSON е стандарт само за REST APIs, не за logs",
      "JSON е queryable, aggregatable, и корелируем с traces (trace_id field). Plain text изисква regex parsing. Compliance/forensics: 'всички events за user_id=12345 в последния час' → trivial в JSON, nightmare в plain text",
      "Plain text е по-бърз за писане"
    ],
    "correct": 2,
    "explanation": "Structured log: {ts, level, user_id, action, amount, currency, trace_id}. Query: level=ERROR AND user_id=12345 AND action=payment. Aggregate: count errors by action. Correlate: trace_id → намери trace в Tempo/DataDog APM. Fintech regulatory requirement: audit logs трябва да са searchable и tamper-evident. JSON + S3 Object Lock = compliant."
  },
  {
    "id": "obs-012",
    "topic": "Observability",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Grafana dashboard variable $namespace — каква е ползата?",
    "options": [
      "Автоматично създава dashboard за всеки namespace",
      "Variables са само за Prometheus datasource",
      "Variables се използват само за alert thresholds",
      "Dropdown filter в dashboard-а: един dashboard template работи за всички namespaces/environments. Потребителят избира namespace → всички panels query-ват за избрания namespace. Без дублиране на dashboards"
    ],
    "correct": 3,
    "explanation": "Dashboard variables + template queries: $namespace се попълва от label_values(kube_namespace_labels, namespace) → dropdown с всички реални namespaces. Един RED dashboard → работи за payment-service, auth-service, api-gateway с един $service variable. Best practice: variable-driven dashboards, не per-service duplicate dashboards."
  },
  {
    "id": "obs-013",
    "topic": "Observability",
    "type": "true_false",
    "difficulty": "medium",
    "question": "ВЯРНО или ГРЕШНО: Loki индексира само labels (metadata), не log content — затова е по-евтин от Elasticsearch при scale.",
    "options": [
      "Вярно",
      "Грешно"
    ],
    "correct": 0,
    "explanation": "Вярно. Elasticsearch full-text индексира всяка дума в logs → RAM-heavy, expensive. Loki: само label combinations (service, level, namespace) са индексирани. Log content се съхранява compressed. Query с LogQL filter по labels, after search text. Резултат: 10-100x по-евтин storage. Tradeoff: full-text search по-бавен (scan compressed chunks)."
  },
  {
    "id": "obs-014",
    "topic": "Observability",
    "type": "mcq",
    "difficulty": "hard",
    "question": "OpenTelemetry collector — каква е ролята му и защо предотвратява vendor lock-in?",
    "options": [
      "Application изпраща telemetry (OTLP format) → OTel Collector (receivers + processors + exporters). Смяна на backend (DataDog → Honeycomb): само промяна на exporter config в Collector, кодът в application-а не се пипа",
      "OTel Collector е просто proxy за HTTP requests",
      "OTel Collector замества Prometheus напълно",
      "OTel е само за traces, не за metrics и logs"
    ],
    "correct": 0,
    "explanation": "OTel = vendor-neutral instrumentation standard. Pre-OTel: DataDog SDK в кода = lock-in. OTel: app → OTLP → Collector → Tempo/Jaeger/DataDog/Honeycomb (твой избор). Switching vendor = Collector config change. OTel Collector 3 stages: Receivers (OTLP, Jaeger, Prometheus scrape), Processors (batch, filter, attributes), Exporters. 'Write once, export anywhere.'"
  },
  {
    "id": "obs-015",
    "topic": "Observability",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Distributed tracing: span vs trace — каква е разликата?",
    "options": [
      "Trace е за HTTP; span е за database calls",
      "Trace = end-to-end request journey (collection of spans с общ trace_id). Span = единица работа в един service (HTTP call, DB query, function). Trace = tree от spans показващ пълния path на request-а",
      "Span е по-малък от trace само по размер",
      "Traces са за synchronous calls; spans за async"
    ],
    "correct": 1,
    "explanation": "Trace: TraceID=abc123, обхваща api-gateway → payment-service → fraud-check → database. Span: payment-service имплементира работата (parent span) с child spans: 'call fraud-check' (50ms), 'DB insert' (20ms). Waterfall view в Jaeger/Tempo показва кой span е bottleneck. trace_id в logs корелира logs с конкретен trace."
  },
  {
    "id": "obs-016",
    "topic": "Observability",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Alert fatigue — как symptom-based alerting го намалява?",
    "options": [
      "Намалява брой alerts като изключи non-critical ones",
      "Symptom-based изисква machine learning",
      "Cause-based: 'CPU > 80%' — може да е fine. Symptom-based: 'p95 latency > SLO' — user е засегнат. Alerting само на user-visible symptoms → по-малко false positives → on-call team вярва на alerts",
      "Само SRE team трябва да получава alerts"
    ],
    "correct": 2,
    "explanation": "Google SRE: target < 2 actionable pages на on-call shift. CPU 80% → може service-ът да е perфектно happy. Error budget burn rate → user страда. Actionability rule: всеки alert трябва да има runbook. Ако не знаеш какво да правиш при alert → не трябва да е alert. Delete или downgrade to ticket."
  },
  {
    "id": "obs-017",
    "topic": "Observability",
    "type": "fill_blank",
    "difficulty": "medium",
    "question": "Burn rate алерт: 14.4× burn rate за 1 час означава, че изчерпваш _____ от 30-дневния error budget за 1 час — page веднага.",
    "options": [
      "0.1%",
      "1%",
      "5%"
    ],
    "correct": 1,
    "explanation": "Error budget за 30 дни = 100% baseline. 14.4× burn rate = 14.4× по-бърза от нормална консумация. 1 час / (30 дни × 24ч) = 0.069% от budget normally. × 14.4 = 1% за 1 час. 1% of budget burned in 1 hour = severe incident → immediate page. Multi-window: fast (1h) + slow (6h) windows предотвратяват false positives."
  },
  {
    "id": "obs-018",
    "topic": "Observability",
    "type": "mcq",
    "difficulty": "medium",
    "question": "DataDog vs self-hosted Prometheus/Grafana — кога DataDog печели?",
    "options": [
      "DataDog винаги е по-добър",
      "Self-hosted е по-добър за всякакъв случай",
      "DataDog не поддържа K8s",
      "DataDog: малък/среден team без platform team, нужна корелация metrics+logs+traces в едно UI, multi-cloud visibility, compliance-ready reports. Self-hosted: high cardinality (cost), data residency requirements, existing platform team, budget constraints"
    ],
    "correct": 3,
    "explanation": "DataDog cost: per custom metric = per unique tag combination. High cardinality → $$$. Self-hosted: compute cost само, но operational burden. Hybrid (Nexo likely): DataDog за application APM + traces (correlation), Prom/Grafana за infrastructure/cluster metrics (cost control). kube-prometheus-stack е 'free' — just runs in K8s."
  },
  {
    "id": "obs-019",
    "topic": "Observability",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Fintech-specific: защо финансови транзакции трябват immutable audit logs в WORM storage?",
    "options": [
      "Regulatory compliance (SEC, FCA, MiFID II): транзакциите не могат да се модифицират след записване. WORM (Write Once Read Many) = S3 Object Lock, Glacier Vault Lock. Tamper-evident log chain: cryptographic hash на предишен log в следващ. 7+ year retention",
      "За по-добра search performance",
      "WORM е по-евтин от regular S3",
      "Само за EU регулирани entities"
    ],
    "correct": 0,
    "explanation": "Financial regulators изискват: (1) Immutability — никой не може да изтрие/промени transaction record. (2) Audit trail — кой, кога, какво е направил. (3) Long retention (7+ years в повечето jurisdictions). S3 Object Lock Compliance mode: дори AWS admin не може да изтрие. Cryptographic chaining: detect tampering. PII в logs → auto-redaction преди storage."
  },
  {
    "id": "obs-020",
    "topic": "Observability",
    "type": "mcq",
    "difficulty": "medium",
    "question": "kube-prometheus-stack Helm chart инсталира автоматично кои компоненти?",
    "options": [
      "Само Prometheus и Grafana",
      "Prometheus + AlertManager + Grafana + node_exporter (host metrics) + kube-state-metrics (K8s API state) + ServiceMonitor/PodMonitor CRDs за auto-discovery",
      "Prometheus + Loki + Tempo (full observability stack)",
      "Само ServiceMonitor CRDs — Prometheus трябва отделно"
    ],
    "correct": 1,
    "explanation": "kube-prometheus-stack (prometheus-community chart) = batteries included. node_exporter: CPU/memory/disk/network per node. kube-state-metrics: deployment replicas, pod status, node conditions от K8s API. ServiceMonitor CRD: автоматично discover-ва services с prometheus.io/scrape: 'true' annotation. Industry standard за K8s monitoring stack."
  },
  {
    "id": "kafka-001",
    "topic": "Kafka",
    "type": "mcq",
    "difficulty": "easy",
    "question": "Kafka е publish-subscribe messaging system. Каква е основната разлика от традиционен message queue (RabbitMQ)?",
    "options": [
      "Kafka е по-бавен от RabbitMQ",
      "Kafka не поддържа pub/sub — само point-to-point",
      "Traditional queue: messages се изтриват след consume. Kafka: messages се съхраняват за retention period — множество consumer groups могат да четат независимо, replay е възможен",
      "RabbitMQ поддържа повече партиции"
    ],
    "correct": 2,
    "explanation": "Kafka е distributed log, не просто queue. Message остава след consume — retention policy (7 дни default). Consumer Group A (analytics) и Consumer Group B (billing) четат независимо един и същи topic. Replay: при bug в consumer, можеш да reset offset и reprocess. Traditional queue: message изчезва след consume → no replay."
  },
  {
    "id": "kafka-002",
    "topic": "Kafka",
    "type": "fill_blank",
    "difficulty": "easy",
    "question": "Kafka topic е разделен на _____, което позволява паралелна обработка и хоризонтално scaling на consumers.",
    "options": [
      "segments",
      "partitions",
      "shards"
    ],
    "correct": 1,
    "explanation": "Partition = unit of parallelism. Topic с 12 partitions + Consumer Group с 12 consumers = всеки consumer чете от 1 partition паралелно. Повече partitions = повече parallelism. Но: партициите са разпределени между brokers — повече partitions = повече overhead. Правило: partitions = max expected consumer parallelism."
  },
  {
    "id": "kafka-003",
    "topic": "Kafka",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Kafka Consumer Group offset management — какво се случва ако consumer crash-не?",
    "options": [
      "Messages в тази партиция се губят",
      "Цялата Consumer Group спира",
      "Kafka автоматично рестартира crash-налия consumer",
      "При consumer crash, Kafka rebalance-ва партициите към останалите consumers в групата. От последния committed offset — no messages lost, но possible re-processing на uncommitted messages"
    ],
    "correct": 3,
    "explanation": "Offset е позицията на consumer в partition. При crash: (1) Kafka detect-ва missing heartbeat, (2) trigger consumer group rebalance, (3) surviving consumers поемат orphaned partitions, (4) resume от last committed offset. At-least-once delivery: messages между last commit и crash се reprocess. At-most-once: commit before process (risk of loss)."
  },
  {
    "id": "kafka-004",
    "topic": "Kafka",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Kafka partition key — защо е важен за message ordering?",
    "options": [
      "Messages с един и същи key отиват в ЕДНА и СЪЩА partition → ordering е гарантиран за тях. Без key (null) → round-robin между partitions → no global ordering. Пример: user_id като key = всички events за един user са ordered",
      "Partition key определя priority на message-а",
      "Partition key е задължителен за всеки message",
      "Key се ползва само за message retention"
    ],
    "correct": 0,
    "explanation": "Kafka гарантира ordering само в рамките на partition. user_id=12345 → hash → partition 3 (винаги). Всички events за user 12345 са sequentially в partition 3 → ordered processing. Ако ordering не е нужен (independent events) → null key → better load balancing. Ако ordering е критичен (финансови транзакции на един user) → consistent key."
  },
  {
    "id": "kafka-005",
    "topic": "Kafka",
    "type": "diagnosis",
    "difficulty": "medium",
    "question": "Consumer group lag расте постоянно. Какво означава и как го адресираш?",
    "options": [
      "Lag е нормален — Kafka е async по дизайн",
      "Lag = consumers не могат да обработват messages толкова бързо, колкото producers ги пишат. Причини: consumer е бавен (heavy processing), недостатъчно consumers спрямо partitions, downstream DB/service е bottleneck",
      "Lag означава messages са изгубени",
      "Lag се решава с увеличаване на retention период"
    ],
    "correct": 1,
    "explanation": "Lag = producer offset - consumer offset. Growing lag = consumers са overwhelmed. Debug: (1) Профилирай consumer processing time — коя операция е бавна? (2) Scale consumers (до broker count на partitions). (3) Оптимизирай downstream (DB batch inserts вместо single). (4) Increase partitions (изисква producer restart). Lag monitoring: kafka-consumer-groups.sh --describe."
  },
  {
    "id": "kafka-006",
    "topic": "Kafka",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Kafka replication factor 3 и min.insync.replicas=2 с acks=all — какво гарантира?",
    "options": [
      "Message се пише в 3 места едновременно — 3x бавно",
      "Producer получава ack само когато message е записан в поне 2 replicas (ISR). Дори при broker failure, 1 replica може да падне — поне 2 остават с данните. Trade-off: latency vs durability",
      "Гарантира exactly-once delivery",
      "min.insync.replicas работи само с acks=1"
    ],
    "correct": 1,
    "explanation": "acks=all + min.insync.replicas=2: producer чака потвърждение от leader + поне 1 follower. Ако само 1 broker е alive → write fail (under-replicated). Durability trade-off: acks=0 (fastest, lossy), acks=1 (leader only, fast), acks=all (slowest, most durable). За финансови данни: acks=all + min.insync.replicas=2 + replication.factor=3."
  },
  {
    "id": "kafka-007",
    "topic": "Kafka",
    "type": "true_false",
    "difficulty": "medium",
    "question": "ВЯРНО или ГРЕШНО: Kafka гарантира exactly-once delivery по подразбиране.",
    "options": [
      "Вярно",
      "Грешно"
    ],
    "correct": 1,
    "explanation": "Грешно. Default Kafka delivery: at-least-once (с acks=all) — possible duplicates при retries. At-most-once: ако consumer crash-не преди commit — messages се губят. Exactly-once (EOS): изисква explicit конфигурация — idempotent producer (enable.idempotence=true) + transactional API. Kafka Streams и kafka-connect поддържат EOS. Regular consumers трябват idempotent processing логика."
  },
  {
    "id": "kafka-008",
    "topic": "Kafka",
    "type": "mcq",
    "difficulty": "medium",
    "question": "AWS MSK (Managed Streaming for Kafka) — какво управлява AWS и какво остава твоя отговорност?",
    "options": [
      "AWS управлява всичко включително consumer code",
      "MSK е само managed ZooKeeper",
      "AWS управлява: broker provisioning, ZooKeeper/KRaft, OS patches, broker upgrades, replication, disk. Твоя отговорност: topic configuration, producer/consumer code, consumer group management, monitoring на lag, schema registry",
      "MSK не поддържа custom topic конфигурация"
    ],
    "correct": 2,
    "explanation": "MSK = Kafka brokers as managed service. AWS handles undifferentiated heavy lifting. Ти: topic дизайн (partitions, retention, compaction), producer/consumer applications, schema evolution (MSK Schema Registry), network setup (VPC, security groups), monitoring (CloudWatch metrics + custom lag dashboards). MSK не прави application-level decisions."
  },
  {
    "id": "kafka-009",
    "topic": "Kafka",
    "type": "fill_blank",
    "difficulty": "medium",
    "question": "Kafka Schema Registry (Confluent или AWS Glue) решава проблема с _____ — когато producer промени message structure и consumer не знае за промяната.",
    "options": [
      "message routing",
      "schema evolution / schema compatibility",
      "message ordering"
    ],
    "correct": 1,
    "explanation": "Schema Registry: producer регистрира Avro/Protobuf/JSON Schema. Consumer валидира incoming messages срещу schema. Compatibility modes: BACKWARD (нови consumers четат стари messages), FORWARD (стари consumers четат нови messages), FULL (и двете). Без registry: producer adds field → consumer deserialize-ва и crash-ва. Schema Registry = contract между teams."
  },
  {
    "id": "kafka-010",
    "topic": "Kafka",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Kafka log compaction — каква е разликата от time-based retention?",
    "options": [
      "Log compaction е по-бърз от time-based retention",
      "Log compaction е deprecated",
      "Log compaction работи само с null keys",
      "Time-based retention: изтрива messages по-стари от N дни (rolling window). Log compaction: пази само ПОСЛЕДНИЯ message за всеки key — topic-ът е компактен snapshot на current state. Подходящ за: changelog topics, database CDC, configuration topics"
    ],
    "correct": 3,
    "explanation": "Log compaction use case: user profile updates. Keys: user_id. Messages: {...old data...}, {...updated email...}, {...updated address...}. С compaction: само последният message per key остава = current state. Consumer може да rebuild state от начало. Комбинира се с Delete tombstone (null value = delete record). Kafka Connect + compacted topics = CDC source of truth."
  },
  {
    "id": "kafka-011",
    "topic": "Kafka",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Debezium CDC (Change Data Capture) + Kafka — какъв проблем решава?",
    "options": [
      "Capture-ва database changes (INSERT/UPDATE/DELETE) от transaction log и ги publish-ва в Kafka topics в real-time — без polling, без application code changes. Enables event-driven architecture от legacy databases",
      "Репликира Kafka topics между clusters",
      "Debezium е Kafka GUI tool",
      "CDC работи само с PostgreSQL"
    ],
    "correct": 0,
    "explanation": "Debezium чете database binlog/WAL (PostgreSQL, MySQL, MongoDB) и publish-ва every row change като Kafka event. Use cases: (1) Microservices sync — database change → другите services React. (2) Search index update. (3) Cache invalidation. (4) Analytics pipeline. Zero application changes — database-native mechanism. Kafka Connect Debezium source connector."
  },
  {
    "id": "kafka-012",
    "topic": "Kafka",
    "type": "diagnosis",
    "difficulty": "medium",
    "question": "Kafka producer получава <code>RecordTooLargeException</code>. Каква е причината и решението?",
    "options": [
      "Producer connection timeout",
      "Message size exceed-ва max.request.size (producer) или message.max.bytes (broker). Fix: увеличи лимитите ИЛИ по-добре redesign — Kafka не е за large payloads. Store в S3, Kafka message носи само reference/metadata",
      "Kafka disk е пълен",
      "Consumer group е disconnected"
    ],
    "correct": 1,
    "explanation": "Kafka default max.message.bytes = 1MB. Large messages (images, documents) → RecordTooLargeException. Не увеличавай просто лимита — large messages: (1) намаляват throughput, (2) cause memory pressure в broker/consumer. Pattern: Claim Check — store payload в S3, Kafka message = S3 key + metadata. Consumer get S3 key от Kafka → fetch payload from S3."
  },
  {
    "id": "kafka-013",
    "topic": "Kafka",
    "type": "true_false",
    "difficulty": "easy",
    "question": "ВЯРНО или ГРЕШНО: Увеличаването на partitions на existing topic изисква restart на всички consumers.",
    "options": [
      "Вярно",
      "Грешно"
    ],
    "correct": 0,
    "explanation": "Вярно (частично). Partition увеличаване trigger-ва consumer group rebalance — temporary disruption. Не е full restart, но е disruptive. По-важно: partition увеличаване може да наруши key-based ordering — messages с един key вече може да отидат в различна partition (hash mod нов partition count). Внимателно планиране при compacted topics или ordered processing."
  },
  {
    "id": "kafka-014",
    "topic": "Kafka",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Kafka KRaft mode (без ZooKeeper) — какво подобрява?",
    "options": [
      "KRaft е само rebranding на ZooKeeper",
      "KRaft: metadata management е вграден в Kafka brokers (Raft consensus), без external ZooKeeper dependency. По-прост deployment, по-бързо startup/recovery, поддържа много повече partitions (100K+ vs ~200K с ZK)",
      "KRaft работи само с MSK",
      "KRaft е по-бавен от ZooKeeper за metadata operations"
    ],
    "correct": 1,
    "explanation": "ZooKeeper проблеми: отделен cluster за manage, ZK bottleneck при много partitions, бавно recovery при controller failover. KRaft (Kafka Raft): Kafka broker-ите сами управляват metadata чрез Raft protocol. GA от Kafka 3.3. AWS MSK поддържа KRaft. За нови deployments: KRaft е препоръчан. ZooKeeper е deprecated в Kafka 3.x roadmap."
  },
  {
    "id": "kafka-015",
    "topic": "Kafka",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Kafka Streams vs regular Kafka consumer — кога избираш Kafka Streams?",
    "options": [
      "Kafka Streams е само за Java проекти",
      "Kafka Streams изисква отделен cluster",
      "Kafka Streams: built-in stream processing library за stateful operations (aggregations, joins, windowing) директно в Kafka ecosystem, без external processing framework. Regular consumer: за simple processing (consume, transform, produce). Streams за: real-time analytics, event aggregation, joins между topics",
      "Regular consumer е по-performant от Kafka Streams"
    ],
    "correct": 2,
    "explanation": "Kafka Streams use cases: сума на транзакции per user per hour (windowed aggregation), join на payment event с user profile topic, detect duplicate payments (deduplication state store). Embedded library — runs in regular JVM process, no separate cluster. Alтернатива: Flink (more powerful, more complex). За Python/Go: Flink или manual stateful consumer."
  },
  {
    "id": "kafka-016",
    "topic": "Kafka",
    "type": "fill_blank",
    "difficulty": "medium",
    "question": "Dead Letter Queue (DLQ) в Kafka consumer архитектура е отделен topic, в който се publish-ват messages, които _____ след N retry опити.",
    "options": [
      "са успешно обработени",
      "не могат да се обработят (poison pills / processing errors)",
      "са expired по retention policy"
    ],
    "correct": 1,
    "explanation": "DLQ pattern: consumer fail-ва да обработи message (deserialize error, downstream service down, validation error). След 3 retries → publish в payment-service-dlq topic. Main consumer продължава. Ops team inspect DLQ, fix проблема, replay messages. Без DLQ: един 'poison pill' message може да block entire partition processing forever."
  },
  {
    "id": "kafka-017",
    "topic": "Kafka",
    "type": "mcq",
    "difficulty": "easy",
    "question": "Каква е разликата между Kafka topic retention.ms и retention.bytes?",
    "options": [
      "retention.bytes заменя retention.ms в Kafka 3.0",
      "retention.ms работи само per-partition",
      "Двете настройки не могат да се комбинират",
      "retention.ms е за time-based cleanup; retention.bytes е за size-based — Kafka ползва WHICHEVER limit се достига ПЪРВО"
    ],
    "correct": 3,
    "explanation": "Kafka log cleanup trigger-ва при КОЕТО ОТ ДВЕТЕ се достигне пръв. retention.ms=604800000 (7 дни) + retention.bytes=107374182400 (100GB): ако topic надхвърли 100GB преди 7 дни → старите segments се изтриват. За high-throughput финансови topics: задай и двете — time за compliance, bytes за disk protection. Default: retention.ms=7дни, retention.bytes=-1 (unlimited)."
  },
  {
    "id": "kafka-018",
    "topic": "Kafka",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Kafka idempotent producer (enable.idempotence=true) — какво гарантира?",
    "options": [
      "Exactly-once producer-to-broker: ако producer retry при network error, broker detect-ва duplicate (sequence number) и не записва message два пъти. Предотвратява duplicate messages при producer retries",
      "Exactly-once от producer до consumer",
      "Idempotent producer не прави retries",
      "Idempotence работи само с acks=1"
    ],
    "correct": 0,
    "explanation": "Без idempotence: producer изпраща message, network timeout, retry → два идентични messages в topic. С enable.idempotence=true: всеки message има producer ID + sequence number. Broker reject-ва duplicate (same PID + sequence). Изисква acks=all, max.in.flight=5. Не решава consumer-side duplicates — consumer processing трябва да е idempotent."
  },
  {
    "id": "kafka-019",
    "topic": "Kafka",
    "type": "true_false",
    "difficulty": "medium",
    "question": "ВЯРНО или ГРЕШНО: Повече consumer instances от partitions в Consumer Group подобрява throughput.",
    "options": [
      "Вярно",
      "Грешно"
    ],
    "correct": 1,
    "explanation": "Грешно. Partition = unit of parallelism. Ако имаш 12 partitions и 15 consumers → 3 consumers са IDLE (нямат assigned partition). Kafka assignment: max(consumers, partitions) active. Optimal: consumers = partitions. Повече consumers от partitions: нищо не се подобрява, resources се губят. За повече throughput: увеличи partitions + consumers едновременно."
  },
  {
    "id": "kafka-020",
    "topic": "Kafka",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Kafka Connect — каква е ролята му в data pipeline архитектура?",
    "options": [
      "Kafka Connect е GUI за управление на topics",
      "Kafka Connect е framework за connectors — стандартизирани source connectors (external system → Kafka) и sink connectors (Kafka → external system) без писане на custom consumer/producer код",
      "Kafka Connect замества Kafka Streams",
      "Работи само с SQL databases"
    ],
    "correct": 1,
    "explanation": "Kafka Connect connectors ecosystem: Source — Debezium (DB CDC), S3, REST APIs, MQ systems. Sink — S3, Elasticsearch, Snowflake, BigQuery, MongoDB. Без Connect: пишеш custom producer/consumer за всяка интеграция. С Connect: конфигурираш JSON, connector-ът се грижи за serialization, offset management, error handling, retry. Connect Cluster: horizontal scaling на connectors."
  },
  {
    "id": "linux-001",
    "topic": "Linux",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Какво се случва когато контейнер надвиши своя memory limit в Kubernetes?",
    "options": [
      "Процесът се throttle-ва (забавя изпълнението)",
      "Контейнерът автоматично получава повече памет от node-а",
      "Процесът се убива (OOMKill) и контейнерът рестартира",
      "Kubernetes изпраща SIGTERM и контейнерът gracefully спира"
    ],
    "correct": 2,
    "explanation": "Memory limit е hard cap — надвишаването предизвиква OOMKill (убива процеса). CPU limit е soft cap — при надвишаване се throttle-ва, не убива."
  },
  {
    "id": "linux-002",
    "topic": "Linux",
    "type": "mcq",
    "difficulty": "easy",
    "question": "Кой Linux механизъм осигурява ИЗОЛАЦИЯ (какво вижда процесът)?",
    "options": [
      "cgroups",
      "iptables",
      "SELinux",
      "namespaces"
    ],
    "correct": 3,
    "explanation": "Namespaces изолират какво ВИЖДА процесът (PID пространство, мрежа, файлова система, hostname). Cgroups контролират колко РЕСУРСИ може да ползва."
  },
  {
    "id": "linux-003",
    "topic": "Linux",
    "type": "mcq",
    "difficulty": "easy",
    "question": "Кой Linux механизъм задава RESOURCE LIMITS (колко ресурси ползва процесът)?",
    "options": [
      "cgroups",
      "namespaces",
      "seccomp",
      "apparmor"
    ],
    "correct": 0,
    "explanation": "Cgroups (control groups) задават лимити за CPU, памет, I/O. Kubernetes resource requests/limits директно се транслират в cgroup настройки."
  },
  {
    "id": "linux-004",
    "topic": "Linux",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Java app стартира с -Xmx512m (максимален heap) в контейнер с memory limit 512Mi. Какво ще се случи при пълно натоварване?",
    "options": [
      "Всичко е наред — -Xmx и memory limit съвпадат",
      "Контейнерът ще бъде OOMKill-нат, защото JVM използва памет извън heap-а",
      "Java ще изхвърли OutOfMemoryError вместо OOMKill",
      "Kubernetes автоматично ще увеличи memory limit"
    ],
    "correct": 1,
    "explanation": "-Xmx512m казва на JVM 'ползвай максимум 512MB за heap (обекти в Java)'. Но JVM заема и допълнителна памет извън heap: metaspace (class metadata), thread stacks (~1MB/thread), native libraries. Реалният RSS на JVM процеса е heap + ~100-200MB overhead. При 512Mi container limit → ядрото убива процеса с OOMKill преди да достигне 512m heap. Правилото: -Xmx ≈ 75% от memory limit (напр. limit=700Mi → -Xmx512m)."
  },
  {
    "id": "linux-005",
    "topic": "Linux",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Кои namespace типове споделят containers в един Kubernetes pod?",
    "options": [
      "pid и mnt namespaces",
      "user namespace",
      "net namespace (containers се виждат на localhost)",
      "Всички namespaces са споделени"
    ],
    "correct": 2,
    "explanation": "Containers в един pod споделят network namespace — затова могат да се виждат на localhost. Всеки контейнер има собствен mnt (filesystem) namespace."
  },
  {
    "id": "linux-006",
    "topic": "Linux",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Кой инструмент показва kubelet логове в реално време?",
    "options": [
      "systemctl status kubelet",
      "tail -f /var/log/kubelet.log",
      "kubectl logs kubelet",
      "journalctl -u kubelet -f"
    ],
    "correct": 3,
    "explanation": "journalctl -u kubelet -f следи kubelet logs в реално време. Kubelet и containerd са systemd services — техните logs са в systemd journal."
  },
  {
    "id": "linux-007",
    "topic": "Linux",
    "type": "mcq",
    "difficulty": "easy",
    "question": "Kubernetes node показва 'NotReady'. Коя е ПЪРВАТА стъпка в debug-ването?",
    "options": [
      "systemctl status kubelet",
      "kubectl drain node",
      "kubectl describe node",
      "reboot node"
    ],
    "correct": 0,
    "explanation": "systemctl status kubelet — kubelet е основният процес, управляващ node-а. Ако е crashed/stopped, node показва NotReady. Проверяваш дали service-ът е active."
  },
  {
    "id": "linux-008",
    "topic": "Linux",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Какво представлява container overlay filesystem?",
    "options": [
      "Напълно нова filesystem с copy на всички файлове",
      "Stack от read-only layers + един read-write layer (copy-on-write)",
      "Symbolic links към host filesystem",
      "Encrypted filesystem специфична за container runtime"
    ],
    "correct": 1,
    "explanation": "Overlay FS: base OS (RO) + dependencies (RO) + app (RO) + container layer (RW). Записи отиват само на горния RW layer чрез copy-on-write. Изтриването на container изтрива само RW layer."
  },
  {
    "id": "linux-009",
    "topic": "Linux",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Как kubectl exec влиза в namespace-а на работещ container?",
    "options": [
      "docker exec -it container /bin/sh",
      "chroot /proc/<PID>/root",
      "nsenter -t <PID> -m -u -i -n -p -- /bin/sh",
      "unshare --mount /bin/sh"
    ],
    "correct": 2,
    "explanation": "nsenter влиза в namespaces-ите на съществуващ процес. Точно това прави kubectl exec под капака — намиране PID на container процеса и nsenter в неговите namespaces."
  },
  {
    "id": "linux-010",
    "topic": "Linux",
    "type": "fill_blank",
    "difficulty": "easy",
    "question": "Директорията ______ е виртуална filesystem с информация за всички процеси на системата.",
    "options": [
      "/proc",
      "/sys",
      "/dev",
      "/var/run"
    ],
    "correct": 0,
    "explanation": "/proc е виртуална FS (не на диск) с информация за процеси. /proc/<PID>/ns/ съдържа symlinks към всички namespaces на конкретен процес."
  },
  {
    "id": "linux-011",
    "topic": "Linux",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Container data (layers, volumes) по подразбиране се съхранява в коя директория на host-а?",
    "options": [
      "/tmp/containers",
      "/home/docker/data",
      "/opt/runtime",
      "/var/lib/containerd/"
    ],
    "correct": 3,
    "explanation": "/var/lib/containerd/ е default storage директорията за containerd. Ако дискът на node-а се запълни, containerd данните са причина номер едно."
  },
  {
    "id": "linux-012",
    "topic": "Linux",
    "type": "true_false",
    "difficulty": "easy",
    "question": "Container е отделна виртуална машина с собствен kernel.",
    "options": [
      "Вярно",
      "Грешно"
    ],
    "correct": 1,
    "explanation": "ГРЕШНО. Container е Linux процес с namespace изолация и cgroup лимити. Споделя kernel-а на host-а. VM има собствен kernel. Затова containers са по-леки от VMs."
  },
  {
    "id": "linux-013",
    "topic": "Linux",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Какво означава K8s resource request (requests.cpu: '250m')?",
    "options": [
      "Гарантиран минимален CPU дял при scheduling и cgroup weight",
      "CPU limit — процесът не може да ползва повече",
      "Желана скорост в MHz",
      "Hard cap на CPU throttle threshold"
    ],
    "correct": 0,
    "explanation": "requests.cpu е гаранция при scheduling (K8s избира node с достатъчно) и cgroup weight. limits.cpu е hard cap за throttle. 250m = 0.25 CPU cores."
  },
  {
    "id": "linux-014",
    "topic": "Linux",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Каква е разликата между CPU throttle и CPU steal?",
    "options": [
      "Throttle е хардуерен проблем, steal е softwareен",
      "Throttle е от cgroup limits, steal е от хиперvisор конкуренция с други VMs",
      "Steal е от cgroup limits, throttle е от хиперvisор",
      "Няма разлика — и двете означават бавен CPU"
    ],
    "correct": 1,
    "explanation": "CPU throttle = cgroup-ът е достигнат, kernel спира процеса. CPU steal = хиперvisорът откраднал CPU от VM (облачен проблем с noisy neighbors)."
  },
  {
    "id": "linux-015",
    "topic": "Linux",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Коя команда показва namespaces на конкретен процес?",
    "options": [
      "ps -p <PID> -o ns",
      "lsns | grep <PID>",
      "ls -la /proc/<PID>/ns/",
      "nsenter --list <PID>"
    ],
    "correct": 2,
    "explanation": "ls -la /proc/<PID>/ns/ показва symlinks към всички namespaces на процеса. Два процеса с еднакъв inode за net namespace — споделят мрежата."
  },
  {
    "id": "linux-016",
    "topic": "Linux",
    "type": "true_false",
    "difficulty": "medium",
    "question": "systemctl restart kubelet убива работещите pods на node-а.",
    "options": [
      "Вярно",
      "Грешно"
    ],
    "correct": 1,
    "explanation": "ГРЕШНО. Рестартирането на kubelet НЕ убива containers (те се управляват от containerd, не от kubelet). Kubelet се свързва отново и reconcile-ва state-а."
  },
  {
    "id": "linux-017",
    "topic": "Linux",
    "type": "mcq",
    "difficulty": "hard",
    "question": "user namespace изолира какво?",
    "options": [
      "User sessions и terminals",
      "User-space memory regions",
      "Потребителски процеси от системни",
      "UID/GID mapping — root в container може да е непривилегирован на host"
    ],
    "correct": 3,
    "explanation": "user namespace: процес е UID 0 (root) в container, но UID 1000 на host-а. Основата на rootless containers. Без user namespace, root в container = root на host."
  },
  {
    "id": "linux-018",
    "topic": "Linux",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Контейнер не успява да стартира с 'Exec format error'. Каква е причината?",
    "options": [
      "Image е build-ната за различна CPU архитектура (amd64 vs arm64)",
      "Липсва /bin/sh в container image",
      "OOMKill при стартиране",
      "Namespace collision с друг контейнер"
    ],
    "correct": 0,
    "explanation": "'Exec format error' (ENOEXEC) = бинарният файл е за различна архитектура. Например image build-ната на M1 Mac (arm64) се пуска на amd64 node. Fix: multi-arch builds."
  },
  {
    "id": "linux-019",
    "topic": "Linux",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Коя команда показва в реално време дали OOM killer е активиран?",
    "options": [
      "kubectl events | grep OOM",
      "dmesg | grep -i 'oom\\|killed'",
      "journalctl --oom",
      "cat /proc/meminfo | grep OOM"
    ],
    "correct": 1,
    "explanation": "dmesg | grep -i 'oom|killed' показва kernel OOM killer events. Комбинирай с kubectl describe pod <name> | grep -i oom за K8s layer информация."
  },
  {
    "id": "linux-020",
    "topic": "Linux",
    "type": "mcq",
    "difficulty": "hard",
    "question": "При диагностика на бавен container, коя последователност е правилна?",
    "options": [
      "Logs → Traces → Metrics",
      "Traces → Logs → Metrics",
      "Metrics → Traces → Logs",
      "Всичките едновременно"
    ],
    "correct": 2,
    "explanation": "Metrics първо (CPU throttle? OOMKill? Disk I/O?) → Traces (кой call е бавен?) → Logs (конкретна грешка). Metrics дават aggregate picture, traces дават latency breakdown, logs дават детайли."
  },
  {
    "id": "awx-001",
    "topic": "AWX Ansible",
    "type": "mcq",
    "difficulty": "easy",
    "question": "Какво означава 'idempotency' в Ansible?",
    "options": [
      "Playbook-ът се изпълнява паралелно на всички hosts",
      "Ansible проверява credentials преди всеки task",
      "Операциите се изпълняват в обратен ред при failure",
      "Пускаш playbook 10 пъти — резултатът е същият като от 1 изпълнение"
    ],
    "correct": 3,
    "explanation": "Idempotency: ако nginx вече е инсталиран, Ansible не прави нищо при следващо изпълнение. Критично за CI/CD — pipeline може да пуска playbook на всеки commit без страх от side effects."
  },
  {
    "id": "awx-002",
    "topic": "AWX Ansible",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Каква е разликата между Ansible и AWX?",
    "options": [
      "Ansible е CLI engine, AWX добавя Web UI, RBAC, credential management, scheduling",
      "Ansible е Enterprise продукт, AWX е безплатната версия",
      "AWX е CLI tool, Ansible е Web UI",
      "Нямат разлика — са различни имена на един продукт"
    ],
    "correct": 0,
    "explanation": "Ansible е engine-ът (automation via SSH). AWX е control plane-ът — добавя Web UI, RBAC, credential store (encrypted), job scheduling, audit trail."
  },
  {
    "id": "awx-003",
    "topic": "AWX Ansible",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Как Ansible изпълнява tasks на remote hosts?",
    "options": [
      "Инсталира постоянен agent и комуникира с него",
      "Ползва SSH, копира Python module на host-а, изпълнява, събира резултат",
      "Изпраща REST API calls към host-овете",
      "Ползва shared NFS filesystem за coordination"
    ],
    "correct": 1,
    "explanation": "Ansible е agentless — не инсталира нищо постоянно. За всеки task: SSH → копира Python module → изпълнява → collect result → disconnect."
  },
  {
    "id": "awx-004",
    "topic": "AWX Ansible",
    "type": "mcq",
    "difficulty": "easy",
    "question": "PLAY RECAP стойността 'changed' в Ansible означава:",
    "options": [
      "Task fail-на",
      "Host беше unreachable",
      "Ansible направи промяна на host-а",
      "Task беше skip-нат"
    ],
    "correct": 2,
    "explanation": "changed = Ansible е направил промяна. ok = без промяна (идемпотентен). failed = task fail-на. unreachable = не може SSH connection."
  },
  {
    "id": "awx-005",
    "topic": "AWX Ansible",
    "type": "mcq",
    "difficulty": "medium",
    "question": "AWX архитектурата се състои от кои основни компоненти?",
    "options": [
      "Jenkins master, agents, Nexus, Git",
      "ATC, Workers, PostgreSQL, NATS",
      "Django, Celery, RabbitMQ, MySQL",
      "awx-web, awx-task, PostgreSQL, Redis"
    ],
    "correct": 3,
    "explanation": "AWX: awx-web (Django UI/API) + awx-task (Celery dispatcher) + PostgreSQL (inventory, history, credentials) + Redis (message broker, WebSocket). Execution nodes изпълняват Ansible."
  },
  {
    "id": "awx-006",
    "topic": "AWX Ansible",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Какво е Job Template в AWX?",
    "options": [
      "Комбинация от playbook + inventory + credentials + variables в единна конфигурация",
      "YAML файл с playbook tasks",
      "Docker image с Ansible инсталиран",
      "Scheduler правило за периодично изпълнение"
    ],
    "correct": 0,
    "explanation": "Job Template = playbook (от Git) + inventory + credentials (SSH keys) + extra vars + execution settings. Вместо дълга ansible-playbook команда — натискаш бутон."
  },
  {
    "id": "awx-007",
    "topic": "AWX Ansible",
    "type": "true_false",
    "difficulty": "medium",
    "question": "Ansible Dynamic Inventory автоматично включва нови server-и от cloud providers без ръчна конфигурация.",
    "options": [
      "Вярно",
      "Грешно"
    ],
    "correct": 0,
    "explanation": "ВЯРНО. Dynamic inventory pull-ва от AWS EC2, Azure, GCP, NetBox. При auto-scaling нов server се появява автоматично при следващ sync. Static inventory изисква ръчно добавяне."
  },
  {
    "id": "awx-008",
    "topic": "AWX Ansible",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Deploy на 50 hosts — 47 succeed, 3 fail. Какво е текущото състояние?",
    "options": [
      "Системата е consistent — fail-налите hosts се rollback-ват",
      "Системата е в inconsistent state — 47 hosts с нова версия, 3 без",
      "AWX автоматично rollback-ва всичките 50 hosts",
      "AWX retry-ва fail-налите hosts автоматично"
    ],
    "correct": 1,
    "explanation": "Partial success е по-опасен от full failure — inconsistent state. Ansible не прави automatic rollback. Re-run с `--limit @failed_hosts.retry` или `any_errors_fatal: true` за critical ops."
  },
  {
    "id": "awx-009",
    "topic": "AWX Ansible",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Каква е разликата между Ansible и Terraform?",
    "options": [
      "Ansible е за cloud, Terraform за on-premise",
      "Terraform е agentless, Ansible изисква agent",
      "Ansible конфигурира съществуващи машини (config mgmt), Terraform създава инфраструктура (provisioning)",
      "Нямат разлика — взаимозаменяеми са"
    ],
    "correct": 2,
    "explanation": "Ansible: configuration management — инсталира пакети, копира файлове на съществуващи VMs. Terraform: infrastructure provisioning — създава VMs, мрежи. Традиционно: Terraform creates, Ansible configures."
  },
  {
    "id": "awx-010",
    "topic": "AWX Ansible",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Параметърът `forks: 50` в Ansible означава:",
    "options": [
      "Playbook-ът ще run-ва 50 пъти",
      "Task ще retry 50 пъти при failure",
      "50 executor threads за всеки host",
      "50 hosts ще се обработват паралелно"
    ],
    "correct": 3,
    "explanation": "forks контролира колко hosts се обработват паралелно (default: 5). За 200 hosts с forks=50 → 4 вълни от по 50 hosts."
  },
  {
    "id": "awx-011",
    "topic": "AWX Ansible",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Как AWX пази credentials сигурно?",
    "options": [
      "AES-256 encrypted в PostgreSQL, inject-вани по време на job execution",
      "Plain text в environment variables",
      "HashiCorp Vault задължителен",
      "Base64 encoded в Job Template"
    ],
    "correct": 0,
    "explanation": "AWX пази credentials AES-256 encrypted в PostgreSQL. Не се показват в UI след въвеждане. Inject-ват се в execution environment по време на job. RBAC контролира достъпа."
  },
  {
    "id": "awx-012",
    "topic": "AWX Ansible",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Ansible host е с резултат 'unreachable'. Каква е причината?",
    "options": [
      "Package не е намерен в repository",
      "Не може да се установи SSH connection (network, auth, host down)",
      "Permission denied при изпълнение на task",
      "Python не е инсталиран на host-а"
    ],
    "correct": 1,
    "explanation": "unreachable = не може SSH connection: host е down, network issue, firewall, DNS проблем. failed = свързахме се, но task-ът не успя (package not found, permission denied)."
  },
  {
    "id": "awx-013",
    "topic": "AWX Ansible",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Какво прави `--check` флагът при ansible-playbook?",
    "options": [
      "Проверява YAML syntax без да свързва с hosts",
      "Проверява connectivity към всички hosts",
      "Dry run — симулира изпълнение без реални промени",
      "Валидира credentials преди изпълнение"
    ],
    "correct": 2,
    "explanation": "--check е dry run mode — Ansible симулира какво би направил без реални промени. Полезно преди production deploy."
  },
  {
    "id": "awx-014",
    "topic": "AWX Ansible",
    "type": "true_false",
    "difficulty": "medium",
    "question": "'Job successful' в AWX гарантира, че deployment-ът е функционален и всички services работят.",
    "options": [
      "Вярно",
      "Грешно"
    ],
    "correct": 1,
    "explanation": "ГРЕШНО. 'Job successful' = Ansible не fail-на. Ако health check-ът е слаб (само port check), може да deploy-неш broken code и AWX да каже 'success'."
  },
  {
    "id": "awx-015",
    "topic": "AWX Ansible",
    "type": "mcq",
    "difficulty": "hard",
    "question": "За rolling deploy на 100 servers, кой параметър контролира партидния размер?",
    "options": [
      "forks",
      "max_fail_percentage",
      "throttle",
      "serial"
    ],
    "correct": 3,
    "explanation": "serial: 5 — Ansible обработва 5 hosts наведнъж. Следващата партида стартира само след успешно завършване на предишната. Идеален за rolling updates без downtime."
  },
  {
    "id": "awx-016",
    "topic": "AWX Ansible",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Credential rotation (смяна на SSH keys) в AWX засяга:",
    "options": [
      "ВСИЧКИ jobs, ползващи стария credential, fail-ват при следващо изпълнение",
      "Автоматично се обновяват всички templates",
      "Само templates, директно ползващи обновения credential",
      "AWX автоматично генерира нов credential"
    ],
    "correct": 0,
    "explanation": "Credential rotation е критична операция — когато SSH key expire-не, ВСИЧКИ jobs, ползващи го, fail-ват. Необходим е процес за credential lifecycle management."
  },
  {
    "id": "awx-017",
    "topic": "AWX Ansible",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Workflow Job Template в AWX позволява:",
    "options": [
      "Само sequential изпълнение на jobs",
      "Chaining на jobs с conditional paths (success/failure branching)",
      "Само parallel изпълнение на jobs",
      "Само manual trigger на jobs"
    ],
    "correct": 1,
    "explanation": "Workflow: Backup DB → Deploy App → Smoke Test → (success) Done / (failure) Rollback → Alert. Позволяват complex automation flows с conditional logic."
  },
  {
    "id": "awx-018",
    "topic": "AWX Ansible",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Ansible task е за конфигуриране на nginx. Ако nginx конфигурацията вече е правилна, при изпълнение ще се покаже:",
    "options": [
      "changed — задачата е изпълнена",
      "skipped — задачата е пропусната",
      "ok — няма промяна (идемпотентен)",
      "failed — вече е конфигуриран"
    ],
    "correct": 2,
    "explanation": "ok = текущото state съответства на desired state, промяна не е нужна. changed = промяна е направена. Именно ok vs changed разграничава идемпотентните runs."
  },
  {
    "id": "awx-019",
    "topic": "AWX Ansible",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Коя команда ограничава Ansible execution само до конкретен host?",
    "options": [
      "ansible-playbook --host web03 deploy.yml",
      "ansible-playbook --target web03 deploy.yml",
      "ansible-playbook --filter web03 deploy.yml",
      "ansible-playbook --limit web03 deploy.yml"
    ],
    "correct": 3,
    "explanation": "--limit web03 ограничава изпълнението само до web03. Полезно при troubleshooting без да засягаш останалите hosts."
  },
  {
    "id": "awx-020",
    "topic": "AWX Ansible",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Какво е Dynamic Inventory Source в AWX?",
    "options": [
      "Скрипт, генериращ inventory от external source (AWS, NetBox, GCP)",
      "Real-time мониторинг на host статуса",
      "Automatic failover при host failure",
      "Database с hostname и password за всички hosts"
    ],
    "correct": 0,
    "explanation": "Dynamic Inventory Source pull-ва inventory от AWS EC2, Azure, GCP, VMware, NetBox. При auto-scaling нов server → автоматично се появява при следващ sync."
  },
  {
    "id": "concourse-001",
    "topic": "Concourse",
    "type": "mcq",
    "difficulty": "easy",
    "question": "Какъв е компонентът 'ATC' в Concourse архитектурата?",
    "options": [
      "Agent за изпълнение на tasks на worker machine",
      "Air Traffic Controller — мозъкът (scheduler, UI, API, resource checker)",
      "Artifact storage backend",
      "Authentication service"
    ],
    "correct": 1,
    "explanation": "ATC (Air Traffic Controller) е control plane-ът на Concourse. Управлява всичко: Web UI, API, scheduler, resource versioning. Ако ATC е down — нищо ново не се trigger-ва."
  },
  {
    "id": "concourse-002",
    "topic": "Concourse",
    "type": "mcq",
    "difficulty": "easy",
    "question": "Какво представляват Workers в Concourse?",
    "options": [
      "Конфигурационни файлове за pipeline дефиниции",
      "Разработчиците, поддържащи pipelines",
      "Машини, на които реално се изпълняват containers за jobs",
      "Бази данни за pipeline state"
    ],
    "correct": 2,
    "explanation": "Workers са execution layer — машини, pull-ващи задачи от ATC, създаващи containers, mount-ващи volumes и изпълняващи steps. Регистрират се при ATC и heartbeat-ват."
  },
  {
    "id": "concourse-003",
    "topic": "Concourse",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Кои са трите операции на всеки Concourse Resource?",
    "options": [
      "build, test, deploy",
      "pull, push, merge",
      "create, update, delete",
      "check, get, put"
    ],
    "correct": 3,
    "explanation": "check = открива нови версии; get = сваля версия; put = публикува версия. Всеки resource (git repo, Docker image, S3 bucket) имплементира тези три операции."
  },
  {
    "id": "concourse-004",
    "topic": "Concourse",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Какво означава `passed: [unit-test]` в Concourse pipeline step?",
    "options": [
      "Вземи версия на resource-а, която е минала успешно през unit-test job",
      "Job-ът трябва да мине само ако unit-test е fail-нал",
      "Резултатът от unit-test се forward-ва към текущия job",
      "unit-test ще се изпълни след текущия job"
    ],
    "correct": 0,
    "explanation": "`passed` constraint = вземи версия, минала УСПЕШНО през изброените jobs. Ако unit-test е fail-нал или не е run-нат — downstream job чака. Основният механизъм за job ordering."
  },
  {
    "id": "concourse-005",
    "topic": "Concourse",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Concourse Job е в статус 'Pending' без да стартира. Коя е НЕВЪЗМОЖНАТА причина?",
    "options": [
      "passed constraints не са satisfied (upstream job не е минал)",
      "ATC е down — jobs се изпълняват директно на workers",
      "Всички workers са заети или stalled",
      "Resource check не е открил нова версия"
    ],
    "correct": 1,
    "explanation": "Ако ATC е down, нищо НОВО не се trigger-ва — jobs се queue-ват. Workers изпълняват само вече started jobs, но не стартират нови. ATC е задължителен за нови triggers."
  },
  {
    "id": "concourse-006",
    "topic": "Concourse",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Worker е 'stalled' в Concourse. Какво означава това?",
    "options": [
      "Worker е full — няма свободни executor slots",
      "Worker е в maintenance mode",
      "Worker е спрял да heartbeat-ва към ATC (crash, network partition, disk full)",
      "Worker е деплойнат на грешна версия"
    ],
    "correct": 2,
    "explanation": "Stalled worker = спрял да heartbeat-ва. Причини: VM crash, OOM kill, network partition, disk full. Impact: running builds на него FAIL-ват, pending builds се reschedule-ват на друг worker."
  },
  {
    "id": "concourse-007",
    "topic": "Concourse",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Какъв е ефектът от `trigger: true` в Concourse?",
    "options": [
      "Job се trigger-ва само при manual click",
      "Job trigger-ва всички downstream jobs",
      "Resource check интервалът се увеличава",
      "Job автоматично се стартира когато resource-ът има нова версия"
    ],
    "correct": 3,
    "explanation": "trigger: true = нова версия на resource → job автоматично се schedule-ва. Без trigger: true — job трябва да се пусне manually или от друг job."
  },
  {
    "id": "concourse-008",
    "topic": "Concourse",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Коя fly команда показва build output в реално време?",
    "options": [
      "fly -t target watch -j pipeline/job",
      "fly -t target builds",
      "fly -t target logs -j pipeline/job",
      "fly -t target status"
    ],
    "correct": 0,
    "explanation": "fly -t target watch -j pipeline/job stream-ва build logs в реално време. fly -t target builds показва build history. fly -t target intercept влиза в running container."
  },
  {
    "id": "concourse-009",
    "topic": "Concourse",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Коя fly команда позволява debug на failing task (SSH в running container)?",
    "options": [
      "fly -t target ssh -j pipeline/job",
      "fly -t target intercept -j pipeline/job",
      "fly -t target exec -j pipeline/job",
      "fly -t target debug -j pipeline/job"
    ],
    "correct": 1,
    "explanation": "fly -t target intercept -j pipeline/job влиза в running container на job-а. Позволява debug на failing tasks — проверяваш environment, state, изпълняваш команди."
  },
  {
    "id": "concourse-010",
    "topic": "Concourse",
    "type": "true_false",
    "difficulty": "medium",
    "question": "В Concourse, ако ATC е down, всички вече running builds незабавно fail-ват.",
    "options": [
      "Вярно",
      "Грешно"
    ],
    "correct": 1,
    "explanation": "ГРЕШНО. Вече running builds продължават на workers дори ако ATC е down. ATC е нужен за нови triggers и scheduling. Workers изпълняват независимо вече стартираните containers."
  },
  {
    "id": "concourse-011",
    "topic": "Concourse",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Concourse state (build history, resource versions, pipeline configs) се съхранява в:",
    "options": [
      "Redis",
      "etcd",
      "PostgreSQL",
      "S3"
    ],
    "correct": 2,
    "explanation": "ATC ползва PostgreSQL като state store за build history, resource versions, pipeline configurations. Загубата на PostgreSQL данни означава загуба на цялата pipeline history."
  },
  {
    "id": "concourse-012",
    "topic": "Concourse",
    "type": "mcq",
    "difficulty": "easy",
    "question": "Какво е Task в Concourse?",
    "options": [
      "Целият pipeline",
      "Scheduler правило за периодични builds",
      "Resource version",
      "Атомарна операция: стартирай container, mount inputs, изпълни команда, дай outputs"
    ],
    "correct": 3,
    "explanation": "Task е атомарна unit of work: container, inputs (from previous steps), команда, outputs. Всеки task е изолиран в собствен container — clean environment."
  },
  {
    "id": "concourse-013",
    "topic": "Concourse",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Job виси в 'Running' статус много дълго. Коя е НЕВЪЗМОЖНАТА причина?",
    "options": [
      "passed constraint не е satisfied",
      "Task hung (чака мрежа, lock)",
      "Resource get/put timeout (external system не отговаря)",
      "Worker overloaded (CPU/memory exhaustion)"
    ],
    "correct": 0,
    "explanation": "passed constraint не е satisfied причинява 'Pending', не 'Running'. Running job висящ = task hung, external timeout, или worker overload."
  },
  {
    "id": "concourse-014",
    "topic": "Concourse",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Как Concourse pipeline-ите се дефинират?",
    "options": [
      "Само чрез Web UI",
      "YAML файлове, managed с fly CLI",
      "Groovy скриптове (Jenkinsfile подобно)",
      "JSON API calls"
    ],
    "correct": 1,
    "explanation": "Concourse pipelines са YAML файлове, applicied с `fly -t target set-pipeline`. GitOps подход: pipeline YAML се версионира в Git, apply-ва се при промяна."
  },
  {
    "id": "concourse-015",
    "topic": "Concourse",
    "type": "true_false",
    "difficulty": "easy",
    "question": "Concourse изисква plugin инсталация (подобно на Jenkins) за интеграция с Git, Docker и S3.",
    "options": [
      "Вярно",
      "Грешно"
    ],
    "correct": 1,
    "explanation": "ГРЕШНО. Concourse Resources са containerized — всеки resource type е Docker image. Не са 'plugins' инсталирани в ATC. Добавяш нов resource type чрез Docker image — никакви рестарти."
  },
  {
    "id": "concourse-016",
    "topic": "Concourse",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Коя команда показва статуса на всички workers в Concourse?",
    "options": [
      "fly -t target worker-list",
      "fly -t target nodes",
      "fly -t target workers",
      "fly -t target health"
    ],
    "correct": 2,
    "explanation": "fly -t target workers показва всички workers с техния статус (running, stalled, landed). Stalled workers трябва да бъдат retired или reconnected."
  },
  {
    "id": "concourse-017",
    "topic": "Concourse",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Resource check в Concourse се случва на всеки колко?",
    "options": [
      "При всеки git push (webhook)",
      "Само при manual trigger",
      "Само при pipeline set",
      "Приблизително на всяка ~1 минута"
    ],
    "correct": 3,
    "explanation": "ATC проверява resources за нови версии на всяка ~1 минута (configurable). Не разчита на webhooks. Това е pull-based model — може да има до 1 минута закъснение след git push."
  },
  {
    "id": "concourse-018",
    "topic": "Concourse",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Каква е аналогията на Concourse с Kubernetes?",
    "options": [
      "ATC е като API server/scheduler, Workers са като Nodes",
      "Concourse е Kubernetes за batch jobs",
      "Concourse е wrapper около Kubernetes",
      "Concourse pipeline = Kubernetes deployment"
    ],
    "correct": 0,
    "explanation": "Паралелите: ATC = Kubernetes control plane (scheduler + API), Workers = Nodes (execution layer), Tasks = Pods (isolated containers). Двете са control/data plane разделени."
  },
  {
    "id": "concourse-019",
    "topic": "Concourse",
    "type": "mcq",
    "difficulty": "hard",
    "question": "max_in_flight в Concourse job настройка означава:",
    "options": [
      "Максимален брой паралелни workers за job-а",
      "Максимален брой едновременно running instances на job-а",
      "Максимален брой retry при failure",
      "Timeout за job execution"
    ],
    "correct": 1,
    "explanation": "max_in_flight: 1 = само 1 instance на job-а може да върви едновременно. Нов trigger чака предишния да завърши. Предотвратява race conditions при deploy jobs."
  },
  {
    "id": "concourse-020",
    "topic": "Concourse",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Troubleshooting failing Concourse job: коя е ПРАВИЛНАТА последователност?",
    "options": [
      "Restart worker → restart ATC → rebuild",
      "Check logs → restart job → escalate",
      "Infrastructure (workers alive?) → Network → Container (image pull?) → Pipeline config → Application",
      "Check pipeline YAML → validate credentials → restart ATC"
    ],
    "correct": 2,
    "explanation": "Debug от дъното нагоре: Infrastructure (workers alive, ATC responsive?) → Network (firewall, DNS?) → Container (image pull, disk space?) → Pipeline config → Application logic."
  },
  {
    "id": "cf-001",
    "topic": "Cloud Foundry BOSH",
    "type": "mcq",
    "difficulty": "easy",
    "question": "Какво е Cloud Foundry (CF)?",
    "options": [
      "Container orchestration platform, алтернатива на Kubernetes",
      "Infrastructure-as-Code tool, алтернатива на Terraform",
      "CI/CD pipeline tool, алтернатива на Jenkins",
      "Platform-as-a-Service (PaaS) — разработчикът прави cf push, платформата се грижи за останалото"
    ],
    "correct": 3,
    "explanation": "CF е PaaS — слой между infrastructure и разработчика. cf push → buildpack компилира → droplet → Diego Cell → container. Никой не пипа сървъри, Dockerfile или load balancers."
  },
  {
    "id": "cf-002",
    "topic": "Cloud Foundry BOSH",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Какво е BOSH в контекста на Cloud Foundry?",
    "options": [
      "Deployment и lifecycle management toolchain за VMs, изграждащи CF платформата",
      "Application deployment tool (cf push equivalent)",
      "Monitoring tool за CF applications",
      "Container runtime (алтернатива на containerd)"
    ],
    "correct": 0,
    "explanation": "BOSH управлява lifecycle-а на VMs, изграждащи CF: Diego cells, routers, cloud controllers. Той е под CF — операторът, създаващ и поддържащ инфраструктурата, на която CF работи."
  },
  {
    "id": "cf-003",
    "topic": "Cloud Foundry BOSH",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Какво са Diego Cells в Cloud Foundry?",
    "options": [
      "Control plane компоненти (API servers)",
      "Worker VMs, на които се изпълняват контейнерите на потребителски apps",
      "Database nodes за CF state",
      "Load balancers за incoming traffic"
    ],
    "correct": 1,
    "explanation": "Diego Cells са worker VMs — при cf push app-ът се изпълнява в container на някоя Diego Cell. Аналог на Kubernetes worker nodes."
  },
  {
    "id": "cf-004",
    "topic": "Cloud Foundry BOSH",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Какво е Stemcell в BOSH?",
    "options": [
      "Compiled application artifact (като Docker image за apps)",
      "BOSH deployment manifest template",
      "Hardened базов OS image с pre-installed bosh-agent",
      "Cloud provider API authentication credential"
    ],
    "correct": 2,
    "explanation": "Stemcell = hardened Ubuntu image с bosh-agent, нищо друго. Immutable — не правиш apt-get на работеща VM. Security patch → нов stemcell → BOSH rolling deploy на всички VMs."
  },
  {
    "id": "cf-005",
    "topic": "Cloud Foundry BOSH",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Какво е Cloud Provider Interface (CPI) в BOSH?",
    "options": [
      "REST API на CF за cloud providers",
      "Network interface конфигурация за VMs",
      "Cost optimization tool за multi-cloud",
      "Abstraction layer позволяващ един BOSH manifest да работи на AWS, Azure, GCP, vSphere"
    ],
    "correct": 3,
    "explanation": "CPI е plugin система — BOSH знае как да създава VMs на всеки cloud provider чрез CPI. Един deployment manifest → различен CPI → AWS EC2, Azure VM, GCP instance, vSphere VM."
  },
  {
    "id": "cf-006",
    "topic": "Cloud Foundry BOSH",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Buildpack в Cloud Foundry служи за:",
    "options": [
      "Засичане на езика на app-а и компилирането му в изпълним droplet",
      "Build-ване на Docker images",
      "Network routing конфигурация",
      "Security scanning на deployed код"
    ],
    "correct": 0,
    "explanation": "Buildpack засича езика (Java, Node, Python, Go), компилира кода и създава droplet (изпълним artifact). Аналог на Dockerfile, но без нужда разработчикът да пише такъв."
  },
  {
    "id": "cf-007",
    "topic": "Cloud Foundry BOSH",
    "type": "true_false",
    "difficulty": "medium",
    "question": "BOSH Director трябва да бъде инсталиран на всяка VM, която BOSH управлява.",
    "options": [
      "Вярно",
      "Грешно"
    ],
    "correct": 1,
    "explanation": "ГРЕШНО. BOSH Director е централна VM (единствена). На управляваните VMs се инсталира bosh-agent (малък процес, получаващ команди от Director). Director е control plane, agent е на worker VMs."
  },
  {
    "id": "cf-008",
    "topic": "Cloud Foundry BOSH",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Как BOSH идентифицира конкретна VM в AWS Console?",
    "options": [
      "По IP адрес",
      "По tag 'diego-cell/<UUID>' — instance group name + BOSH instance ID",
      "По EC2 instance ID",
      "По hostname в /etc/hosts"
    ],
    "correct": 1,
    "explanation": "BOSH поставя tags на VMs: instance group name (diego-cell) + UUID (instance ID). Виждайки tag 'diego-cell/2c481dde-...' в AWS Console разбираш ролята на VM-а."
  },
  {
    "id": "cf-009",
    "topic": "Cloud Foundry BOSH",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Какво се случва ако Diego Cell VM умре (hardware failure)?",
    "options": [
      "Apps на нея умират и не се рестартират",
      "CF маркира cell-ата offline и чака manual intervention",
      "BOSH забелязва, пресъздава нова VM, Diego scheduler презаражда контейнерите на друга cell",
      "Само BOSH Director рестартира — Diego cells са stateless"
    ],
    "correct": 2,
    "explanation": "BOSH self-healing: забелязва dead VM → пресъздава нова → конфигурира я → Diego scheduler открива нова cell capacity → презаражда apps от dead cell на здрави cells."
  },
  {
    "id": "cf-010",
    "topic": "Cloud Foundry BOSH",
    "type": "mcq",
    "difficulty": "medium",
    "question": "GoRouter в Cloud Foundry отговаря за:",
    "options": [
      "TLS termination от Internet",
      "Компилиране на app source code",
      "Управление на BOSH deployments",
      "Application routing — знае кои Diego Cells host-ват кои apps и балансира traffic"
    ],
    "correct": 3,
    "explanation": "GoRouter е CF application router — знае кои app instances (Diego Cell + port) correspond към кой hostname. Получава decrypted traffic от HAProxy и пренасочва към правилната cell."
  },
  {
    "id": "cf-011",
    "topic": "Cloud Foundry BOSH",
    "type": "mcq",
    "difficulty": "hard",
    "question": "NATS в Cloud Foundry служи за:",
    "options": [
      "Control plane message bus — Diego cells emit route.register, GoRouter updates routing table",
      "Application database connectivity",
      "External HTTP ingress от Internet",
      "BOSH deployment coordination"
    ],
    "correct": 0,
    "explanation": "NATS е control plane message bus. Diego cells emit router.register когато стартират app container. GoRouter subscribe-ва за router.> subject и обновява routing table. Без NATS — нови routes не се регистрират."
  },
  {
    "id": "cf-012",
    "topic": "Cloud Foundry BOSH",
    "type": "true_false",
    "difficulty": "medium",
    "question": "Cloud Foundry и Kubernetes решават едни и същи проблеми с различни нива на abstraction.",
    "options": [
      "Вярно",
      "Грешно"
    ],
    "correct": 0,
    "explanation": "ВЯРНО. CF: opinionated PaaS (cf push, buildpacks, всичко наготово). K8s: flexible platform primitives (pods, services, ingress — сам конфигурираш). CF дава по-малко контрол, но по-малко ops burden."
  },
  {
    "id": "cf-013",
    "topic": "Cloud Foundry BOSH",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Кой е правилният ред за HAProxy → GoRouter → App request flow?",
    "options": [
      "App container → Cell envoy → GoRouter lookup → HAProxy TLS",
      "HAProxy терминира TLS, инжектира headers → GoRouter lookup по Host header → Cell envoy → App container",
      "GoRouter TLS termination → HAProxy routing → App container",
      "Direct: HAProxy → App container (GoRouter е optional)"
    ],
    "correct": 1,
    "explanation": "HAProxy: TLS termination, rate limiting, инжектира X-Forwarded-For. GoRouter: Host header lookup в routing table → mTLS към Diego Cell envoy. Cell envoy → app container на $PORT."
  },
  {
    "id": "cf-014",
    "topic": "Cloud Foundry BOSH",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Защо CF архитектурата използва два слоя routing (HAProxy + GoRouter)?",
    "options": [
      "Redundancy — ако HAProxy fail-не, GoRouter поема",
      "Compliance изискване",
      "Separation of concerns: HAProxy е оптимизиран за edge/TLS, GoRouter за CF app routing",
      "HAProxy не поддържа HTTP/2"
    ],
    "correct": 2,
    "explanation": "Separation of concerns: HAProxy = edge (TLS, rate limiting, millions of connections). GoRouter = app routing (десетки хиляди routes, sub-ms lookup). Различни cert lifecycles, upgrade cadence, teams."
  },
  {
    "id": "cf-015",
    "topic": "Cloud Foundry BOSH",
    "type": "mcq",
    "difficulty": "hard",
    "question": "BOSH rolling upgrade на CF означава:",
    "options": [
      "Всички VMs се upgrade-ват едновременно (downtime)",
      "Blue-green deployment на цялата CF инфраструктура",
      "Само containerized компонентите се upgrade-ват, VMs остават",
      "VM по VM в правилен ред с health checks на всяка стъпка — zero downtime"
    ],
    "correct": 3,
    "explanation": "BOSH rolling upgrade: VM по VM, stop services → upgrade stemcell/packages → start → health check → следваща VM. Ако нещо се счупи — спира. Осигурява zero downtime upgrade на production CF."
  },
  {
    "id": "cf-016",
    "topic": "Cloud Foundry BOSH",
    "type": "mcq",
    "difficulty": "medium",
    "question": "App е push-нат в CF с 3 instances. Ако 1 Diego Cell VM умре с 1 instance на нея, какво се случва?",
    "options": [
      "App автоматично се scale-ва на нова cell без intervention",
      "App губи 1 instance, остава с 2 — трябва manual cf scale",
      "CF забелязва missing instance, BOSH пресъздава VM, Diego scheduler рестартира instance",
      "CF спира app-а и чака manual restart"
    ],
    "correct": 0,
    "explanation": "Diego scheduler (Auctioneer) непрекъснато reconcile-ва desired state (3 instances) с actual. При missing instance → намира свободна cell → стартира нов instance. Automatic, без manual intervention."
  },
  {
    "id": "cf-017",
    "topic": "Cloud Foundry BOSH",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Какво е droplet в Cloud Foundry?",
    "options": [
      "Network packet в CF data plane",
      "Compiled, executable artifact от buildpack (app binary + dependencies + runtime)",
      "BOSH deployment manifest",
      "CF organization configuration file"
    ],
    "correct": 1,
    "explanation": "Droplet = buildpack output. Buildpack взема source code, добавя runtime (JVM, Node.js, Python interpreter), компилира — дава droplet. Droplet се изпълнява в container на Diego Cell."
  },
  {
    "id": "cf-018",
    "topic": "Cloud Foundry BOSH",
    "type": "true_false",
    "difficulty": "easy",
    "question": "В Cloud Foundry, разработчикът трябва да напише Dockerfile за всяко приложение.",
    "options": [
      "Вярно",
      "Грешно"
    ],
    "correct": 1,
    "explanation": "ГРЕШНО. CF buildpacks автоматично засичат езика и компилират app без Dockerfile. Разработчикът прави само cf push с source code или JAR/WAR файл. Dockerfile е K8s/Docker подход."
  },
  {
    "id": "cf-019",
    "topic": "Cloud Foundry BOSH",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Ако GoRouter routing table не се обновява след cf push на нов app, каква е вероятната причина?",
    "options": [
      "HAProxy блокира новите routes",
      "Diego Cell е overloaded",
      "NATS е down или cells не могат да emit router.register",
      "CF API е в read-only mode"
    ],
    "correct": 2,
    "explanation": "GoRouter се обновява чрез NATS router.register messages от Diego cells. Ако NATS е down или cells не могат да publish — GoRouter не научава за нови routes → 404 за нови apps."
  },
  {
    "id": "cf-020",
    "topic": "Cloud Foundry BOSH",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Защо stemcell-ите са immutable в BOSH?",
    "options": [
      "За performance оптимизация",
      "Технически ограничения на cloud providers",
      "Само за compliance изисквания",
      "Immutability гарантира consistency, audit trail и бързо security patching на всички VMs"
    ],
    "correct": 3,
    "explanation": "Immutable stemcells: всяка VM стартира от audited, hardened OS. CVE patch → нов stemcell → BOSH rolling deploy → всички VMs пачнати за часове. Без конфигурационен drift между VMs."
  },
  {
    "id": "python-001",
    "topic": "Python",
    "type": "mcq",
    "difficulty": "easy",
    "question": "Каква е разликата между os.environ.get('KEY') и os.environ['KEY'] в Python?",
    "options": [
      "get() връща None ако KEY не съществува, [] raises KeyError",
      "Нямат разлика",
      "[] е по-бърз",
      "get() работи само с string стойности"
    ],
    "correct": 0,
    "explanation": "os.environ.get('KEY', 'default') връща default ако KEY липсва — безопасно. os.environ['KEY'] raise-ва KeyError ако KEY не съществува — crash на script при липсваща env var."
  },
  {
    "id": "python-002",
    "topic": "Python",
    "type": "mcq",
    "difficulty": "medium",
    "question": "В Python DevOps script, `response.raise_for_status()` прави:",
    "options": [
      "Retry на failed HTTP request",
      "Хвърля HTTPError exception при 4xx/5xx response status codes",
      "Показва HTTP status code в stdout",
      "Спира execution ако response е None"
    ],
    "correct": 1,
    "explanation": "raise_for_status() хвърля requests.exceptions.HTTPError при 4xx/5xx. Без него response.status_code 404 не предизвиква exception и кодът продължава като при success."
  },
  {
    "id": "python-003",
    "topic": "Python",
    "type": "mcq",
    "difficulty": "easy",
    "question": "Какво прави `with open('file.yml', 'r') as f:` в Python?",
    "options": [
      "Отваря файла в write mode",
      "Lock-ва файла за друг процес",
      "Context manager — гарантира затваряне на файла дори при exception",
      "Чете файла в binary режим"
    ],
    "correct": 2,
    "explanation": "`with` е context manager — __exit__ се извиква автоматично при край на блока, включително при exception. Гарантира затваряне на файла. Аналог на defer в Go."
  },
  {
    "id": "python-004",
    "topic": "Python",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Как се изпълнява shell команда от Python и се получава output-ът?",
    "options": [
      "os.shell('kubectl get pods')",
      "exec('kubectl get pods')",
      "shell.run('kubectl get pods')",
      "subprocess.run(['kubectl', 'get', 'pods'], capture_output=True, text=True)"
    ],
    "correct": 3,
    "explanation": "subprocess.run() е правилният начин. capture_output=True collect-ва stdout/stderr. text=True декодира bytes към string. result.returncode проверява exit code."
  },
  {
    "id": "python-005",
    "topic": "Python",
    "type": "mcq",
    "difficulty": "easy",
    "question": "Какво прави f-string (f\"...\") в Python?",
    "options": [
      "Interpolation — вкарва стойности на променливи директно в string",
      "Форматира числа с фиксирана точност",
      "Encode-ва string в bytes",
      "File path конструкция"
    ],
    "correct": 0,
    "explanation": "f\"Server {name} on port {port}\" вкарва стойностите на name и port директно. Аналог на template literals в JavaScript."
  },
  {
    "id": "python-006",
    "topic": "Python",
    "type": "mcq",
    "difficulty": "medium",
    "question": "В Python try/except, `except: pass` (bare except) е проблематично защото:",
    "options": [
      "Е по-бавно от specific except",
      "Тихо поглъща ВСИЧКИ грешки включително KeyboardInterrupt и SystemExit",
      "Не работи с nested try блокове",
      "Грешна синтактична форма"
    ],
    "correct": 1,
    "explanation": "bare except: pass игнорира всичко — и TypeError, и KeyboardInterrupt (Ctrl+C), и SystemExit. Script 'работи' но скрито игнорира грешки. Винаги specify конкретни exceptions."
  },
  {
    "id": "python-007",
    "topic": "Python",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Как се чете YAML файл в Python?",
    "options": [
      "json.load(f)",
      "configparser.read(f)",
      "yaml.safe_load(f)",
      "toml.load(f)"
    ],
    "correct": 2,
    "explanation": "yaml.safe_load(f) парсва YAML. safe_load е предпочитан пред yaml.load() — safe_load не изпълнява произволен Python код от YAML файла (security). yaml.dump(data, f) пише YAML."
  },
  {
    "id": "python-008",
    "topic": "Python",
    "type": "mcq",
    "difficulty": "easy",
    "question": "Какво е `enumerate()` в Python for loop?",
    "options": [
      "Итерация само по числа",
      "Сортира list преди итерация",
      "Паралелна итерация",
      "Дава (index, value) tuple при итерация"
    ],
    "correct": 3,
    "explanation": "for i, server in enumerate(servers) дава едновременно index (i) и стойност (server). Аналог на for (i, v) in enumerate() в Go или .entries() в JavaScript."
  },
  {
    "id": "python-009",
    "topic": "Python",
    "type": "mcq",
    "difficulty": "hard",
    "question": "List comprehension `[s for s in servers if s.status == 'active']` прави:",
    "options": [
      "Създава нов list само с active servers",
      "Модифицира оригиналния list",
      "Филтрира servers in-place",
      "Generator expression — lazy evaluation"
    ],
    "correct": 0,
    "explanation": "List comprehension създава НОВ list. servers не се модифицира. По-Pythonic и по-бърз от explicit for loop с append. Резултатът е само servers с status == 'active'."
  },
  {
    "id": "python-010",
    "topic": "Python",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Как се намери entry point на непознат Python script?",
    "options": [
      "Търсиш `def start():`",
      "Търсиш `if __name__ == '__main__': main()` или директно изпълнение",
      "Търсиш `import main`",
      "Първата функция в файла е entry point"
    ],
    "correct": 1,
    "explanation": "`if __name__ == '__main__':` е конвенционалният entry point — изпълнява се само при директно пускане, не при import. Оттам проследяваш flow-а."
  },
  {
    "id": "python-011",
    "topic": "Python",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Какво прави `requests.get(url, timeout=10)` ако сървърът не отговори за 10 секунди?",
    "options": [
      "Retry автоматично",
      "Връща None",
      "Хвърля requests.exceptions.Timeout",
      "Продължава да чака"
    ],
    "correct": 2,
    "explanation": "timeout=10 означава: raise Timeout exception след 10 секунди без response. Без timeout — script може да виси вечно. В production: ВИНАГИ задавай timeout."
  },
  {
    "id": "python-012",
    "topic": "Python",
    "type": "true_false",
    "difficulty": "medium",
    "question": "Python е основният language за писане на production microservices в DevOps контекст.",
    "options": [
      "Вярно",
      "Грешно"
    ],
    "correct": 1,
    "explanation": "ГРЕШНО. Python в DevOps е 'glue' език — automation scripts, API integrations, reconciliation. Production microservices обикновено са Go, Java, или Node.js. Python е избягван заради GIL и performance."
  },
  {
    "id": "python-013",
    "topic": "Python",
    "type": "mcq",
    "difficulty": "hard",
    "question": "FastAPI използва `async def` за endpoints. Какво означава това?",
    "options": [
      "Endpoint-ът се изпълнява в отделен thread",
      "Endpoint-ът е по-бърз поради JIT compilation",
      "Endpoint-ът може да run-ва само на multi-core systems",
      "Endpoint-ът е non-blocking — може да чака I/O без да блокира event loop"
    ],
    "correct": 3,
    "explanation": "async def с await позволява на FastAPI event loop-а да обслужва други requests докато текущият чака I/O (database, HTTP call). Non-blocking I/O без threads overhead."
  },
  {
    "id": "python-014",
    "topic": "Python",
    "type": "mcq",
    "difficulty": "medium",
    "question": "В Python, `subprocess.run(['kubectl', 'get', 'pods'])` vs `os.system('kubectl get pods')` — коя е разликата?",
    "options": [
      "subprocess.run е по-сигурен (без shell injection) и дава структуриран output",
      "Нямат разлика",
      "os.system е по-бърз",
      "subprocess.run изисква sudo"
    ],
    "correct": 0,
    "explanation": "subprocess.run с list args е по-сигурен — няма shell injection риск. Дава returncode, stdout, stderr поотделно. os.system изпълнява в shell (injection риск) и дава само exit code."
  },
  {
    "id": "python-015",
    "topic": "Python",
    "type": "mcq",
    "difficulty": "easy",
    "question": "Python dictionary (dict) `data.get('key', default)` ако 'key' не съществува:",
    "options": [
      "Raises KeyError",
      "Връща default стойността",
      "Връща None без default",
      "Добавя 'key' с default стойност"
    ],
    "correct": 1,
    "explanation": "dict.get('key', default) безопасно връща default ако key липсва. data['key'] raise-ва KeyError. Важно при парсване на API responses с optional fields."
  },
  {
    "id": "python-016",
    "topic": "Python",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Pynetbox (NetBox Python client) основно се използва за:",
    "options": [
      "Мониторинг на NetBox performance",
      "NetBox backup и restore",
      "Automation scripts, query-ващи NetBox API за IP allocation, inventory, DCIM data",
      "NetBox UI customization"
    ],
    "correct": 2,
    "explanation": "pynetbox е Python client за NetBox REST API. Automation scripts: взимат следващ свободен IP, query-ват device inventory, update статуси след provisioning. Основен инструмент за 'NetBox first' workflows."
  },
  {
    "id": "python-017",
    "topic": "Python",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Какво е `finally` блок в Python try/except/finally?",
    "options": [
      "Изпълнява се само при success (без exception)",
      "Изпълнява се само при failure (при exception)",
      "Изпълнява се само при specific exception",
      "Изпълнява се ВИНАГИ — и при success, и при exception"
    ],
    "correct": 3,
    "explanation": "finally се изпълнява ВИНАГИ — cleanup code. Аналог на defer в Go. Подходящо за затваряне на connections, file handles, release на locks."
  },
  {
    "id": "python-018",
    "topic": "Python",
    "type": "mcq",
    "difficulty": "medium",
    "question": "boto3 (AWS Python SDK) се ползва за:",
    "options": [
      "Programmatic достъп до всички AWS services от Python",
      "Само за EC2 management",
      "Само за S3 operations",
      "AWS CLI replacement в Python scripts"
    ],
    "correct": 0,
    "explanation": "boto3 е официалният AWS Python SDK — EC2, S3, RDS, EKS, Lambda, и всички AWS services. Основен за infrastructure automation scripts: snapshot creation, instance management, cost reporting."
  },
  {
    "id": "python-019",
    "topic": "Python",
    "type": "mcq",
    "difficulty": "easy",
    "question": "Как се parse-ва JSON response от HTTP API в Python?",
    "options": [
      "json.parse(response.body)",
      "response.json()",
      "yaml.load(response.text)",
      "ast.literal_eval(response.text)"
    ],
    "correct": 1,
    "explanation": "response.json() (от requests library) парсва JSON response body в Python dict/list. Аналог на JSON.parse() в JavaScript."
  },
  {
    "id": "python-020",
    "topic": "Python",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Python GIL (Global Interpreter Lock) означава, че:",
    "options": [
      "Python е thread-safe за всички операции",
      "Python процеси не могат да споделят памет",
      "Само един Python thread може да изпълнява Python bytecode едновременно",
      "Python е single-threaded само в 2.x версиите"
    ],
    "correct": 2,
    "explanation": "GIL ограничава Python threads — само 1 изпълнява bytecode едновременно. CPU-bound tasks не се parallelize с threads. За CPU parallelism: multiprocessing. I/O-bound: async/await или threads (GIL се release-ва при I/O)."
  },
  {
    "id": "go-001",
    "topic": "Go",
    "type": "mcq",
    "difficulty": "easy",
    "question": "Защо Go е важен за DevOps инженер, без да пише Go код?",
    "options": [
      "За писане на CI/CD pipelines",
      "За замяна на Bash scripts",
      "Go е required за Kubernetes certifications",
      "Kubernetes, Docker, Terraform, Prometheus са написани на Go — четенето на source code при debug"
    ],
    "correct": 3,
    "explanation": "Почти всички infra tools са на Go. При debug на Kubernetes issue — стигаш до Go source код. Не е нужно да пишеш Go, но да го четеш е ценно умение."
  },
  {
    "id": "go-002",
    "topic": "Go",
    "type": "mcq",
    "difficulty": "easy",
    "question": "Какво означава `:=` в Go?",
    "options": [
      "Short variable declaration — create и assign едновременно с type inference",
      "Comparison operator (не равно)",
      "Pointer dereference",
      "Package import alias"
    ],
    "correct": 0,
    "explanation": "`name := 'server-1'` е кратка форма на `var name string = 'server-1'`. Go inference-ва типа автоматично. Ще го виждаш навсякъде в Go код."
  },
  {
    "id": "go-003",
    "topic": "Go",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Go функция `result, err := someFunction()` — защо две return стойности?",
    "options": [
      "Go изисква всички функции да връщат tuple",
      "Explicit error handling — Go няма try/catch, грешките са explicit return стойност",
      "result и err са едновременни async операции",
      "Go оптимизация за performance"
    ],
    "correct": 1,
    "explanation": "Go НЯМА try/catch. Функциите връщат (result, error). Всеки извикващ проверява `if err != nil { ... }`. Кодът е verbose но explicit — нямаш hidden exceptions."
  },
  {
    "id": "go-004",
    "topic": "Go",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Какво представлява `go someFunction()` в Go?",
    "options": [
      "Импортира someFunction от друг package",
      "Defer-ва изпълнението на someFunction",
      "Стартира someFunction в goroutine — паралелно без blocking",
      "Тества someFunction"
    ],
    "correct": 2,
    "explanation": "`go func()` стартира goroutine — lightweight concurrent execution. Kubernetes controllers обработват много pods паралелно чрез goroutines. HTTP servers обслужват много requests паралелно."
  },
  {
    "id": "go-005",
    "topic": "Go",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Какво е Interface в Go?",
    "options": [
      "Абстрактен клас с default methods",
      "Public API на package",
      "Networking interface конфигурация",
      "Списък от методи — всяко struct с тези методи автоматично го имплементира"
    ],
    "correct": 3,
    "explanation": "Go interface е implicit — ако struct-ът ти има правилните методи, автоматично е 'implementation'. Никъде не пишеш 'implements'. Позволява swap на implementations без промяна на кода (test mocks)."
  },
  {
    "id": "go-006",
    "topic": "Go",
    "type": "mcq",
    "difficulty": "hard",
    "question": "context.WithTimeout в Go се ползва за:",
    "options": [
      "Propagate cancellation и timeout — функция може да бъде прекратена отвън след timeout",
      "Задаване на maximum goroutine lifetime",
      "Rate limiting на HTTP requests",
      "Database connection pool management"
    ],
    "correct": 0,
    "explanation": "context.WithTimeout(ctx, 30s) — ако функцията не завърши за 30s, context-ът се cancel-ва. В K8s: при pod deletion context-ът се cancel-ва и операциите спират gracefully."
  },
  {
    "id": "go-007",
    "topic": "Go",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Какво е `for _, server := range servers` в Go? Защо `_`?",
    "options": [
      "Итерира паралелно; _ е placeholder за goroutine ID",
      "Итерира всеки server; _ означава 'не ми трябва index-ът' (discard)",
      "_ е wildcard за partial match",
      "Итерира в обратен ред"
    ],
    "correct": 1,
    "explanation": "range връща (index, value). `_` = discard — не ни трябва index-ът. В Python: `for server in servers:`. Go не позволява неизползвани variables — `_` е конвенцията за 'ignore'."
  },
  {
    "id": "go-008",
    "topic": "Go",
    "type": "mcq",
    "difficulty": "easy",
    "question": "Как се намери entry point в непознат Go проект?",
    "options": [
      "Търсиш `start()` функция в main.go",
      "Търсиш init() функция",
      "Намираш package main с `func main()`",
      "README.md задължително документира entry point"
    ],
    "correct": 2,
    "explanation": "Специалният пакет `main` с `func main()` е entry point на всяка Go програма. Намираш main.go, намираш func main(), и тръгваш оттам."
  },
  {
    "id": "go-009",
    "topic": "Go",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Channel (`chan`) в Go служи за:",
    "options": [
      "HTTP communication между services",
      "Database connection pooling",
      "Log streaming",
      "Type-safe комуникация между goroutines (send и receive)"
    ],
    "correct": 3,
    "explanation": "Channel е type-safe 'тръба' между goroutines. `ch <- value` изпраща, `value := <-ch` получава. `select` чака на няколко channels. Основен механизъм за goroutine coordination в Go."
  },
  {
    "id": "go-010",
    "topic": "Go",
    "type": "true_false",
    "difficulty": "medium",
    "question": "Go позволява неизползвани import statements в компилиран код.",
    "options": [
      "Вярно",
      "Грешно"
    ],
    "correct": 1,
    "explanation": "ГРЕШНО. Go compile-ва с ERROR при неизползван import. Това е design decision — code clarity. Всеки import реално се ползва. При четене на Go код: всеки import е значим."
  },
  {
    "id": "go-011",
    "topic": "Go",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Struct в Go замества какво от OOP езиците?",
    "options": [
      "Клас (class) — групира данни, може да има методи",
      "Interface",
      "Abstract class",
      "Singleton pattern"
    ],
    "correct": 0,
    "explanation": "Go няма класове. Struct групира данни. Методи се прикачат с `func (s Server) Deploy() error { ... }`. По-explicit от OOP — няма скрито наследяване."
  },
  {
    "id": "go-012",
    "topic": "Go",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Защо Go е предпочитан пред Python за production infrastructure tools?",
    "options": [
      "Go е по-лесен за писане",
      "Compiled binary, statically typed, без GIL, нативен concurrency с goroutines",
      "По-добър package ecosystem",
      "Google го поддържа"
    ],
    "correct": 1,
    "explanation": "Go: compiled single binary (лесен deployment), statically typed (compile-time errors), без GIL (true parallelism), goroutines за concurrent operations. Kubernetes, Docker, Terraform са на Go именно поради тези причини."
  },
  {
    "id": "go-013",
    "topic": "Go",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Какво е `map[string]Server` в Go?",
    "options": [
      "Функция, map-ваща Server върху string",
      "Ordered list от Server обекти с string labels",
      "Dictionary (hash map) с string ключ и Server стойност",
      "Специален Server тип с string fields"
    ],
    "correct": 2,
    "explanation": "`map[string]Server` е dictionary — string ключ, Server стойност. Аналог на Python `dict[str, Server]`. `servers['web01']` връща Server обект."
  },
  {
    "id": "go-014",
    "topic": "Go",
    "type": "mcq",
    "difficulty": "easy",
    "question": "Как се четат непознат Go код — коя е правилната стратегия?",
    "options": [
      "Четеш от последния файл нагоре",
      "Четеш всички interfaces първо",
      "Стартираш кода и четеш logs",
      "Намираш func main(), проследяваш calls, ментално филтрираш error handling"
    ],
    "correct": 3,
    "explanation": "Стратегия: 1) func main() — entry point, 2) проследяваш function calls, 3) ментално filtr-ираш `if err != nil` blocks (error handling), 4) фокусираш на happy path логиката."
  },
  {
    "id": "go-015",
    "topic": "Go",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Защо Go е 'нарочно прост' без класове, наследяване и magic?",
    "options": [
      "Design decision за readability — кодът трябва да е четим от хора, които не го пишат ежедневно",
      "Технически ограничения при дизайна",
      "Go е low-level системен език без нужда от abstractions",
      "Generics не са нужни за infrastructure code"
    ],
    "correct": 0,
    "explanation": "Rob Pike (Go creator): 'Simple, clear, boring code'. Инфра tools като Kubernetes трябва да се четат от много хора. Простотата е feature — намалява cognitive overhead при debug."
  },
  {
    "id": "netbox-001",
    "topic": "NetBox",
    "type": "mcq",
    "difficulty": "easy",
    "question": "Какво е NetBox?",
    "options": [
      "Network monitoring tool (като Prometheus)",
      "Infrastructure Source of Truth (ISoT) — единственото авторитативно място за инфраструктурни данни",
      "Configuration management tool (като Ansible)",
      "Network traffic analyzer"
    ],
    "correct": 1,
    "explanation": "NetBox е data store — знае КАКВО ТРЯБВА да съществува (IP адреси, устройства, connections). НЕ е monitoring, НЕ е provisioning. Аналог: кадастърът на инфраструктурата."
  },
  {
    "id": "netbox-002",
    "topic": "NetBox",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Каква е разликата между IPAM и DCIM в NetBox?",
    "options": [
      "IPAM е за production, DCIM за staging",
      "IPAM е за cloud, DCIM за on-premise",
      "IPAM управлява IP адресното пространство, DCIM моделира физическата инфраструктура (устройства, racks, cables)",
      "DCIM е premium feature, IPAM е безплатен"
    ],
    "correct": 2,
    "explanation": "IPAM: Prefixes → IP Addresses (allocation, conflict prevention). DCIM: Region → Site → Rack → Device → Interface → Cable (физическа топология)."
  },
  {
    "id": "netbox-003",
    "topic": "NetBox",
    "type": "true_false",
    "difficulty": "easy",
    "question": "NetBox може да провери дали устройство е online (ping, SSH connectivity check).",
    "options": [
      "Вярно",
      "Грешно"
    ],
    "correct": 1,
    "explanation": "ГРЕШНО. NetBox само документира — знае какво ТРЯБВА да съществува, не проверява дали съществува реално. Monitoring (Prometheus, Nagios) проверява connectivity. NetBox е Source of Truth, не monitoring."
  },
  {
    "id": "netbox-004",
    "topic": "NetBox",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Как Ansible dynamic inventory ползва NetBox?",
    "options": [
      "Ansible поддържа NetBox файлов формат директно",
      "Ansible push-ва inventory данни към NetBox",
      "NetBox generate-ва Ansible playbooks автоматично",
      "NetBox inventory plugin pull-ва hosts от NetBox API вместо static YAML"
    ],
    "correct": 3,
    "explanation": "NetBox inventory plugin: Ansible query-ва NetBox API → получава hosts, groups, variables. Когато добавиш нов server в NetBox → автоматично се появява в Ansible inventory при следващ sync."
  },
  {
    "id": "netbox-005",
    "topic": "NetBox",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Stale data в NetBox (грешна информация) е по-опасно от missing data. Защо?",
    "options": [
      "Missing data = tool не вижда server (безопасно). Stale data = tool прави ACTION на ГРЕШЕН target",
      "Stale data е по-трудно за намиране",
      "Stale data заема повече storage",
      "Stale data причинява performance проблеми в NetBox API"
    ],
    "correct": 0,
    "explanation": "Missing: Ansible не конфигурира server → server просто не получава update. Stale: Ansible вярва IP е X, но реално е Y → deploy на грешен server. Грешното действие е по-опасно от бездействие."
  },
  {
    "id": "netbox-006",
    "topic": "NetBox",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Правилният workflow за нов server с NetBox е:",
    "options": [
      "Provision server → после записване в NetBox",
      "Записване в NetBox ПЪРВО → после provisioning",
      "Паралелно — Netflix first, AWS second не е важно",
      "Записване в NetBox само след deployment verification"
    ],
    "correct": 1,
    "explanation": "'NetBox first' policy: записваш в NetBox → provisioning tool чете от NetBox → реален deployment. Обратният ред → drift е неизбежен. Enforcement чрез CI/CD проверка."
  },
  {
    "id": "netbox-007",
    "topic": "NetBox",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Как NetBox Webhook може да автоматизира provisioning workflow?",
    "options": [
      "NetBox директно execute-ва shell команди",
      "NetBox изпраща email за всяка промяна",
      "Device created → Webhook → AWX Job Template → Provision server",
      "Webhook е само за audit logging"
    ],
    "correct": 2,
    "explanation": "NetBox Webhooks notify-ват external systems при промени. Device created → HTTP POST → AWX → trigger Job Template → Ansible провижира server. Event-driven automation от source of truth."
  },
  {
    "id": "netbox-008",
    "topic": "NetBox",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Как се открива drift между NetBox и реалната инфраструктура?",
    "options": [
      "NetBox има вграден drift detection",
      "Само чрез manual инспекция",
      "CloudWatch alerts при NetBox API errors",
      "Reconciliation script: за всеки 'Active' device → ping/SSH → verify hostname/IP → report mismatches"
    ],
    "correct": 3,
    "explanation": "Reconciliation script (scheduled daily/hourly): query NetBox за 'Active' devices → за всеки → SSH verify (hostname, IP match) → report discrepancies → alert при drift. Automated enforcement."
  },
  {
    "id": "netbox-009",
    "topic": "NetBox",
    "type": "mcq",
    "difficulty": "easy",
    "question": "NetBox API endpoint `/api/ipam/prefixes/{id}/available-ips/` прави:",
    "options": [
      "Връща следващия свободен IP от prefix-а",
      "Показва всички използвани IP в prefix-а",
      "Изтрива неизползваните IPs",
      "Показва prefix routing information"
    ],
    "correct": 0,
    "explanation": "available-ips endpoint връща следващия свободен IP от subnet. Automation scripts query-ват NetBox преди provisioning: 'дай ми свободен IP от production subnet'. Предотвратява IP conflicts."
  },
  {
    "id": "netbox-010",
    "topic": "NetBox",
    "type": "mcq",
    "difficulty": "medium",
    "question": "В NetBox DCIM йерархията, правилният ред е:",
    "options": [
      "Device → Rack → Site → Region",
      "Region → Site → Rack → Device → Interface",
      "Interface → Device → Site → Region",
      "Region → Device → Site → Rack"
    ],
    "correct": 1,
    "explanation": "DCIM йерархия: Region (EU) → Site (Frankfurt DC1) → Rack (Rack-A01) → Device (Dell R640) → Interface (eth0) → Cable (to Switch-01). Моделира физическата реалност."
  },
  {
    "id": "netbox-011",
    "topic": "NetBox",
    "type": "true_false",
    "difficulty": "medium",
    "question": "NetBox е API-first — всичко в UI може да се направи и чрез REST API.",
    "options": [
      "Вярно",
      "Грешно"
    ],
    "correct": 0,
    "explanation": "ВЯРНО. NetBox е проектиран API-first. Всяка операция в UI е обвиваща REST API call. Automation tools директно query-ват API без да минават през UI."
  },
  {
    "id": "netbox-012",
    "topic": "NetBox",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Организация имаш NetBox, AWS EC2, Ansible и Monitoring. Кой е source of truth за IP адресите?",
    "options": [
      "AWS Console — тя е 'реалността'",
      "Ansible inventory — тя е operational source",
      "NetBox — единственият авторитативен source, всички останали четат от него",
      "Monitoring system — тя знае кои IPs реално отговарят"
    ],
    "correct": 2,
    "explanation": "Single Source of Truth = NetBox. Terraform reads NetBox → allocates IP. Ansible reads NetBox → uses correct IP. Monitoring reads NetBox → knows what to monitor. Промяна → само в NetBox → downstream автоматично."
  },
  {
    "id": "netbox-013",
    "topic": "NetBox",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Кой е ефектът от decommission на server БЕЗ обновяване на NetBox?",
    "options": [
      "Няма ефект — NetBox е само документация",
      "NetBox автоматично opens ticket за cleanup",
      "Само monitoring е засегнат",
      "IP-то може да се re-allocate на нов server (conflict), automation все още target-ва старото устройство"
    ],
    "correct": 3,
    "explanation": "Ако стар server е 'Active' в NetBox: IP може да се re-allocate (conflict), Ansible deployment target-ва несъществуващ host, monitoring алертира за non-existent machine. Cascade errors."
  },
  {
    "id": "netbox-014",
    "topic": "NetBox",
    "type": "mcq",
    "difficulty": "easy",
    "question": "IPAM в NetBox решава кой проблем?",
    "options": [
      "Централизирано tracking на IP адресното пространство — предотвратява conflicts, дава visibility",
      "Намалява network latency",
      "Автоматично конфигурира routing",
      "Мониторира мрежовия трафик"
    ],
    "correct": 0,
    "explanation": "IPAM: централизиран IP registry. Предотвратява два servers с един IP (conflict). Automated allocation: 'дай ми следващия свободен'. Visibility: 'колко IPs са свободни в production subnet?'"
  },
  {
    "id": "netbox-015",
    "topic": "NetBox",
    "type": "mcq",
    "difficulty": "hard",
    "question": "NetBox data постепенно остарява (drift). Как се предотвратява това дългосрочно?",
    "options": [
      "Ежегодно manual audit",
      "Automated reconciliation + 'NetBox first' culture enforcement + CI/CD checks за NetBox updates",
      "Само по-чест manual преглед",
      "NetBox е self-healing — открива и коригира drift автоматично"
    ],
    "correct": 1,
    "explanation": "Prevention combo: 1) 'NetBox first' policy (culture), 2) CI/CD pipeline блокира deploy ако NetBox не е обновен, 3) Automated daily reconciliation script + alert при drift, 4) Webhooks за event-driven updates."
  },
  {
    "id": "openstack-001",
    "topic": "OpenStack",
    "type": "mcq",
    "difficulty": "easy",
    "question": "Какво е OpenStack?",
    "options": [
      "Container orchestration platform (като Kubernetes)",
      "Infrastructure-as-Code tool (като Terraform)",
      "Open-source cloud OS — управлява физически хардуер и предоставя AWS-like API за VMs, storage, networking",
      "Monitoring platform за on-premise"
    ],
    "correct": 2,
    "explanation": "OpenStack е cloud operating system — слага virtualization и automation върху bare-metal и дава унифициран API. В минути получаваш VM вместо седмици за физически сървър. Self-hosted AWS-equivalent."
  },
  {
    "id": "openstack-002",
    "topic": "OpenStack",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Кой OpenStack компонент управлява VM lifecycle (compute)?",
    "options": [
      "Cinder",
      "Neutron",
      "Glance",
      "Nova"
    ],
    "correct": 3,
    "explanation": "Nova е Compute service — create, start, stop, migrate, delete VMs. Работи с KVM/QEMU (хиперvisor) на compute nodes. Аналог на AWS EC2."
  },
  {
    "id": "openstack-003",
    "topic": "OpenStack",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Кой OpenStack компонент управлява block storage volumes?",
    "options": [
      "Cinder",
      "Nova",
      "Swift",
      "Neutron"
    ],
    "correct": 0,
    "explanation": "Cinder е Block Storage service — persistent volumes (като твърд диск за VM). Backend е обикновено Ceph RBD. Аналог на AWS EBS."
  },
  {
    "id": "openstack-004",
    "topic": "OpenStack",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Кой OpenStack компонент управлява networking (virtual networks, security groups)?",
    "options": [
      "Nova",
      "Neutron",
      "Cinder",
      "Keystone"
    ],
    "correct": 1,
    "explanation": "Neutron е Networking service — виртуални мрежи, subnets, routers, security groups, floating IPs. Аналог на AWS VPC + Security Groups."
  },
  {
    "id": "openstack-005",
    "topic": "OpenStack",
    "type": "mcq",
    "difficulty": "easy",
    "question": "Keystone в OpenStack е отговорен за:",
    "options": [
      "Key-Value storage",
      "SSH key management",
      "Authentication + Authorization — всеки API call минава чрез Keystone token validation",
      "Encryption на VM disks"
    ],
    "correct": 2,
    "explanation": "Keystone е Identity service — authentication и token issuance. ВСЕКИ API call към Nova, Cinder, Neutron и т.н. минава чрез Keystone token validation. Без Keystone нищо не работи."
  },
  {
    "id": "openstack-006",
    "topic": "OpenStack",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Glance в OpenStack служи за:",
    "options": [
      "VM performance monitoring",
      "Network traffic analysis",
      "Block volume snapshots",
      "VM image management (OS snapshots, откъдето Nova boot-ва VMs)"
    ],
    "correct": 3,
    "explanation": "Glance е Image service — съхранява и serving-ва VM images (Ubuntu, CentOS, custom AMIs). Nova query-ва Glance при boot: 'кой image да ползвам за тази VM?'"
  },
  {
    "id": "openstack-007",
    "topic": "OpenStack",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Heat в OpenStack е еквивалент на:",
    "options": [
      "Terraform (Infrastructure-as-Code за OpenStack resources)",
      "Kubernetes",
      "Ansible",
      "Docker Compose"
    ],
    "correct": 0,
    "explanation": "Heat е Orchestration service — templates (HOT format) за автоматично създаване на stack от OpenStack resources. Аналог на Terraform, но специфично за OpenStack."
  },
  {
    "id": "openstack-008",
    "topic": "OpenStack",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Как OpenStack services комуникират помежду си?",
    "options": [
      "Директни HTTP calls между services",
      "REST API + RabbitMQ message queue (AMQP) за async операции",
      "Shared PostgreSQL database",
      "gRPC connections"
    ],
    "correct": 1,
    "explanation": "OpenStack: REST API за synchronous operations + RabbitMQ/Oslo Messaging за async. Nova публикува message → Compute node consumer-ва → изпълнява → publishes result. Decoupled architecture."
  },
  {
    "id": "openstack-009",
    "topic": "OpenStack",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Swift в OpenStack е аналог на кой AWS service?",
    "options": [
      "EBS",
      "EFS",
      "S3",
      "Glacier"
    ],
    "correct": 2,
    "explanation": "Swift е Object Storage — S3-like HTTP API за файлове, backups, static assets. Неструктурирано, scalable, eventually consistent. Аналог на AWS S3."
  },
  {
    "id": "openstack-010",
    "topic": "OpenStack",
    "type": "mcq",
    "difficulty": "easy",
    "question": "Horizon в OpenStack е:",
    "options": [
      "Command-line interface",
      "API gateway",
      "Load balancer",
      "Web dashboard — UI за всички OpenStack services"
    ],
    "correct": 3,
    "explanation": "Horizon е Django-базиран Web UI — визуализира и управлява всички OpenStack resources. Не добавя функционалност — всичко в UI може да се направи и чрез CLI/API."
  },
  {
    "id": "openstack-011",
    "topic": "OpenStack",
    "type": "mcq",
    "difficulty": "hard",
    "question": "OpenStack разрешава VM creation с Nova. Каква е последователността от services?",
    "options": [
      "Keystone auth → Nova scheduler → Glance image → Neutron network → Cinder volume → Compute node",
      "Nova → Keystone → Neutron → Glance → Compute Node",
      "Glance → Nova → Cinder → Keystone → Deploy",
      "Neutron → Nova → Cinder → Glance → Deploy"
    ],
    "correct": 0,
    "explanation": "VM creation flow: 1) Keystone validates token, 2) Nova scheduler избира compute node, 3) Glance provides image, 4) Neutron creates network ports, 5) Cinder creates root volume (ако boot-from-volume), 6) Compute node стартира VM."
  },
  {
    "id": "openstack-012",
    "topic": "OpenStack",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Защо STACKIT (Schwarz Group) ползва OpenStack вместо AWS/Azure?",
    "options": [
      "OpenStack е по-евтин",
      "Data sovereignty — данните остават в собствени EU datacenters, full control",
      "OpenStack е по-лесен за управление",
      "AWS не поддържа enterprise use cases"
    ],
    "correct": 1,
    "explanation": "Data sovereignty: Schwarz Group не иска данни в AWS/Azure (третостранни компании). OpenStack на собствен хардуер в EU = full data control, compliance с GDPR, data residency requirements."
  },
  {
    "id": "openstack-013",
    "topic": "OpenStack",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Octavia в OpenStack е:",
    "options": [
      "Object storage (алтернатива на Swift)",
      "Container orchestration (алтернатива на K8s)",
      "Load Balancer as a Service — използва Amphora VM instances",
      "DNS as a Service"
    ],
    "correct": 2,
    "explanation": "Octavia е LBaaS (Load Balancer as a Service). Използва Amphora instances (small VMs/containers) като actual load balancers. Аналог на AWS ELB/ALB."
  },
  {
    "id": "openstack-014",
    "topic": "OpenStack",
    "type": "true_false",
    "difficulty": "medium",
    "question": "OpenStack може да бъде deploy-нат на публичен cloud (AWS/Azure) за тестване.",
    "options": [
      "Вярно",
      "Грешно"
    ],
    "correct": 0,
    "explanation": "ВЯРНО. OpenStack работи на виртуализиран хардуер — 'OpenStack on OpenStack' или 'OpenStack on AWS' е валиден setup за dev/test. Production обикновено е на bare metal за performance."
  },
  {
    "id": "openstack-015",
    "topic": "OpenStack",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Barbican в OpenStack е:",
    "options": [
      "Network security scanning tool",
      "Firewall as a Service",
      "Backup and recovery service",
      "Key Manager — secrets management (encryption keys, certificates, passwords)"
    ],
    "correct": 3,
    "explanation": "Barbican е Key Manager service — безопасно съхранява secrets: encryption keys, TLS certificates, passwords. Аналог на AWS KMS + Secrets Manager."
  },
  {
    "id": "openstack-016",
    "topic": "OpenStack",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Nova scheduler при VM placement решава кой compute node да ползва. Кои са основните критерии?",
    "options": [
      "Available RAM, CPU, disk + affinity/anti-affinity rules + flavor requirements",
      "Само RAM availability",
      "Само network proximity",
      "Random selection за load balancing"
    ],
    "correct": 0,
    "explanation": "Nova scheduler е filter-based: RAM filter, CPU filter, disk filter, affinity rules (разпредели VMs на различни nodes за HA), flavor requirements. Extensible с custom filters."
  },
  {
    "id": "openstack-017",
    "topic": "OpenStack",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Ceilometer/Gnocchi в OpenStack служи за:",
    "options": [
      "VM lifecycle management",
      "Telemetry — collect usage metrics за billing и capacity planning",
      "Network monitoring",
      "Storage performance benchmarking"
    ],
    "correct": 1,
    "explanation": "Ceilometer collect-ва usage metrics: CPU usage, network bandwidth, disk I/O per VM. Gnocchi е time-series storage backend. Данните се ползват за billing и capacity planning."
  },
  {
    "id": "openstack-018",
    "topic": "OpenStack",
    "type": "mcq",
    "difficulty": "easy",
    "question": "Floating IP в OpenStack е еквивалент на:",
    "options": [
      "Private IP за VM communication",
      "Load balancer IP",
      "Public/Elastic IP — external IP address асоцирана с VM",
      "VPN tunnel endpoint"
    ],
    "correct": 2,
    "explanation": "Floating IP = public IP address, динамично асоциирана с VM. Аналог на AWS Elastic IP. VM получава private IP на creation, floating IP се добавя за external access."
  },
  {
    "id": "openstack-019",
    "topic": "OpenStack",
    "type": "mcq",
    "difficulty": "hard",
    "question": "При OpenStack VM migration, Cinder volume (RBD backed) се мигрира как?",
    "options": [
      "VM и volume се копират изцяло на новия compute node",
      "Migration не е възможна без downtime при Ceph backed volumes",
      "Volume се detach-ва ръчно преди migration",
      "VM state се мигрира, Cinder volume остава в Ceph — достъпен от всеки compute node"
    ],
    "correct": 3,
    "explanation": "Ceph RBD volumes са network-attached, не local. При live migration: VM state се прехвърля между compute nodes, но volume остава в Ceph — нов compute node mount-ва същия RBD image. Zero downtime."
  },
  {
    "id": "openstack-020",
    "topic": "OpenStack",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Security Group в OpenStack е аналог на:",
    "options": [
      "AWS VPC Security Group — stateful firewall rules за VM traffic",
      "AWS IAM Role",
      "AWS ACL (Network Access Control List)",
      "AWS WAF rules"
    ],
    "correct": 0,
    "explanation": "OpenStack Security Group = AWS Security Group — stateful firewall, прилаган per-VM. Дефинира inbound/outbound rules. Default: deny all inbound, allow all outbound."
  },
  {
    "id": "ceph-001",
    "topic": "Ceph Storage",
    "type": "mcq",
    "difficulty": "easy",
    "question": "Какво е Ceph?",
    "options": [
      "Local RAID storage controller",
      "Distributed storage система — един cluster, три interfaces (block, object, file)",
      "Network File System (NFS) implementation",
      "Cloud storage service (като S3)"
    ],
    "correct": 1,
    "explanation": "Ceph е distributed storage: 1 cluster, 3 интерфейса — RBD (block за VMs), RGW (S3-compatible object), CephFS (POSIX filesystem). Data е replicated across nodes за fault tolerance."
  },
  {
    "id": "ceph-002",
    "topic": "Ceph Storage",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Кой Ceph компонент пази информация за data на физическите дискове?",
    "options": [
      "MON (Monitor)",
      "MGR (Manager)",
      "OSD (Object Storage Daemon)",
      "MDS (Metadata Server)"
    ],
    "correct": 2,
    "explanation": "OSD (Object Storage Daemon) — един процес per физически диск. OSD съхранява data, прави replication към peer OSD демони, извършва recovery при failure, периодично scrub-ва за integrity."
  },
  {
    "id": "ceph-003",
    "topic": "Ceph Storage",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Кой Ceph компонент пази cluster map и изисква Paxos quorum?",
    "options": [
      "OSD (Object Storage Daemon)",
      "MGR (Manager)",
      "MDS (Metadata Server)",
      "MON (Monitor)"
    ],
    "correct": 3,
    "explanation": "MON (Monitor) поддържа cluster map (topology, кои Object Storage Daemon-и са active). Ползва Paxos quorum — нужни са majority Monitor-и (минимум 3, за да загубиш 1 без проблем)."
  },
  {
    "id": "ceph-004",
    "topic": "Ceph Storage",
    "type": "mcq",
    "difficulty": "easy",
    "question": "RBD в Ceph означава и се ползва за:",
    "options": [
      "RADOS Block Device — виртуален блоков диск за VM volumes (Cinder backend)",
      "Remote Backup Drive — disaster recovery",
      "Reliable Block Distribution — erasure coding",
      "Rack-Based Distribution — rack awareness"
    ],
    "correct": 0,
    "explanation": "RBD (RADOS Block Device) = block storage интерфейс за Ceph. OpenStack Cinder ползва RBD backend — VM виртуални дискове са RBD images в Ceph cluster."
  },
  {
    "id": "ceph-005",
    "topic": "Ceph Storage",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Защо Ceph e по-добро от RAID за distributed workloads?",
    "options": [
      "Ceph е по-бърз при single-disk reads",
      "RAID е single point — Ceph replicира данни в различни сгради; добавянето на хардуер е self-balancing",
      "Ceph не изисква специален хардуер",
      "RAID не поддържа object storage"
    ],
    "correct": 1,
    "explanation": "RAID: един сандък — ако datacenter изгори, всичко е загубено. Ceph: данни в 3+ replicas на различни nodes/racks. При добавяне на нов node — автоматичен rebalancing без admin intervention."
  },
  {
    "id": "ceph-006",
    "topic": "Ceph Storage",
    "type": "mcq",
    "difficulty": "medium",
    "question": "MDS (Metadata Server) в Ceph е нужен само за:",
    "options": [
      "RBD — RADOS Block Device (block storage)",
      "RGW — RADOS Gateway (object storage)",
      "CephFS (POSIX file system)",
      "Всички Ceph интерфейси"
    ],
    "correct": 2,
    "explanation": "MDS (Metadata Server) управлява POSIX metadata (directories, permissions, inodes) само за CephFS. RBD (RADOS Block Device) и RGW (RADOS Gateway) не се нуждаят от MDS — директно ползват RADOS."
  },
  {
    "id": "ceph-007",
    "topic": "Ceph Storage",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Колко Monitor (MON) са нужни за Ceph fault tolerance при загуба на 1 Monitor?",
    "options": [
      "1",
      "2",
      "5",
      "3"
    ],
    "correct": 3,
    "explanation": "Минимум 3 Monitor-а за fault tolerance. Paxos majority: 2/3 трябва да са active. При 3 Monitor-а — загубата на 1 оставя 2/3 majority. При 2 Monitor-а — загубата на 1 = 1/2 = NO majority = cluster спира."
  },
  {
    "id": "ceph-008",
    "topic": "Ceph Storage",
    "type": "true_false",
    "difficulty": "medium",
    "question": "При Ceph, клиентите четат/пишат data директно към Object Storage Daemon (OSD) без да минават през Monitor (MON) за всяка I/O операция.",
    "options": [
      "Вярно",
      "Грешно"
    ],
    "correct": 0,
    "explanation": "ВЯРНО. Monitor (MON) дава cluster map → клиентът ползва CRUSH алгоритъм за да изчисли ДИРЕКТНО кой Object Storage Daemon (OSD) съдържа данните → I/O директно към OSD. Monitor-ът е нужен само за initial cluster map, не за всяка операция."
  },
  {
    "id": "ceph-009",
    "topic": "Ceph Storage",
    "type": "mcq",
    "difficulty": "hard",
    "question": "RGW (RADOS Gateway) в Ceph е аналог на:",
    "options": [
      "AWS S3 (Simple Storage Service)",
      "AWS EBS (Elastic Block Store)",
      "AWS EFS (Elastic File System)",
      "AWS FSx"
    ],
    "correct": 0,
    "explanation": "RADOS Gateway (RGW) предоставя S3-compatible HTTP API за object storage. Приложения, пишещи към S3, могат да пишат към Ceph RGW без промяна на код. Аналог на AWS S3 (Simple Storage Service)."
  },
  {
    "id": "ceph-010",
    "topic": "Ceph Storage",
    "type": "mcq",
    "difficulty": "medium",
    "question": "При Object Storage Daemon (OSD) failure в Ceph, cluster-ът:",
    "options": [
      "Спира докато OSD не е заменен",
      "Продължава да работи; автоматично re-replicira засегнатите данни към здрави Object Storage Daemon-и",
      "Маркира засегнатите данни като недостъпни",
      "Изисква manual intervention за recovery"
    ],
    "correct": 1,
    "explanation": "Self-healing: OSD (Object Storage Daemon) failure → peer OSD демони забелязват → автоматично re-replicира засегнатите data objects към здрави OSD за да поддържат configured replication factor. Transparent за clients."
  },
  {
    "id": "ceph-011",
    "topic": "Ceph Storage",
    "type": "mcq",
    "difficulty": "hard",
    "question": "CRUSH (Controlled Replication Under Scalable Hashing) алгоритъмът в Ceph се ползва за:",
    "options": [
      "Erasure coding за data protection",
      "Network routing между Object Storage Daemon-и",
      "Детерминистично placement на data — клиентът изчислява директно кой Object Storage Daemon (OSD) съдържа данните без да пита централен coordinator",
      "Compression алгоритъм за storage efficiency"
    ],
    "correct": 2,
    "explanation": "CRUSH (Controlled Replication Under Scalable Hashing): детерминистичен алгоритъм, изчисляващ OSD placement от object ID + cluster map. Клиентът изчислява локално — без coordinator lookup. Ключ за scalability."
  },
  {
    "id": "ceph-012",
    "topic": "Ceph Storage",
    "type": "mcq",
    "difficulty": "medium",
    "question": "MGR (Manager) в Ceph отговаря за:",
    "options": [
      "Data storage и replication",
      "Cluster map и quorum",
      "POSIX file system metadata",
      "Metrics collection, dashboard, REST API, balancer module"
    ],
    "correct": 3,
    "explanation": "MGR (Manager) collect-ва metrics от Object Storage Daemon-и и Monitor-и, хоства Ceph Dashboard (Web UI), REST API, module system (balancer, alerts). Трябват минимум 2 Manager-а: 1 active + 1 standby."
  },
  {
    "id": "ceph-013",
    "topic": "Ceph Storage",
    "type": "true_false",
    "difficulty": "easy",
    "question": "Kubernetes Persistent Volumes (PV) могат да ползват Ceph RBD чрез CSI driver.",
    "options": [
      "Вярно",
      "Грешно"
    ],
    "correct": 0,
    "explanation": "ВЯРНО. Ceph RBD CSI driver позволява Kubernetes PVC да provisioning-ва Ceph RBD volumes. PV е Ceph RBD image, mount-нат в pod. Стандартна интеграция за stateful workloads на K8s."
  },
  {
    "id": "ceph-014",
    "topic": "Ceph Storage",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Scrubbing в Ceph означава:",
    "options": [
      "Периодична проверка на data integrity — сравняване на replicas за corruption detection",
      "Изтриване на стари snapshots",
      "Disk formatting процедура",
      "Network traffic cleaning"
    ],
    "correct": 0,
    "explanation": "Scrubbing: OSD периодично сравнява копия на обекти между replicas. Shallow scrub = metadata check. Deep scrub = checksum verification. Открива silent corruption (bit rot)."
  },
  {
    "id": "ceph-015",
    "topic": "Ceph Storage",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Erasure coding в Ceph vs 3-way replication — каква е разликата?",
    "options": [
      "Erasure coding е по-надеждно, replication е по-бързо",
      "Erasure coding = по-малко storage overhead (4+2 = 1.5x vs 3x replication), но по-бавно за reads/writes",
      "Erasure coding е само за cold storage, replication за hot",
      "Нямат разлика в практиката"
    ],
    "correct": 1,
    "explanation": "3-way replication: 3x storage overhead, fast reads (any replica). Erasure coding (4+2): 1.5x overhead (4 data + 2 parity шарди), но по-бавни reads/writes поради reconstruction. Trade-off: cost vs performance."
  },
  {
    "id": "sre-001",
    "topic": "SRE Practices",
    "type": "mcq",
    "difficulty": "easy",
    "question": "Какво е основната идея на Site Reliability Engineering (SRE)?",
    "options": [
      "Поддържай всичко up 100% от времето",
      "Automate всичко без изключение",
      "Reliability е feature — measure-ваш я, имаш budget за failures, ползваш remainder за velocity",
      "Hiring само от software engineering background"
    ],
    "correct": 2,
    "explanation": "SRE (Google): reliability е измерима feature. Дефинираш acceptable targets (SLO). 100% uptime е impossibly expensive. Remaining budget (error budget) се ползва за releasing velocity."
  },
  {
    "id": "sre-002",
    "topic": "SRE Practices",
    "type": "mcq",
    "difficulty": "medium",
    "question": "SLI (Service Level Indicator) е:",
    "options": [
      "Contractual commitment с customers",
      "Internal target за reliability",
      "Alert threshold в Prometheus",
      "Обективна метрика — ratio: good events / total events"
    ],
    "correct": 3,
    "explanation": "SLI е measurable метрика: 'X% от requests с latency < 300ms'. Формула: good events / total events × 100%. Конкретна, обективна, measurable. SLO е target върху SLI."
  },
  {
    "id": "sre-003",
    "topic": "SRE Practices",
    "type": "mcq",
    "difficulty": "medium",
    "question": "SLO (Service Level Objective) е:",
    "options": [
      "Internal target за SLI: '99.9% от requests < 300ms за 30 дни'",
      "Contractual penalty при нарушение",
      "Автоматичен alert при проблем",
      "Minimum hardware specification"
    ],
    "correct": 0,
    "explanation": "SLO = target върху SLI. '99.9% от requests трябва да са < 300ms за rolling 30-day window.' Internal goal — по-strict от SLA, дава buffer преди commercial consequences."
  },
  {
    "id": "sre-004",
    "topic": "SRE Practices",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Error Budget при SLO = 99.9% означава:",
    "options": [
      "99.9% от bugs трябва да са fixed",
      "0.1% от requests могат да fail-нат",
      "Maximum 0.1% от infrastructure може да е down",
      "99.9% на operations team utilization"
    ],
    "correct": 1,
    "explanation": "Error budget = 1 - SLO = 0.1%. За 30 дни с 1M requests/day = 30,000 allowed failures. Когато бюджетът е изчерпан → freeze releases, focus on reliability."
  },
  {
    "id": "sre-005",
    "topic": "SRE Practices",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Burn rate в SRE context означава:",
    "options": [
      "Скоростта на deployment pipeline",
      "CPU utilization trend",
      "Колко бързо се консумира error budget спрямо normal rate",
      "On-call engineer fatigue metric"
    ],
    "correct": 2,
    "explanation": "Burn rate 1x = consume-ваш бюджета с нормална скорост (SLO barely met). 14.4x за 1 час = consume-ваш 1% от 30-дневния бюджет за 1 час → page immediately."
  },
  {
    "id": "sre-006",
    "topic": "SRE Practices",
    "type": "mcq",
    "difficulty": "easy",
    "question": "Symptom-based alerting (SRE) препоръчва alerts само когато:",
    "options": [
      "CPU > 80%",
      "Disk > 90%",
      "Pod restart count > 5",
      "Потребителят е засегнат (latency/error SLO е нарушено)"
    ],
    "correct": 3,
    "explanation": "Symptom alerting: page-вай само при user impact. CPU 80% може да е fine. Latency > SLO = user страда → page. Cause-based alerts (CPU, disk) водят до alert fatigue без action."
  },
  {
    "id": "sre-007",
    "topic": "SRE Practices",
    "type": "mcq",
    "difficulty": "medium",
    "question": "SLA vs SLO — каква е ключовата разлика?",
    "options": [
      "SLA е external contract с consequences, SLO е по-strict вътрешен target (buffer преди SLA)",
      "SLA е вътрешен goal, SLO е external contract",
      "SLA е за latency, SLO е за availability",
      "Нямат разлика — синоними"
    ],
    "correct": 0,
    "explanation": "SLO (99.9%) > SLA (99.5%) — SLO е по-strict. SLO е internal target. SLA е external promise с financial consequences при нарушение. SLO нарушен → fix internally before hitting SLA."
  },
  {
    "id": "sre-008",
    "topic": "SRE Practices",
    "type": "true_false",
    "difficulty": "medium",
    "question": "Google SRE препоръчва средно 2 pages на on-call shift за здравословно alerting.",
    "options": [
      "Вярно",
      "Грешно"
    ],
    "correct": 0,
    "explanation": "ВЯРНО. 'Two pages per day' rule: повече → alert fatigue, on-call игнорира alerts. По-малко → alerts са под-активни. ~2 pages = actionable signal без fatigue."
  },
  {
    "id": "sre-009",
    "topic": "SRE Practices",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Actionability rule за alerts в SRE означава:",
    "options": [
      "Всеки alert трябва да е automated fix-ваем",
      "Всеки page трябва да има runbook — ако не знаеш какво да правиш, не трябва да е page",
      "Alerts трябва да са само за P1 incidents",
      "Максимум 10 минути response time"
    ],
    "correct": 1,
    "explanation": "Actionability: ако получиш page и не знаеш какво да правиш → alert не е actionable → не трябва да е page. Всеки page = runbook. Без runbook → преместване в ticket/warning."
  },
  {
    "id": "sre-010",
    "topic": "SRE Practices",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Три нива на SLO strictness: 99.9%, 99.95%, 99.99%. Кой trade-off трябва да вземеш предвид?",
    "options": [
      "По-strict SLO е винаги по-добро",
      "SLO strictness засяга само billing",
      "По-strict SLO = по-малко error budget = по-бавни deployments, по-консервативни changes",
      "99.99% е технически невъзможно"
    ],
    "correct": 2,
    "explanation": "99.9% = 43 min downtime/month, повече velocity. 99.99% = 4.3 min/month, много conservative changes. По-strict SLO → по-малко budget за experiments/features. Business decision, не техническо."
  },
  {
    "id": "sre-011",
    "topic": "SRE Practices",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Incident post-mortem (или retrospective) в SRE е:",
    "options": [
      "Документ за наказване на виновния инженер",
      "Legal документация при SLA нарушение",
      "Customer notification след incident",
      "Blameless analysis: какво се случи, защо, какво трябва да се промени за предотвратяване"
    ],
    "correct": 3,
    "explanation": "Blameless post-mortem: фокус е на systems и processes, не на хора. Timeline, root cause, contributing factors, action items. Цел: learning и prevention, не blame."
  },
  {
    "id": "sre-012",
    "topic": "SRE Practices",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Multi-window multi-burn-rate alert (Google SRE Workbook) използва два прозореца за да:",
    "options": [
      "Детектира бързи (fast window: 1h) и бавни (slow window: 6h) budget burns с различни severities",
      "Намали false positives чрез averaging",
      "Подобри precision на alert timing",
      "Reduce-ва alert latency"
    ],
    "correct": 0,
    "explanation": "Fast window (1h) с висок burn rate → page immediately. Slow window (6h) с medium burn rate → ticket. Комбинацията избягва false positives от spikes и missed gradual degradations."
  },
  {
    "id": "sre-013",
    "topic": "SRE Practices",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Error budget policy при изчерпан бюджет:",
    "options": [
      "Накажи виновния екип",
      "Freeze non-critical releases, focus resources on reliability improvement",
      "Автоматично отказвай нови deployments",
      "Намали SLO target до postигнатото ниво"
    ],
    "correct": 1,
    "explanation": "При изчерпан error budget: freeze feature releases, всички ресурси към reliability. Бюджетът е incentive механизъм — development team иска да release-ва features → трябва да поддържа reliability."
  },
  {
    "id": "sre-014",
    "topic": "SRE Practices",
    "type": "mcq",
    "difficulty": "easy",
    "question": "Toil в SRE е:",
    "options": [
      "Важна операционна работа",
      "Technical debt в codebase",
      "Repetitive, manual, automatable работа без lasting value — намалява engineering velocity",
      "On-call burden metric"
    ],
    "correct": 2,
    "explanation": "Toil: manual, repetitive, automatable работа (manual deploys, ticket processing, recurring incidents). Трябва да е < 50% от SRE работата. Останалото: engineering work за reduce-ване на бъдещ toil."
  },
  {
    "id": "sre-015",
    "topic": "SRE Practices",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Какво е 'четирите golden signals' в SRE monitoring?",
    "options": [
      "CPU, Memory, Disk, Network",
      "SLI, SLO, SLA, Error Budget",
      "MTTR, MTBF, MTTA, MTTD",
      "Latency, Traffic, Errors, Saturation"
    ],
    "correct": 3,
    "explanation": "Google SRE четири golden signals: Latency (response time), Traffic (requests/sec), Errors (error rate), Saturation (how full is the system). Измерването им дава complete health picture."
  },
  {
    "id": "haproxy-001",
    "topic": "HAProxy GoRouter",
    "type": "mcq",
    "difficulty": "medium",
    "question": "В CF архитектурата, каква е ролята на HAProxy спрямо GoRouter?",
    "options": [
      "HAProxy е edge (TLS termination, rate limiting), GoRouter е CF app router (Host header lookup)",
      "HAProxy е application router, GoRouter е TLS terminator",
      "HAProxy и GoRouter са идентични — единият е backup",
      "GoRouter е пред HAProxy в request flow-а"
    ],
    "correct": 0,
    "explanation": "HAProxy = edge L7 load balancer (терминира TLS от Internet, rate limiting, инжектира X-Forwarded headers). GoRouter = CF application router (знае кои Diego Cells host-ват кои apps)."
  },
  {
    "id": "haproxy-002",
    "topic": "HAProxy GoRouter",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Какъв е правилният request flow за CF app?",
    "options": [
      "Client → GoRouter (TLS) → HAProxy → App",
      "Client → HAProxy (TLS) → GoRouter (Host lookup) → Diego Cell → App",
      "Client → HAProxy → App директно",
      "Client → GoRouter → HAProxy (TLS) → App"
    ],
    "correct": 1,
    "explanation": "Client → HAProxy (TLS term + headers inject) → GoRouter (Host header → routing table lookup → mTLS) → Diego Cell envoy → App container на $PORT."
  },
  {
    "id": "haproxy-003",
    "topic": "HAProxy GoRouter",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Ако GoRouter routing table не се обновява за нови apps, каква е причината?",
    "options": [
      "HAProxy конфигурация е outdated",
      "Diego cells нямат достатъчно памет",
      "NATS е down — Diego cells не могат да emit router.register",
      "CF API е в read-only режим"
    ],
    "correct": 2,
    "explanation": "GoRouter обновява routing table чрез NATS router.register messages от Diego cells. NATS down → cells не emit → GoRouter не научава за нови apps → 404 за нови deployments."
  },
  {
    "id": "haproxy-004",
    "topic": "HAProxy GoRouter",
    "type": "mcq",
    "difficulty": "medium",
    "question": "X-Forwarded-For header в CF request flow се инжектира от:",
    "options": [
      "GoRouter",
      "Diego Cell envoy",
      "CF API",
      "HAProxy"
    ],
    "correct": 3,
    "explanation": "HAProxy инжектира X-Forwarded-For с реалния client IP. GoRouter чете PROXY protocol header (инжектиран от HAProxy) за да знае client IP. App получава X-Forwarded-For от GoRouter."
  },
  {
    "id": "haproxy-005",
    "topic": "HAProxy GoRouter",
    "type": "mcq",
    "difficulty": "hard",
    "question": "502 Bad Gateway в CF — на кой слой е грешката?",
    "options": [
      "Може да е от GoRouter (upstream timeout) или app (крашна или refuse connection)",
      "Винаги е HAProxy проблем",
      "Винаги е app проблем",
      "502 е от CF API layer"
    ],
    "correct": 0,
    "explanation": "502 може да е на HAProxy (GoRouter е down) или GoRouter (app container не отговаря). Debug: compare HAProxy access log vs GoRouter access log vs App log за изолиране на слоя."
  },
  {
    "id": "haproxy-006",
    "topic": "HAProxy GoRouter",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Защо HAProxy и GoRouter са ДВА отделни слоя, а не един?",
    "options": [
      "Redundancy — backup за всеки",
      "Separation of concerns — различни cert lifecycles, upgrade cadence, team ownership",
      "Regulatory requirement",
      "HAProxy не поддържа dynamic routing"
    ],
    "correct": 1,
    "explanation": "Separation of concerns: HAProxy (edge cert lifecycle, slow upgrades) vs GoRouter (internal mTLS, frequent reloads при drain/upgrade). Различни teams, различни performance характеристики."
  },
  {
    "id": "haproxy-007",
    "topic": "HAProxy GoRouter",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Типично TLS full handshake от client към HAProxy отнема:",
    "options": [
      "< 1ms",
      "200-500ms",
      "30-80ms",
      "> 1 секунда"
    ],
    "correct": 2,
    "explanation": "Full TLS handshake: 30-80ms (типично). Resumed session: 5-15ms. > 200ms = high latency към client. HAProxy processing сам по себе си: < 1ms. GoRouter routing lookup: < 100µs."
  },
  {
    "id": "haproxy-008",
    "topic": "HAProxy GoRouter",
    "type": "mcq",
    "difficulty": "medium",
    "question": "HAProxy stick-tables се ползват за:",
    "options": [
      "Persistent HTTP sessions за stateful apps",
      "SSL certificate caching",
      "Health check state за backends",
      "Rate limiting — tracking на client IP request counts"
    ],
    "correct": 3,
    "explanation": "Stick-tables в HAProxy: in-memory key-value store за tracking. Rate limiting: count requests per IP → отхвърляй при > threshold. Slow-loris protection. Connection tracking."
  },
  {
    "id": "haproxy-009",
    "topic": "HAProxy GoRouter",
    "type": "mcq",
    "difficulty": "medium",
    "question": "GoRouter прави mTLS към Diego Cell. Какво означава 'mutual' в mTLS?",
    "options": [
      "И client (GoRouter), и server (Cell envoy) се authenticate-ват взаимно с certificates",
      "Само server-ът се authenticate-ва",
      "Двойна encryption за по-добра сигурност",
      "Certificate rotation е mutual (синхронна)"
    ],
    "correct": 0,
    "explanation": "Mutual TLS: двете страни представят certificates. GoRouter представя своя cert → Cell envoy валидира. Cell envoy представя cert → GoRouter валидира. Гарантира само authorized GoRouters могат да достъпят cells."
  },
  {
    "id": "haproxy-010",
    "topic": "HAProxy GoRouter",
    "type": "mcq",
    "difficulty": "hard",
    "question": "При latency debug в CF, как разграничаваш проблема в HAProxy vs GoRouter vs App?",
    "options": [
      "Само App logs са достатъчни",
      "HAProxy access log (edge total) vs GoRouter access log (app-side timing) vs App log (processing time)",
      "Kubernetes metrics са единственият начин",
      "Network packet capture е задължителен"
    ],
    "correct": 1,
    "explanation": "Слоеве: HAProxy access log = total edge time. GoRouter log = first-byte time от accept. App log = internal processing. Разликите показват на кой hop се натрупва latency."
  },
  {
    "id": "haproxy-011",
    "topic": "HAProxy GoRouter",
    "type": "true_false",
    "difficulty": "medium",
    "question": "GoRouter зарежда routing table при всеки HTTP request (dynamic lookup от NATS).",
    "options": [
      "Вярно",
      "Грешно"
    ],
    "correct": 1,
    "explanation": "ГРЕШНО. GoRouter поддържа routing table IN-MEMORY. NATS updates идват асинхронно при route registration/deregistration. Lookup е < 100µs от in-memory table, не от NATS при всеки request."
  },
  {
    "id": "haproxy-012",
    "topic": "HAProxy GoRouter",
    "type": "mcq",
    "difficulty": "medium",
    "question": "PROXY protocol в HAProxy/GoRouter комуникацията:",
    "options": [
      "Версия на HTTP протокол за proxies",
      "Authentication протокол между HAProxy и GoRouter",
      "Header, inject-нат от HAProxy с real client IP → GoRouter чете за X-Forwarded-For",
      "Load balancing алгоритъм"
    ],
    "correct": 2,
    "explanation": "PROXY protocol v2: HAProxy добавя binary header с real client IP/port пред TCP connection към GoRouter. GoRouter чете header → знае истинския client IP дори след NAT/TLS termination."
  },
  {
    "id": "haproxy-013",
    "topic": "HAProxy GoRouter",
    "type": "mcq",
    "difficulty": "easy",
    "question": "SNI (Server Name Indication) в HAProxy се ползва за:",
    "options": [
      "Load balancing algorithm",
      "Rate limiting по hostname",
      "Health check на backends",
      "TLS handshake — client указва hostname → HAProxy избира correct certificate"
    ],
    "correct": 3,
    "explanation": "SNI е TLS extension — client-ът указва желания hostname в ClientHello. HAProxy чете SNI → избира правилния certificate (ако има много domains). Без SNI — само 1 cert per IP."
  },
  {
    "id": "haproxy-014",
    "topic": "HAProxy GoRouter",
    "type": "mcq",
    "difficulty": "hard",
    "question": "GoRouter 504 Gateway Timeout означава:",
    "options": [
      "GoRouter чакаше отговор от backend (Diego Cell/App) и timeout-на",
      "HAProxy timeout",
      "DNS timeout",
      "mTLS certificate expiry"
    ],
    "correct": 0,
    "explanation": "504 = GoRouter timeout при чакане на backend response. App е бавна или висяща. GoRouter има configurable timeout (обикновено 30s-90s). 502 = connection refused/reset. 503 = no backend available."
  },
  {
    "id": "haproxy-015",
    "topic": "HAProxy GoRouter",
    "type": "mcq",
    "difficulty": "medium",
    "question": "HAProxy backend pool health check — ако всички GoRouters fail health check:",
    "options": [
      "HAProxy продължава с roundrobin",
      "HAProxy връща 503 Service Unavailable на clients",
      "HAProxy redirect-ва към maintenance page",
      "HAProxy direct-ва трафика към Diego Cells директно"
    ],
    "correct": 1,
    "explanation": "HAProxy backend pool: ако всички servers (GoRouters) fail health check → pool е empty → 503 Service Unavailable. HAProxy не прави fallback към down backends."
  },
  {
    "id": "dist-001",
    "topic": "Distributed Systems",
    "type": "mcq",
    "difficulty": "medium",
    "question": "CAP теоремата казва, че distributed система може да гарантира maximum _____ от три свойства.",
    "options": [
      "1",
      "3",
      "2",
      "Всичките 3 при правилна архитектура"
    ],
    "correct": 2,
    "explanation": "CAP: Consistency, Availability, Partition Tolerance — може да гарантираш максимум 2. Network partitions ЩЕ се случват → практически избираш между CP (sacrifice availability) или AP (sacrifice consistency)."
  },
  {
    "id": "dist-002",
    "topic": "Distributed Systems",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Kafka при network partition избира:",
    "options": [
      "Availability — продължава да приема writes",
      "Partition Tolerance — деактивира се при partition",
      "Latency — приоритизира бързина",
      "Consistency — отказва writes ако ISR е под min.insync.replicas"
    ],
    "correct": 3,
    "explanation": "Kafka е CP система. При partition ако ISR < min.insync.replicas → отказва writes (NotEnoughReplicasException). Консистентността е приоритет — по-добре отказ отколкото загуба на data."
  },
  {
    "id": "dist-003",
    "topic": "Distributed Systems",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Cassandra при network partition по default избира:",
    "options": [
      "Availability — продължава да serve-ва, reconcile-ва по-късно",
      "Consistency — отказва reads/writes без quorum",
      "Partition Tolerance деактивира се",
      "Само reads са разрешени"
    ],
    "correct": 0,
    "explanation": "Cassandra е AP по default (tunable). При partition продължава да serve-ва на двете страни. Reconciliation чрез eventual consistency (read repair, anti-entropy). Quorum level е configurable."
  },
  {
    "id": "dist-004",
    "topic": "Distributed Systems",
    "type": "mcq",
    "difficulty": "hard",
    "question": "PACELC теоремата допълва CAP с:",
    "options": [
      "Performance, Availability, Consistency, Elasticity, Latency, Cost",
      "При Partition: A или C. При нормална работа (Else): Latency или Consistency",
      "Partition Avoidance, Consistency, Eventual Latency, Cost",
      "Паралелност, Atomicity, Consistency, Linearizability, Elasticity, Cost"
    ],
    "correct": 1,
    "explanation": "PACELC: 'If Partition → A or C. Else (normal) → L or C.' Cassandra: PA/EL — available in partition, low latency normally. etcd: PC/EC — consistent always, higher latency."
  },
  {
    "id": "dist-005",
    "topic": "Distributed Systems",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Eventual consistency означава:",
    "options": [
      "Всички reads връщат последния write веднага",
      "Consistency е постигната само при full cluster health",
      "Ако спрем writes, eventually всички nodes ще имат същата стойност",
      "Data е consistent само в рамките на datacenter"
    ],
    "correct": 2,
    "explanation": "Eventual consistency: ако спрем нови writes, системата eventually converge-ва към consistent state. Между writes — различни nodes могат да имат различни версии. DynamoDB, Cassandra са eventual consistent by default."
  },
  {
    "id": "dist-006",
    "topic": "Distributed Systems",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Raft consensus алгоритъм (Kubernetes etcd) гарантира:",
    "options": [
      "Maximum performance при high load",
      "Eventually consistent writes за всички nodes",
      "Zero-downtime при node failure",
      "Leader election и distributed consensus — majority (quorum) трябва да agree преди commit"
    ],
    "correct": 3,
    "explanation": "Raft: leader election + log replication. Majority (quorum) трябва да acknowledge write преди commit. etcd (3 nodes): 2/3 трябва да agree. При leader failure → election → нов leader. CP система."
  },
  {
    "id": "dist-007",
    "topic": "Distributed Systems",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Network partition в distributed system означава:",
    "options": [
      "Подмножество от nodes не могат да комуникират с останалите",
      "Мрежата е претоварена (high latency)",
      "Firewall блокира certain ports",
      "DNS resolution failure"
    ],
    "correct": 0,
    "explanation": "Network partition: клъстерът се 'разцепва' на групи, неможещи да комуникират. Причини: network failure, данните center failure. Системата трябва да реши: sacrifice consistency или availability."
  },
  {
    "id": "dist-008",
    "topic": "Distributed Systems",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Split-brain в distributed system означава:",
    "options": [
      "High CPU utilization на контролните nodes",
      "Два nodes и двата вярват, че са 'primary' и приемат writes — data divergence",
      "Network partition без решение",
      "Consensus алгоритъм failure"
    ],
    "correct": 1,
    "explanation": "Split-brain: two leaders. Ако network partition раздели 2-node клъстер → двата ноуда вярват, че са primary → приемат writes → data divergence. Prevention: quorum (majority), STONITH, fencing."
  },
  {
    "id": "dist-009",
    "topic": "Distributed Systems",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Idempotent operation в distributed systems означава:",
    "options": [
      "Операцията е атомарна",
      "Операцията няма side effects",
      "Изпълняването на операцията многократно дава същия резултат като еднократно",
      "Операцията е reversible"
    ],
    "correct": 2,
    "explanation": "Idempotency е критична за distributed retry logic. Ако operation е idempotent, retry при network failure е safe — няма da duplicate side effects. Например: PUT (idempotent) vs POST (не-idempotent)."
  },
  {
    "id": "dist-010",
    "topic": "Distributed Systems",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Three-node Kafka cluster — колко broker failures може да толерира с replication.factor=3, min.insync.replicas=2?",
    "options": [
      "0 failures",
      "2 failures",
      "3 failures",
      "1 failure"
    ],
    "correct": 3,
    "explanation": "Replication factor 3, min.insync.replicas 2: нужни са 2 in-sync replicas за write. При 1 broker failure → 2 remaining в ISR → OK. При 2 failures → 1 remaining < min.insync.replicas → NotEnoughReplicas error."
  },
  {
    "id": "dist-011",
    "topic": "Distributed Systems",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Write-ahead logging (WAL) в distributed databases гарантира:",
    "options": [
      "Durability — операцията е записана в log преди да се счита committed; recovery след crash е възможна",
      "Reads са по-бързи",
      "High availability при network partition",
      "Eventual consistency между replicas"
    ],
    "correct": 0,
    "explanation": "WAL: всяка write е записана в append-only log ПРЕДИ да е applied към data structure. При crash → replay log от последния checkpoint. PostgreSQL, etcd, Kafka всички ползват WAL."
  },
  {
    "id": "dist-012",
    "topic": "Distributed Systems",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Gossip protocol (ползван от Cassandra) разпространява cluster state как?",
    "options": [
      "Централизиран coordinator broadcast-ва updates",
      "Всеки node периодично exchanges state с random peers — information spreads exponentially",
      "Leader публикува state в shared log",
      "DNS-базиран service discovery"
    ],
    "correct": 1,
    "explanation": "Gossip: всеки node периодично 'gossip-ва' с random peers. Information spreads exponentially (epidemic spreading). Децентрализирано, fault-tolerant. Cassandra ползва gossip за cluster membership и state."
  },
  {
    "id": "dist-013",
    "topic": "Distributed Systems",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Back-pressure в messaging systems означава:",
    "options": [
      "Producers изпращат messages обратно при error",
      "Message queue е full и се изтриват стари messages",
      "Consumers сигнализират на producers да забавят при overwhelming load",
      "Network congestion control механизъм"
    ],
    "correct": 2,
    "explanation": "Back-pressure: механизъм за flow control. Consumer не може да обработи → сигнализира producer да забави. Без back-pressure: buffer overflow, OOM, data loss. Kafka commit offset = implicit back-pressure."
  },
  {
    "id": "dist-014",
    "topic": "Distributed Systems",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Exactly-once semantics в distributed systems е трудно постижимо защото:",
    "options": [
      "Мрежата е твърде бавна",
      "Липсват стандарти за implementation",
      "Само possible за single-node systems",
      "Network retries могат да cause-нат duplicates; at-least-once и at-most-once са по-лесни"
    ],
    "correct": 3,
    "explanation": "Network failure при send: не знаеш дали message е received. Retry → duplicate (at-least-once). No retry → може да е lost (at-most-once). Exactly-once изисква idempotent producers + transactional writes + deduplication."
  },
  {
    "id": "dist-015",
    "topic": "Distributed Systems",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Хоризонтален scaling (horizontal) vs вертикален (vertical) — каква е основната разлика?",
    "options": [
      "Horizontal: добавяш повече nodes (scale out). Vertical: добавяш повече resources на съществуващ node (scale up)",
      "Horizontal е за databases, vertical е за compute",
      "Horizontal е по-скъп",
      "Vertical е автоматичен, horizontal е manual"
    ],
    "correct": 0,
    "explanation": "Horizontal: scale out — повече machines (distributed). Vertical: scale up — по-голяма machine. Distributed systems scale horizontally. Vertical има физически лимит. Distributed architecture enables horizontal."
  },
  {
    "id": "bash-001",
    "topic": "Bash",
    "type": "mcq",
    "difficulty": "easy",
    "question": "Shebang линията `#!/bin/bash` в скрипт казва:",
    "options": [
      "Скриптът е само за root",
      "Kernel-ът да ползва /bin/bash като interpreter",
      "Скриптът е executable",
      "Скриптът ще се изпълни като background job"
    ],
    "correct": 1,
    "explanation": "Shebang (#!) указва kernel-а кой interpreter да ползва. #!/bin/bash → bash. #!/usr/bin/env bash → portable (bash от PATH). #!/bin/sh → POSIX sh (dash на Ubuntu)."
  },
  {
    "id": "bash-002",
    "topic": "Bash",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Какво прави `set -euo pipefail` в bash скрипт?",
    "options": [
      "Set на environment variables за скрипта",
      "Enable verbose output за debugging",
      "Strict mode: -e (exit on error), -u (unbound vars = error), -o pipefail (pipe errors propagate)",
      "Set execution permissions на скрипта"
    ],
    "correct": 2,
    "explanation": "set -euo pipefail: -e exits при non-zero exit code, -u treats unset variables as error, -o pipefail pipeline failure propagates. Senior best practice — скриптът fail-ва loudly вместо silently."
  },
  {
    "id": "bash-003",
    "topic": "Bash",
    "type": "mcq",
    "difficulty": "easy",
    "question": "Bash variable assignment — коя е правилната синтактична форма?",
    "options": [
      "name = \"value\"",
      "$name=\"value\"",
      "set name \"value\"",
      "name=\"value\""
    ],
    "correct": 3,
    "explanation": "Bash изисква БЕЗ интервали около =. `name = \"value\"` → bash изпълнява команда `name` с аргументи `=` и `\"value\"`. `name=\"value\"` е correct."
  },
  {
    "id": "bash-004",
    "topic": "Bash",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Каква е разликата между `$@` и `$*` в bash?",
    "options": [
      "$@ е всички аргументи individually quoted, $* е всички аргументи като един string",
      "Нямат разлика",
      "$@ е само за функции, $* за скриптове",
      "$* е за positional args, $@ е за flags"
    ],
    "correct": 0,
    "explanation": "\"$@\" → \"$1\" \"$2\" \"$3\" (separate words, safe for for loops). \"$*\" → \"$1 $2 $3\" (one string, loses word boundaries). За pass-through аргументи: ВИНАГИ ползвай \"$@\"."
  },
  {
    "id": "bash-005",
    "topic": "Bash",
    "type": "mcq",
    "difficulty": "easy",
    "question": "Bash специалната променлива `$?` съдържа:",
    "options": [
      "Process ID на текущия script",
      "Exit status на последната изпълнена команда (0 = success)",
      "Брой на аргументите",
      "Path на script-а"
    ],
    "correct": 1,
    "explanation": "$? е exit code на последната команда. 0 = success, non-zero = failure. Проверяваш след команда: `if [ $? -ne 0 ]; then echo 'failed'; fi`. По-clean: `if ! command; then ...`."
  },
  {
    "id": "bash-006",
    "topic": "Bash",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Каква е разликата между `[ ]` и `[[ ]]` в bash conditionals?",
    "options": [
      "Нямат разлика",
      "[ ] е за file tests, [[ ]] е за string comparison",
      "[ ] е POSIX /bin/test, [[ ]] е bash built-in с по-добра string handling и pattern matching",
      "[ ] е за integers, [[ ]] е за strings"
    ],
    "correct": 2,
    "explanation": "[[ ]] е bash built-in: supports ==, !=, =~(regex), <, > без escape, handles empty variables safely. [ ] е POSIX test — работи в /bin/sh. В bash script: предпочитай [[ ]]."
  },
  {
    "id": "bash-007",
    "topic": "Bash",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Как се проверява дали файл/директория съществува в bash?",
    "options": [
      "if exists \"$path\"",
      "if check -e \"$path\"",
      "test -exists \"$path\"",
      "if [[ -f \"$path\" ]] (file) или [[ -d \"$path\" ]] (directory)"
    ],
    "correct": 3,
    "explanation": "-f = regular file, -d = directory, -e = exists (any type), -r = readable, -w = writable, -x = executable. [[ -d \"$SRC\" ]] || { echo 'not a dir' >&2; exit 1; }"
  },
  {
    "id": "bash-008",
    "topic": "Bash",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Command substitution `$(command)` прави:",
    "options": [
      "Capture output на command като string за ползване в expression или variable",
      "Execute command в background",
      "Redirect output на command",
      "Alias command"
    ],
    "correct": 0,
    "explanation": "$(command) изпълнява command и заменя $(...) с output-а. Пример: VERSION=$(kubectl version --short | grep Server). По-read-able от backticks ``."
  },
  {
    "id": "bash-009",
    "topic": "Bash",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Pipeline `cmd1 | cmd2 | cmd3` при set -o pipefail — ако cmd2 fail-не, script-ът:",
    "options": [
      "Продължава, само exit code на cmd3 е важен",
      "Exit-ва веднага с failure (pipefail пропагира failure на всяка команда в pipeline)",
      "Продължава, но записва error в log",
      "Retry-ва failed command автоматично"
    ],
    "correct": 1,
    "explanation": "Без pipefail: pipeline exit code = exit code на ПОСЛЕДНАТА команда. Cmd2 може да fail-не тихо. С set -o pipefail: pipeline fail-ва ако ВСЯКА команда fail-не. Critical за безопасни scripts."
  },
  {
    "id": "bash-010",
    "topic": "Bash",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Bash for loop over array от servers — правилна форма:",
    "options": [
      "for server in $servers; do",
      "foreach server in servers; do",
      "for server in \"${servers[@]}\"; do",
      "for (server : servers); do"
    ],
    "correct": 2,
    "explanation": "\"${servers[@]}\" expand-ва array с proper quoting — всеки елемент е отделен word. $servers е само първия елемент. ${servers[*]} е един string. \"${servers[@]}\" е единствената safe форма."
  },
  {
    "id": "bash-011",
    "topic": "Bash",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Error message трябва да се пише в:",
    "options": [
      "stdout (>&1)",
      "Log file",
      "Няма значение",
      "stderr (>&2)"
    ],
    "correct": 3,
    "explanation": "Errors → stderr (>&2). Normal output → stdout. Разделянето позволява: cmd 2>/dev/null (suppress errors), cmd 2>error.log, cmd | grep pattern (само stdout се pipe-ва). Convention: echo 'Error' >&2"
  },
  {
    "id": "bash-012",
    "topic": "Bash",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Bash heredoc за multi-line string — правилна форма:",
    "options": [
      "cat <<EOF\nline1\nline2\nEOF",
      "echo \"\\nline1\\nline2\"",
      "printf 'line1\\nline2'",
      "echo -e 'line1\\nline2'"
    ],
    "correct": 0,
    "explanation": "Heredoc `cat <<EOF ... EOF` е стандартният начин за multi-line strings. Ползва се за kubectl apply, docker build, и всеки случай, изискващ multi-line input."
  },
  {
    "id": "bash-013",
    "topic": "Bash",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Bash функция се дефинира и извиква как?",
    "options": [
      "function def name() {} ... name(args)",
      "function name() { commands; } ... name arg1 arg2",
      "def name(args) { } ... call name(args)",
      "name = function() { } ... name()"
    ],
    "correct": 1,
    "explanation": "Bash function синтаксис: 'function name() { ... }' или по-кратко 'name() { ... }'. Извиква се с 'name arg1 arg2' — БЕЗ скоби! Аргументите са $1, $2... в тялото на функцията. Return = exit code (0 = success)."
  },
  {
    "id": "bash-014",
    "topic": "Bash",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Bash arithmetic: как се изчислява `a + b`?",
    "options": [
      "result=$a+$b",
      "result=`expr $a + $b`",
      "result=$(( a + b ))",
      "let result = a + b"
    ],
    "correct": 2,
    "explanation": "$(( expression )) е bash arithmetic expansion. result=$(( a + b )) е правилно и read-able. expr е legacy. let result=a+b работи, но е по-малко read-able."
  },
  {
    "id": "bash-015",
    "topic": "Bash",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Защо `set -u` е важен в production bash scripts?",
    "options": [
      "Ускорява script execution",
      "Enable unicode support",
      "Update PATH с system defaults",
      "Unset variable ще cause-не immediate error вместо тихо expansion до empty string"
    ],
    "correct": 3,
    "explanation": "Без -u: `${UNSET_VAR}/important/path` → `//important/path` (silent bug). С -u: `unbound variable: UNSET_VAR` → script exits. Типичен bug: rm -rf $DIR/ → rm -rf / ако DIR е unset."
  },
  {
    "id": "storage-001",
    "topic": "Storage Databases",
    "type": "mcq",
    "difficulty": "easy",
    "question": "Каква е основната разлика между Storage и Database?",
    "options": [
      "Storage = пространство за файлове/данни; Database = software layer за структуриране, querying и управление",
      "Storage е по-бързо от Database",
      "Database е само за SQL, Storage е за NoSQL",
      "Нямат разлика — синоними"
    ],
    "correct": 0,
    "explanation": "Storage е рафтът (AWS S3, SSD). Database е индекс системата (PostgreSQL, MongoDB). Database ИЗПОЛЗВА storage, но добавя структура, querying (SQL), transactions, indexing."
  },
  {
    "id": "storage-002",
    "topic": "Storage Databases",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Block storage се ползва за:",
    "options": [
      "Static website hosting",
      "База данни и OS дискове — бързо, random access, data на fixed-size blocks с addresses",
      "Video streaming и backups",
      "Shared team documents"
    ],
    "correct": 1,
    "explanation": "Block storage: data нарязана на fixed-size blocks с уникален адрес. Изключително бързо random I/O — идеален за databases и OS. AWS EBS, Ceph RBD са block storage. Аналог: подземен паркинг с numbered slots."
  },
  {
    "id": "storage-003",
    "topic": "Storage Databases",
    "type": "mcq",
    "difficulty": "easy",
    "question": "Object storage (AWS S3, Ceph RGW) е най-добре за:",
    "options": [
      "VM root disks",
      "Database storage backend",
      "Backups, static assets, images, logs — unlimited scale, flat namespace, metadata-rich",
      "Low-latency filesystem за applications"
    ],
    "correct": 2,
    "explanation": "Object storage: flat namespace (no directories), metadata per object, cheap at scale, immutable objects. Идеален за backups, logs, media, static assets. AWS S3, Azure Blob, GCS, Ceph RGW."
  },
  {
    "id": "storage-004",
    "topic": "Storage Databases",
    "type": "mcq",
    "difficulty": "medium",
    "question": "File storage (NFS, NAS) се ползва за:",
    "options": [
      "High-performance database backend",
      "Object storage equivalent за applications",
      "Block-level storage за VMs",
      "Shared filesystem достъп от много machines — documents, shared team files"
    ],
    "correct": 3,
    "explanation": "File storage: hierarchical (directories/files), accessible от много hosts. NFS, SMB. AWS EFS, Azure Files. К8s ReadWriteMany PVCs. По-бавно от block за databases, but shared access е key feature."
  },
  {
    "id": "storage-005",
    "topic": "Storage Databases",
    "type": "mcq",
    "difficulty": "medium",
    "question": "ACID properties за database transactions означава:",
    "options": [
      "Atomicity, Consistency, Isolation, Durability",
      "Availability, Consistency, Integrity, Distribution",
      "Atomicity, Caching, Indexing, Distribution",
      "Асинхронност, Consistency, Idempotency, Durability"
    ],
    "correct": 0,
    "explanation": "ACID: A=Atomicity (all or nothing), C=Consistency (valid state after transaction), I=Isolation (concurrent transactions don't interfere), D=Durability (committed data survives crash)."
  },
  {
    "id": "storage-006",
    "topic": "Storage Databases",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Разликата между SQL (PostgreSQL) и NoSQL (MongoDB, Cassandra):",
    "options": [
      "SQL е по-бавно, NoSQL е по-бързо",
      "SQL: structured schema, ACID, relations (JOIN). NoSQL: flexible schema, horizontal scale, eventual consistency",
      "SQL е за small data, NoSQL е за big data",
      "SQL е open-source, NoSQL е commercial"
    ],
    "correct": 1,
    "explanation": "SQL: relational tables, strict schema, ACID, JOINs — great for structured data with relations. NoSQL: flexible documents/graphs/key-value, easier horizontal scale, weaker consistency. Right tool for right job."
  },
  {
    "id": "storage-007",
    "topic": "Storage Databases",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Write-Ahead Log (WAL) в databases гарантира:",
    "options": [
      "По-бързи reads",
      "High availability при master failure",
      "Durability — операцията е записана в sequential log преди apply; recovery след crash e възможна",
      "Replication между replicas"
    ],
    "correct": 2,
    "explanation": "WAL: всяка write е append-нат в WAL ПРЕДИ да е applied към data files. При crash → replay WAL от checkpoint → recovery. PostgreSQL WAL, Kafka log, etcd WAL. Основа на durability."
  },
  {
    "id": "storage-008",
    "topic": "Storage Databases",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Database replication (primary/replica) решава кой проблем?",
    "options": [
      "По-бързи writes",
      "ACID transactions",
      "Disk space efficiency",
      "Read scaling и high availability — replicas serving reads, failover при primary failure"
    ],
    "correct": 3,
    "explanation": "Replication: primary handles writes, replicas serve reads (scale). При primary failure → replica promotes. Replication lag = eventual consistency window. Async vs sync replication = availability vs consistency trade-off."
  },
  {
    "id": "storage-009",
    "topic": "Storage Databases",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Database connection pooling (PgBouncer, HikariCP) решава кой проблем?",
    "options": [
      "Too many connections overhead — pool reuses connections, reduces connection cost",
      "Database replication management",
      "SQL query optimization",
      "Database schema migrations"
    ],
    "correct": 0,
    "explanation": "PostgreSQL: всяка connection е отделен process (overhead). Connection pool: small pool от reused connections за много application threads. PgBouncer: external pooler. HikariCP: Java built-in pool."
  },
  {
    "id": "storage-010",
    "topic": "Storage Databases",
    "type": "mcq",
    "difficulty": "hard",
    "question": "В Kubernetes, StatefulSet vs Deployment за databases — ключова разлика:",
    "options": [
      "StatefulSet е за production, Deployment за dev",
      "StatefulSet: stable pod identity + ordered startup/shutdown + persistent volumes per pod",
      "StatefulSet е по-бавен",
      "Deployment поддържа persistent storage, StatefulSet не"
    ],
    "correct": 1,
    "explanation": "StatefulSet: pod-0, pod-1 са stable names (не random hash). Ordered start/stop (pod-1 след pod-0). Persistent Volume per pod (не shared). Databases изискват тези гаранции — Deployment ги няма."
  },
  {
    "id": "storage-011",
    "topic": "Storage Databases",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Backup strategy '3-2-1 rule' означава:",
    "options": [
      "3 database replicas, 2 regions, 1 primary",
      "3 backups per day, 2 weeks retention, 1 monthly",
      "3 копия на data, 2 различни media types, 1 offsite copy",
      "3 cloud providers, 2 regions, 1 datacenter"
    ],
    "correct": 2,
    "explanation": "3-2-1: 3 copies (original + 2 backups), 2 media types (disk + tape/cloud), 1 offsite (different location). Гарантира recovery при локализирана disaster. Industry standard за backup strategy."
  },
  {
    "id": "storage-012",
    "topic": "Storage Databases",
    "type": "mcq",
    "difficulty": "easy",
    "question": "AWS S3 storage tier Glacier е за:",
    "options": [
      "Hot data — frequently accessed",
      "Real-time database backend",
      "Kubernetes persistent volumes",
      "Archival данни — много евтин, но бавен retrieve (часове до ден)"
    ],
    "correct": 3,
    "explanation": "Glacier: archival/cold storage. Много евтин ($0.004/GB/month). Retrieve: минути до часове. За compliance long-term retention (7 години финансови records). S3 Standard → S3 IA → Glacier за tiered cost."
  },
  {
    "id": "storage-013",
    "topic": "Storage Databases",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Database indexing е важно защото:",
    "options": [
      "Ускорява queries чрез B-tree/hash структури — без index: full table scan O(n), с index: O(log n)",
      "Намалява storage изисквания",
      "Гарантира ACID compliance",
      "Enables replication"
    ],
    "correct": 0,
    "explanation": "Index = data structure (B-tree) за faster lookup. `SELECT WHERE user_id=123` без index: scan всички rows. С index: O(log n) lookup. Trade-off: writes са по-бавни (index се обновява), reads са по-бързи."
  },
  {
    "id": "storage-014",
    "topic": "Storage Databases",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Database sharding означава:",
    "options": [
      "Replication на data между datacenters",
      "Horizontal partitioning — data е разделена между multiple database instances (shards) по shard key",
      "Vertical scaling на database server",
      "Database backup strategy"
    ],
    "correct": 1,
    "explanation": "Sharding: user_id 1-1000 → shard 1, 1001-2000 → shard 2. Horizontal scale за write-heavy workloads. Challenges: cross-shard queries, rebalancing, hotspot shards. MongoDB, Cassandra support native sharding."
  },
  {
    "id": "storage-015",
    "topic": "Storage Databases",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Retention tiering за logs (Hot/Warm/Cold) решава кой проблем?",
    "options": [
      "Data replication strategy",
      "Data encryption strategy",
      "Cost optimization — recent data (hot/fast/expensive) vs archival (cold/slow/cheap)",
      "Query performance optimization"
    ],
    "correct": 2,
    "explanation": "Retention tiers: Hot (30d, Loki/OpenSearch, full search, expensive) → Warm (1y, S3 Standard, cheap) → Cold (7y, S3 Glacier, compliance only, very cheap). Cost reduction: 100x за archival vs hot."
  },
  {
    "id": "aiml-001",
    "topic": "AI ML Basics",
    "type": "mcq",
    "difficulty": "easy",
    "question": "LLM (Large Language Model) работи на какъв принцип?",
    "options": [
      "Rule-based система с explicit decision trees",
      "Symbolic AI с logic rules",
      "Database lookup на training data",
      "Statistical prediction — предсказва следващия most-likely токен дадени всички предишни"
    ],
    "correct": 3,
    "explanation": "LLM не 'мисли' — предсказва. При всяка стъпка: кой токен е most likely следващ? Обучен върху огромно количество текст, моделът научава patterns. Изглежда като разбиране, но е statistic."
  },
  {
    "id": "aiml-002",
    "topic": "AI ML Basics",
    "type": "mcq",
    "difficulty": "medium",
    "question": "RAG (Retrieval-Augmented Generation) решава кой проблем на LLMs?",
    "options": [
      "LLMs знаят само training data — RAG добавя real-time retrieval от external knowledge base",
      "Бавно inference speed",
      "High cost на API calls",
      "Language translation accuracy"
    ],
    "correct": 0,
    "explanation": "LLM знае само training cutoff data. RAG: 1) embed query, 2) search vector DB за relevant documents, 3) provide context + query to LLM, 4) LLM generates grounded response. Enables fresh, specific knowledge."
  },
  {
    "id": "aiml-003",
    "topic": "AI ML Basics",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Vector database (Pinecone, Chroma, pgvector) се ползва за:",
    "options": [
      "SQL-like queries върху structured data",
      "Semantic similarity search — намиране на semantically similar текст чрез cosine similarity на embeddings",
      "Graph data relationships",
      "Time-series metrics storage"
    ],
    "correct": 1,
    "explanation": "Vector DB: text → embedding (numerical vector) → store. Query: embed search text → find nearest vectors → return similar documents. Основа на RAG и semantic search. cosine similarity мери семантична близост."
  },
  {
    "id": "aiml-004",
    "topic": "AI ML Basics",
    "type": "mcq",
    "difficulty": "easy",
    "question": "Context window в LLM означава:",
    "options": [
      "GUI прозорец за user interaction",
      "Training data size",
      "Максималният брой токени, видими на модела за един inference call",
      "Response length limit"
    ],
    "correct": 2,
    "explanation": "Context window е 'паметта' на LLM за един conversation/call. GPT-4: 128K tokens. Claude 3: 200K tokens. Извън прозореца — не помни. Memory management е отделен проблем (RAG, summarization)."
  },
  {
    "id": "aiml-005",
    "topic": "AI ML Basics",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Transformer архитектурата (основа на всички LLMs) ключово използва:",
    "options": [
      "Рекурентни neural networks (RNN) за sequential processing",
      "Конволюционни neural networks (CNN)",
      "Decision trees за token prediction",
      "Self-attention mechanism — всяка дума 'внимава' на всички останали за контекст"
    ],
    "correct": 3,
    "explanation": "Self-attention: при обработка на 'it' в 'server crashed because it ran out of memory' — attention учи да свърже 'it' с 'server'. Enables long-range dependencies. 'Attention Is All You Need' (Google, 2017)."
  },
  {
    "id": "aiml-006",
    "topic": "AI ML Basics",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Fine-tuning на LLM vs RAG — кога предпочиташ кое?",
    "options": [
      "Fine-tuning: промяна на model behavior/style. RAG: добавяне на fresh/specific knowledge без retraining",
      "Fine-tuning е по-евтино, затова винаги",
      "RAG е по-точно, затова винаги",
      "Нямат разлика за production use cases"
    ],
    "correct": 0,
    "explanation": "Fine-tuning: модел да отговаря в специфичен tone/format, domain knowledge бaked in, но expensive и knowledge е static (cutoff). RAG: retrieve fresh data per query, no retraining, flexible knowledge base."
  },
  {
    "id": "aiml-007",
    "topic": "AI ML Basics",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Temperature параметърът при LLM inference контролира:",
    "options": [
      "GPU temperature при generation",
      "Randomness/creativity — ниска temperature (0) = детерминистично, висока = по-творческо",
      "Response length",
      "Context window size"
    ],
    "correct": 1,
    "explanation": "Temperature 0: always chooses most likely token (deterministic, factual). Temperature 1+: по-random selections (creative, varied). За SRE automation: temperature 0 (predictable). За brainstorming: higher temperature."
  },
  {
    "id": "aiml-008",
    "topic": "AI ML Basics",
    "type": "mcq",
    "difficulty": "medium",
    "question": "RLHF (Reinforcement Learning from Human Feedback) в LLM training прави:",
    "options": [
      "Автоматизира training data collection",
      "Reduce-ва training time с reinforcement tricks",
      "Хора оценяват model responses → model е rewarded за helpful/safe outputs → aligns с human values",
      "Enables real-time learning от user feedback"
    ],
    "correct": 2,
    "explanation": "RLHF: хора оценяват AI responses (preference model). RL алгоритъмът update-ва model weights за по-preferred outputs. Прави LLMs по-helpful, harmless, honest (HHH). Причина ChatGPT е useful."
  },
  {
    "id": "aiml-009",
    "topic": "AI ML Basics",
    "type": "mcq",
    "difficulty": "easy",
    "question": "Embedding в AI/ML context е:",
    "options": [
      "Вграден код в HTML",
      "Model parameter optimization technique",
      "Data augmentation метод",
      "Numerical vector representation на text — semantically similar text е близо в vector space"
    ],
    "correct": 3,
    "explanation": "Embedding: text → dense numerical vector. 'server' и 'host' са близо в embedding space (semantically similar). 'server' и 'banana' са далеч. Основа за semantic search, RAG, clustering."
  },
  {
    "id": "aiml-010",
    "topic": "AI ML Basics",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Hallucination в LLMs означава:",
    "options": [
      "Модел генерира factually incorrect но confident-sounding информация",
      "Бавен response при heavy load",
      "Security vulnerability при prompt injection",
      "Memory leak при long conversations"
    ],
    "correct": 0,
    "explanation": "Hallucination: LLM 'измисля' факти, citations, code snippets с висока confidence. Причина: predicts plausible text, не searches truth. Mitigation: RAG (grounding), verification, human-in-the-loop."
  },
  {
    "id": "karp-deep-001",
    "topic": "Karpenter Deep",
    "type": "true_false",
    "difficulty": "easy",
    "question": "NodePool в Karpenter задава конкретен инстанс тип (например m6i.large), който трябва да бъде стартиран.",
    "options": [
      "Вярно",
      "Грешно"
    ],
    "correct": 1,
    "explanation": "Грешно. NodePool е 'политически документ' — той описва КАКВИ машини са ПОЗВОЛЕНИ (constraints), но не поръчва конкретен инстанс. Karpenter сам избира най-подходящия инстанс въз основа на scoring."
  },
  {
    "id": "karp-deep-002",
    "topic": "Karpenter Deep",
    "type": "mcq",
    "difficulty": "easy",
    "question": "Каква е основната разлика между NodePool и NodeClass в Karpenter?",
    "options": [
      "NodePool управлява AWS-специфична конфигурация, NodeClass управлява scheduling политиката",
      "NodePool дефинира scheduling политиката, NodeClass съдържа AWS-специфична конфигурация (AMI, subnet, security groups)",
      "NodePool и NodeClass са синоними и взаимозаменяеми",
      "NodePool се използва само за spot инстанси, NodeClass — само за on-demand"
    ],
    "correct": 1,
    "explanation": "NodePool = scheduling политика (какви машини са позволени, capacity type и т.н.). NodeClass = AWS-специфична конфигурация (AMI, subnet, security groups, instance profile). NodePool референцира NodeClass чрез nodeClassRef. Разделението позволява преизползване на NodeClass от множество NodePool-и."
  },
  {
    "id": "karp-deep-003",
    "topic": "Karpenter Deep",
    "type": "mcq",
    "difficulty": "easy",
    "question": "Какво означава CRD в контекста на Karpenter?",
    "options": [
      "Cloud Resource Descriptor — описание на облачните ресурси",
      "Cluster Replication Driver — механизъм за репликация",
      "Custom Resource Definition — нов API тип, добавен към Kubernetes",
      "Container Runtime Definition — дефиниция на container runtime"
    ],
    "correct": 2,
    "explanation": "CRD (Custom Resource Definition) е начин да добавиш нов API тип към Kubernetes. NodePool и NodeClass са CRD-та — те разширяват Kubernetes API и позволяват на Karpenter да управлява собствени обекти."
  },
  {
    "id": "karp-deep-004",
    "topic": "Karpenter Deep",
    "type": "mcq",
    "difficulty": "easy",
    "question": "При spot interruption AWS изпраща предупреждение преди да прекрати инстанса. Колко минути предупреждение получава Karpenter?",
    "options": [
      "30 минути",
      "5 минути",
      "10 минути",
      "2 минути"
    ],
    "correct": 3,
    "explanation": "AWS изпраща 2-минутно предупреждение (spot interruption notice). Karpenter получава това събитие, cordons нода, евакуира подовете gracefully и провижнира нов нод — всичко в рамките на 2 минути."
  },
  {
    "id": "karp-deep-005",
    "topic": "Karpenter Deep",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Karpenter обработва spot interruption. Какъв е правилният ред на операциите?",
    "options": [
      "Cordon нод → евакуира подове gracefully → провижнира нов нод → подовете се пререзервират",
      "Провижнира нов нод → cordon стар нод → евакуира подове",
      "Евакуира подове → cordon нод → провижнира нов нод",
      "Изтрива нода директно → подовете стават Pending → manual intervention"
    ],
    "correct": 0,
    "explanation": "Правилната последователност: Karpenter получава 2-минутното предупреждение → cordon нода (спира нови подове) → евакуира съществуващите подове gracefully → провижнира нов нод → подовете се пререзервират. Без Karpenter подовете биха останали Pending до ръчна намеса."
  },
  {
    "id": "karp-deep-006",
    "topic": "Karpenter Deep",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Какъв е редът на pipeline стъпките, които Karpenter изпълнява при нужда от нов нод?",
    "options": [
      "Score options → Generate options → Load NodePool → Filter options → Launch",
      "Load NodePool → Extract constraints → Generate AWS instance options → Filter options → Score options → Launch best instance",
      "Generate AWS options → Load NodePool → Filter → Score → Launch",
      "Extract constraints → Load NodePool → Score → Filter → Launch"
    ],
    "correct": 1,
    "explanation": "Точният pipeline: Load NodePool → Extract constraints → Generate AWS instance options → Filter options → Score options → Launch best instance. NodePool е входът на pipeline-а, а не изходът."
  },
  {
    "id": "karp-deep-007",
    "topic": "Karpenter Deep",
    "type": "mcq",
    "difficulty": "medium",
    "question": "NodePool има constraint kubernetes.io/arch: amd64. Какво изключва това?",
    "options": [
      "Само x86 инстанси",
      "Само Intel инстанси, AMD е позволен",
      "ARM и Graviton инстанси са изключени",
      "Изключва spot инстанси с amd64 архитектура"
    ],
    "correct": 2,
    "explanation": "kubernetes.io/arch: amd64 означава, че само x86_64 инстанси са позволени. Това изключва ARM базирани инстанси като AWS Graviton (a1, m6g, c6g, r6g фамилии). Graviton предлага по-добра цена/производителност за много workloads, затова изборът на архитектура е важен."
  },
  {
    "id": "karp-deep-008",
    "topic": "Karpenter Deep",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Кой от следните scoring фактори е задължително условие (must-pass), а не оптимизационен фактор?",
    "options": [
      "Cost (цена на инстанса)",
      "Bin packing efficiency",
      "Disruption risk",
      "Fit (подът трябва да се събере на нода)"
    ],
    "correct": 3,
    "explanation": "Fit е задължително условие — подът ТРЯБВА да се събере на нода (CPU, памет, GPU и т.н.). Ако не се събере, инстансът се елиминира. Cost, bin packing и disruption risk са оптимизационни фактори, използвани за класиране сред валидните опции."
  },
  {
    "id": "karp-deep-009",
    "topic": "Karpenter Deep",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Защо Karpenter предпочита bin packing (много подове на един голям нод) пред множество малки нодове?",
    "options": [
      "Защото пакетирането на 8 пода на 1 голям инстанс е по-евтино от 8 малки инстанса",
      "Защото big нодовете имат по-добра мрежова латентност",
      "Защото малките инстанси не поддържат spot",
      "Защото Kubernetes scheduler не може да работи с повече от 100 нода"
    ],
    "correct": 0,
    "explanation": "Bin packing минимизира разходите: 8 пода на 1 голям инстанс е значително по-евтино от 8 отделни инстанса (всеки с overhead за OS, агенти и т.н.). Karpenter оптимизира плътността на подовете, за да намали броя на нодовете и съответно разходите."
  },
  {
    "id": "karp-deep-010",
    "topic": "Karpenter Deep",
    "type": "true_false",
    "difficulty": "medium",
    "question": "Karpenter автоматично извършва consolidation — ако workload може да се събере на по-малко нодове, той cordon-ва и евакуира нодове без ръчна намеса.",
    "options": [
      "Вярно",
      "Грешно"
    ],
    "correct": 0,
    "explanation": "Вярно. Consolidation е автоматичен процес: Karpenter сканира клъстера → открива underutilized нодове → симулира дали workload-ът може да се събере другаде → ако да, cordon-ва нода и евакуира подовете (спазвайки PDB) → заменя с по-малко/по-малки нодове."
  },
  {
    "id": "karp-deep-011",
    "topic": "Karpenter Deep",
    "type": "mcq",
    "difficulty": "medium",
    "question": "PodDisruptionBudget (PDB) с maxUnavailable: 0 какво ще направи при опит за consolidation?",
    "options": [
      "Karpenter ще игнорира PDB и ще евакуира подовете",
      "Consolidation ще бъде блокирана — никой под не може да бъде евакуиран",
      "PDB важи само за rolling updates, не за consolidation",
      "Karpenter ще изчака 10 минути и след това ще продължи"
    ],
    "correct": 1,
    "explanation": "maxUnavailable: 0 означава, че нито един под от тази група не може да бъде недостъпен едновременно. Karpenter спазва PDB — ако eviction би нарушила PDB, consolidation е блокирана. Това е важен механизъм за защита на критични workloads от нежелани прекъсвания."
  },
  {
    "id": "karp-deep-012",
    "topic": "Karpenter Deep",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Какво прави karpenter.sh/capacity-type: [spot, on-demand] в NodePool?",
    "options": [
      "Стартира само spot инстанси, on-demand е игнориран",
      "Стартира spot и on-demand едновременно за висока наличност",
      "Karpenter опитва spot първо; ако spot не е наличен, се връща на on-demand",
      "Дефинира, че spot инстансите имат по-висок приоритет при scoring, но on-demand се стартира по-бързо"
    ],
    "correct": 2,
    "explanation": "Посочването на [spot, on-demand] в capacity-type означава, че Karpenter ще опита spot първо (по-евтино), и ще използва on-demand като fallback. Само spot означава без fallback — по-рисково, но по-евтино."
  },
  {
    "id": "karp-deep-013",
    "topic": "Karpenter Deep",
    "type": "fill_blank",
    "difficulty": "medium",
    "question": "В scoring модела на Karpenter, spot инстансите се оценяват с по-висок ________ в сравнение с on-demand инстанси.",
    "options": [
      "bin packing efficiency",
      "disruption risk",
      "fit score",
      "subnet affinity"
    ],
    "correct": 1,
    "explanation": "Spot инстансите имат по-висок disruption risk — AWS може да ги прекрати с 2-минутно предупреждение. On-demand инстансите са стабилни и имат нисък disruption risk. Karpenter балансира между цена (spot е по-евтино) и стабилност (on-demand е по-надеждно) при scoring."
  },
  {
    "id": "karp-deep-014",
    "topic": "Karpenter Deep",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Cluster Autoscaler (CA) и Karpenter се различават фундаментално по подхода си. Кое твърдение описва КЛЮЧОВАТА архитектурна разлика?",
    "options": [
      "CA поддържа spot инстанси, Karpenter — само on-demand",
      "Karpenter изисква Kubernetes 1.28+, CA поддържа по-стари версии",
      "CA е по-бърз от Karpenter, защото не прави scoring",
      "CA работи с предварително дефинирани node groups (ASG), Karpenter директно провижнира инстанси без node groups"
    ],
    "correct": 3,
    "explanation": "Cluster Autoscaler мащабира предварително дефинирани AWS Auto Scaling Groups — трябва да знаеш предварително какви типове инстанси ще ти трябват. Karpenter директно извиква EC2 Fleet API и може да избира измежду стотици инстанс типове динамично. Това позволява много по-гъвкав и оптимален избор."
  },
  {
    "id": "karp-deep-015",
    "topic": "Karpenter Deep",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Consolidation симулира дали workload може да се събере другаде. Какво точно симулира Karpenter?",
    "options": [
      "Дали съществуващите нодове (или по-малко/по-малки нови нодове) могат да поемат подовете от underutilized нода, спазвайки всички scheduling constraints",
      "Дали подовете ще минат OPA admission policies на новия нод",
      "Дали AWS има капацитет за заместващия инстанс в AZ-а",
      "Дали PVC-тата ще се remount успешно на новия нод"
    ],
    "correct": 0,
    "explanation": "Karpenter симулира пълния scheduling: взима подовете от underutilized нода и проверява дали те могат да се наредят на съществуващи нодове или на по-малко/по-малки нови нодове, спазвайки всички constraints (nodeAffinity, tolerations, resource requests, topologySpreadConstraints и т.н.). Само ако симулацията е успешна, се пристъпва към реална евакуация."
  },
  {
    "id": "karp-deep-016",
    "topic": "Karpenter Deep",
    "type": "fill_blank",
    "difficulty": "hard",
    "question": "NodePool референцира NodeClass чрез полето ________ в своята spec.",
    "options": [
      "instanceClassRef",
      "nodeClassRef",
      "awsNodeRef",
      "providerRef"
    ],
    "correct": 1,
    "explanation": "NodePool използва nodeClassRef за да посочи коя NodeClass да използва. Това разделение позволява множество NodePool-и да споделят една NodeClass (напр. един NodeClass за prod subnet/AMI конфигурация, но различни NodePool-и за различни workload типове с различни capacity-type или instance families)."
  },
  {
    "id": "karp-deep-017",
    "topic": "Karpenter Deep",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Един нод е 90% idle. Karpenter решава да го consolide. В какъв случай процесът ще се провали дори при успешна симулация?",
    "options": [
      "Ако нодът е on-demand инстанс",
      "Ако PDB с maxUnavailable: 0 защитава подовете на нода и eviction би нарушила бюджета",
      "Ако подовете нямат resource requests зададени",
      "Ако нодът е в зона us-east-1a вместо us-east-1b"
    ],
    "correct": 1,
    "explanation": "Дори симулацията да покаже, че подовете могат да се наредят другаде, Karpenter трябва да евакуира подовете gracefully чрез Eviction API. Ако PDB с maxUnavailable: 0 е активен, Eviction API ще откаже заявката и consolidation ще бъде блокирана. Karpenter спазва PDB — не ги заобикаля."
  },
  {
    "id": "karp-deep-018",
    "topic": "Karpenter Deep",
    "type": "true_false",
    "difficulty": "hard",
    "question": "Ако в NodePool са зададени node.kubernetes.io/instance-type constraints, Karpenter ще разгледа САМО тези типове инстанси и никакви други, независимо от cost оптимизацията.",
    "options": [
      "Вярно",
      "Грешно"
    ],
    "correct": 0,
    "explanation": "Вярно. node.kubernetes.io/instance-type е hard constraint — Karpenter ще филтрира и ще разглежда САМО посочените инстанс фамилии/типове. Scoring (cost, bin packing) се прилага само върху множеството от допустими инстанси след филтриране. Ако искаш Karpenter да избира свободно за оптимална цена, не задавай тесни instance-type constraints."
  },
  {
    "id": "tf-deep-001",
    "topic": "Terraform Deep",
    "type": "mcq",
    "difficulty": "easy",
    "question": "Какво означава идемпотентност в контекста на Terraform?",
    "options": [
      "Всяко приложение на кода създава нови ресурси",
      "Terraform автоматично прилага промени без потвърждение",
      "Прилагането на един и същи код 10 пъти дава същия резултат като 1 път",
      "Ресурсите се изтриват и създават отново при всяко apply"
    ],
    "correct": 2,
    "explanation": "Идемпотентността означава, че многократното прилагане на един и същи код дава идентичен резултат. Първото apply създава ресурсите, а всяко следващо отговаря 'no changes needed' — при условие, че кодът не е променен и няма дрейф."
  },
  {
    "id": "tf-deep-002",
    "topic": "Terraform Deep",
    "type": "mcq",
    "difficulty": "easy",
    "question": "Какво е 'дрейф' (drift) в Terraform?",
    "options": [
      "Бавно изпълнение на terraform plan поради голям брой ресурси",
      "Автоматично мигриране на state файл между версии",
      "Конфигурация, при която ресурсите се прилагат в грешен ред",
      "Разлика между текущото реално състояние в облака и кода, без Terraform да знае"
    ],
    "correct": 3,
    "explanation": "Дрейфът възниква когато реалността (облакът) се разминава с кода без Terraform да е участвал в промяната — например ръчно добавено security group правило в AWS Console. Terraform засича дрейфа при план, сравнявайки cloud API отговора с state файла."
  },
  {
    "id": "tf-deep-003",
    "topic": "Terraform Deep",
    "type": "mcq",
    "difficulty": "easy",
    "question": "Какво е имплицитна зависимост в Terraform?",
    "options": [
      "Зависимост, която Terraform открива автоматично от референции в кода",
      "Зависимост, декларирана чрез depends_on",
      "Зависимост между два модула в различни workspace-а",
      "Зависимост, която причинява циклична грешка"
    ],
    "correct": 0,
    "explanation": "Имплицитна зависимост се създава автоматично, когато Terraform забележи референция в кода — например subnet_id = aws_subnet.main.id. Terraform разбира, че subnet трябва да съществува преди ресурса, който го реферира."
  },
  {
    "id": "tf-deep-004",
    "topic": "Terraform Deep",
    "type": "mcq",
    "difficulty": "easy",
    "question": "Кой от следните инструменти се използва за заключване на remote state и предотвратяване на едновременни промени?",
    "options": [
      "S3 Bucket Versioning",
      "DynamoDB таблица",
      "AWS IAM Policy",
      "CloudWatch Alarm"
    ],
    "correct": 1,
    "explanation": "DynamoDB таблицата се използва за state locking при remote backend с S3. Когато един потребител изпълнява terraform apply, DynamoDB записва заключване, което блокира всеки друг да прилага промени едновременно, предотвратявайки корупция на state файла."
  },
  {
    "id": "tf-deep-005",
    "topic": "Terraform Deep",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Имате RDS инстанция, създадена ръчно в AWS. Искате да я управлявате чрез Terraform без да я изтривате и създавате отново. Кой е правилният подход?",
    "options": [
      "Добавяте resource блока и изпълнявате terraform apply — Terraform автоматично разпознава съществуващия ресурс",
      "Добавяте lifecycle { create_before_destroy = true } и изпълнявате apply",
      "Използвате terraform import, за да свържете съществуващия ресурс с resource блока в кода",
      "Редактирате terraform.tfstate ръчно, за да добавите ресурса"
    ],
    "correct": 2,
    "explanation": "terraform import е правилният начин за вкарване на вече съществуващ ресурс под управление на Terraform без унищожаване и пресъздаване. Terraform apply без предварителен import ще върне грешка 'AlreadyExists'. Ръчното редактиране на state файла е опасна практика."
  },
  {
    "id": "tf-deep-006",
    "topic": "Terraform Deep",
    "type": "mcq",
    "difficulty": "medium",
    "question": "При изпълнение на terraform apply, операцията се проваля на стъпка 6 от 10. Какво е верно за state файла след неуспеха?",
    "options": [
      "State файлът е празен — Terraform прави rollback на всички промени",
      "State файлът съдържа всички 10 ресурса, включително тези, които не са създадени",
      "State файлът е повреден и трябва да се възстанови от backup",
      "State файлът съдържа само ресурсите, успешно създадени преди неуспеха (1-5)"
    ],
    "correct": 3,
    "explanation": "Terraform НЕ прави rollback. При провал state файлът е консистентен — съдържа ресурсите, успешно създадени до момента на грешката (1-5). Ресурси 6-10 не са опитани и не са в state. Правилното действие е да се отстрани причината за грешката и да се изпълни terraform apply отново."
  },
  {
    "id": "tf-deep-007",
    "topic": "Terraform Deep",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Колко от следните ресурси Terraform ще създаде ЕДНОВРЕМЕННО: VPC, subnet_a (зависи от VPC), subnet_b (зависи от VPC), security_group (зависи от VPC), EC2 instance (зависи от всички три)?",
    "options": [
      "Само subnet_a, subnet_b и security_group се създават едновременно (след VPC)",
      "Всички 5 ресурса се създават едновременно",
      "Само VPC, след него всичко останало едновременно",
      "Всеки ресурс се създава последователно в реда на деклариране"
    ],
    "correct": 0,
    "explanation": "Terraform изгражда DAG (Directed Acyclic Graph) и изпълнява паралелно всичко без взаимни зависимости. Първо се създава VPC. След него subnet_a, subnet_b и security_group нямат зависимости помежду си и се създават едновременно. EC2 instance изчаква всичките три."
  },
  {
    "id": "tf-deep-008",
    "topic": "Terraform Deep",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Имате ECS сервис с auto-scaling, който постоянно мени desired_count. Как елиминирате постоянните промени в terraform plan?",
    "options": [
      "Задавате desired_count = 0 в кода",
      "Добавяте lifecycle { ignore_changes = [desired_count] } към ресурса",
      "Деактивирате auto-scaling преди всяко terraform apply",
      "Използвате terraform apply -refresh=false"
    ],
    "correct": 1,
    "explanation": "lifecycle ignore_changes указва на Terraform да игнорира промени в определени атрибути, управлявани от външни системи. В случая desired_count се управлява от auto-scaling и постоянно се мени — без ignore_changes Terraform ще се опитва да го 'поправи' при всяко apply."
  },
  {
    "id": "tf-deep-009",
    "topic": "Terraform Deep",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Какво се случва с ВСИЧКИ зависими ресурси, когато Terraform трябва да пресъздаде VPC (не in-place update)?",
    "options": [
      "Само VPC се пресъздава; зависимите ресурси се обновяват автоматично",
      "Terraform пита потребителя кои зависими ресурси да пресъздаде",
      "Всички зависими ресурси (subnets, instances и т.н.) също се пресъздават — cascade replacement",
      "Зависимите ресурси получават грешка и трябва да се импортират ръчно"
    ],
    "correct": 2,
    "explanation": "Каскадно заместване (cascade replacement): когато ресурс трябва да се пресъздаде, ВСИЧКО, което зависи от него, също се пресъздава. Пресъздаване на VPC изисква нови subnets (нужен е нов vpc_id), а новите subnets изискват нови EC2 инстанции (нужен е нов subnet_id). Цялата верига се заменя."
  },
  {
    "id": "tf-deep-010",
    "topic": "Terraform Deep",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Кога е ЗАДЪЛЖИТЕЛНО да използвате depends_on вместо да разчитате на имплицитни зависимости?",
    "options": [
      "Когато два ресурса са в различни .tf файлове",
      "Когато използвате модули от Terraform Registry",
      "Когато работите с множество workspace-а",
      "Когато ресурс трябва да изчака друг, но не го реферира директно в конфигурацията"
    ],
    "correct": 3,
    "explanation": "depends_on е необходим за неочевидни зависимости, при които ресурсът не реферира директно другия. Класически пример: Lambda функция трябва IAM политика да е прикачена преди стартиране, но Lambda resource блокът не съдържа референция към IAM политиката — Terraform не може да открие зависимостта автоматично."
  },
  {
    "id": "tf-deep-011",
    "topic": "Terraform Deep",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Terraform провежда apply, но RDS инстанцията timeout-ва на минута 10 (операцията отнема 15 минути). Какво е опасното в тази ситуация?",
    "options": [
      "RDS може да съществува в AWS, но да НЕ е в state файла, причинявайки 'DBInstanceAlreadyExists' при следващото apply",
      "Няма опасност — Terraform автоматично изтрива неуспешния ресурс от AWS",
      "State файлът се повреди необратимо при timeout",
      "Всички предишни ресурси от apply-то се изтриват автоматично"
    ],
    "correct": 0,
    "explanation": "Опасен сценарий: ресурсът може реално да съществува в AWS (стартирал е, но не е завършил преди timeout-а), но да не е записан в state файла. При следващото apply Terraform ще се опита да го създаде отново и ще получи 'DBInstanceAlreadyExists'. Решението е terraform import."
  },
  {
    "id": "tf-deep-012",
    "topic": "Terraform Deep",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Какво прави terraform apply -refresh-only?",
    "options": [
      "Прилага само новите ресурси, без да обновява съществуващите",
      "Обновява state файла да отразява реалното текущо състояние в облака, без да прави инфраструктурни промени",
      "Изтрива и пресъздава всички ресурси с нова конфигурация",
      "Синхронизира terraform.tfvars с remote backend"
    ],
    "correct": 1,
    "explanation": "-refresh-only обновява state файла, за да съответства на реалността в облака — без да прилага или отменя промени в инфраструктурата. Използва се за легитимиране на ръчни промени (дрейф), когато искате Terraform да ги 'приеме' вместо да ги изтрие."
  },
  {
    "id": "tf-deep-013",
    "topic": "Terraform Deep",
    "type": "true_false",
    "difficulty": "medium",
    "question": "Terraform поддържа автоматичен rollback — ако apply се провали, всички вече създадени ресурси от текущото apply се изтриват автоматично.",
    "options": [
      "Вярно",
      "Грешно"
    ],
    "correct": 1,
    "explanation": "Грешно. Terraform е forward-only инструмент и НЕ поддържа rollback. При провал state файлът отразява ресурсите, успешно създадени до момента на грешката. За 'връщане назад' трябва да се върне предишната версия на кода и да се изпълни ново apply."
  },
  {
    "id": "tf-deep-014",
    "topic": "Terraform Deep",
    "type": "true_false",
    "difficulty": "medium",
    "question": "State файлът на Terraform може да служи като резервно копие (backup) на инфраструктурата — ако облачните ресурси се загубят, те могат да се възстановят от него.",
    "options": [
      "Вярно",
      "Грешно"
    ],
    "correct": 1,
    "explanation": "Грешно. State файлът е КАРТА на реалността — Terraform го използва за да знае кои ресурси управлява. Ако облачните ресурси се загубят, state файлът само ще се опита да ги пресъздаде при следващо apply (ако кодът е налице). State файлът не съдържа самите данни, само метаданни."
  },
  {
    "id": "tf-deep-015",
    "topic": "Terraform Deep",
    "type": "true_false",
    "difficulty": "hard",
    "question": "Ако ръчно изтриете ресурс от AWS Console (без да го изтриете от Terraform код и state), следващото terraform plan ще покаже, че ресурсът трябва да се СЪЗДАДЕ отново.",
    "options": [
      "Вярно",
      "Грешно"
    ],
    "correct": 0,
    "explanation": "Вярно. Terraform сравнява желаното състояние (кода) с реалното (cloud API). Ако ресурсът е в кода и state файла, но не съществува в AWS, Terraform ще планира неговото пресъздаване. Това е обратният сценарий на дрейфа — реалността е 'зад' кода, не 'пред' него."
  },
  {
    "id": "tf-deep-016",
    "topic": "Terraform Deep",
    "type": "true_false",
    "difficulty": "easy",
    "question": "Terraform е процедурен инструмент — изпълнява инструкциите в реда, в който са написани в .tf файловете.",
    "options": [
      "Вярно",
      "Грешно"
    ],
    "correct": 1,
    "explanation": "Грешно. Terraform е декларативен инструмент. Вие описвате ЖЕЛАНОТО крайно състояние, не последователността от стъпки. Terraform сам определя реда на изпълнение чрез DAG (граф на зависимостите) и изпълнява паралелно всичко, което е независимо."
  },
  {
    "id": "tf-deep-017",
    "topic": "Terraform Deep",
    "type": "fill_blank",
    "difficulty": "hard",
    "question": "При два екипа, изпълняващи terraform apply едновременно върху един и същи state файл без защита, може да настъпи ________ на state файла.",
    "options": [
      "корупция (corruption)",
      "автоматично сливане (auto-merge)",
      "версиониране (versioning)",
      "изолация (isolation)"
    ],
    "correct": 0,
    "explanation": "Едновременното apply без state locking може да доведе до корупция на state файла — двата процеса може да запишат конфликтни версии. Затова production практиката изисква remote state с DynamoDB locking (AWS), което гарантира, че само един apply може да се изпълнява в даден момент."
  },
  {
    "id": "tf-deep-018",
    "topic": "Terraform Deep",
    "type": "fill_blank",
    "difficulty": "hard",
    "question": "Когато Terraform открие циклична зависимост между ресурси (ресурс A зависи от B, а B зависи от A), той връща грешка '________'. Решението е ________ ресурсите.",
    "options": [
      "Cycle error / разделяне на",
      "Deadlock error / обединяване на",
      "Dependency error / преименуване на",
      "Graph error / импортиране на"
    ],
    "correct": 0,
    "explanation": "Циклична зависимост в DAG-а причинява 'Cycle error'. Terraform не може да определи ред на изпълнение, когато A чака B и B чака A. Решението е рефакториране — разделяне на ресурсите или въвеждане на трети ресурс, за да се счупи цикълът."
  },
  {
    "id": "flux-001",
    "topic": "Flux GitOps",
    "type": "true_false",
    "difficulty": "easy",
    "question": "В GitOps Git е единственият източник на истина — каквото е одобрено и слято в Git, това става реалното състояние на Kubernetes клъстера.",
    "options": [
      "Вярно",
      "Грешно"
    ],
    "correct": 0,
    "explanation": "Това е основният принцип на GitOps. Git е единственият source of truth — Flux непрекъснато съгласува клъстера с декларираното в Git."
  },
  {
    "id": "flux-002",
    "topic": "Flux GitOps",
    "type": "mcq",
    "difficulty": "easy",
    "question": "Кой модел използва Flux за синхронизиране с Git репозиторията?",
    "options": [
      "Push модел — CI пуска промени директно в клъстера",
      "Webhook модел — Git известява Flux при всяка промяна",
      "Pull модел — Flux сам изтегля промени от Git",
      "Sync модел — двупосочна синхронизация между Git и клъстера"
    ],
    "correct": 2,
    "explanation": "Flux използва pull модел — контролерите в клъстера периодично (по подразбиране на всяка минута) проверяват Git за промени. CI системата само пуска код в Git, Flux сам решава кога да го приложи."
  },
  {
    "id": "flux-003",
    "topic": "Flux GitOps",
    "type": "mcq",
    "difficulty": "easy",
    "question": "Някой изпълни 'kubectl scale deployment app --replicas=10', но в Git е декларирано replicas: 3. Какво ще направи Flux?",
    "options": [
      "Ще запази 10 реплики, защото това е текущото желано ниво",
      "Ще изпрати alert, но няма да промени нищо",
      "Ще обнови Git с replicas: 10 автоматично",
      "Ще върне обратно към 3 реплики, защото Git е source of truth"
    ],
    "correct": 3,
    "explanation": "Flux reconciliation е ключова концепция — при всеки цикъл сравнява Git с клъстера. Намерената разлика (drift) се коригира в посока на Git. Ръчните промени се реверсират."
  },
  {
    "id": "flux-004",
    "topic": "Flux GitOps",
    "type": "true_false",
    "difficulty": "easy",
    "question": "Flux работи като отделен сървър извън Kubernetes клъстера, който следи Git и изпраща промени към клъстера.",
    "options": [
      "Вярно",
      "Грешно"
    ],
    "correct": 1,
    "explanation": "Flux е набор от контролери, изпълняващи се ВЪТРЕ в клъстера, не извън него. Това е ключово за pull модела — контролерите живеят в клъстера и сами изтеглят промените от Git."
  },
  {
    "id": "flux-005",
    "topic": "Flux GitOps",
    "type": "mcq",
    "difficulty": "easy",
    "question": "Кой контролер на Flux отговаря за наблюдение на Git и Helm репозитории?",
    "options": [
      "Source Controller",
      "Kustomize Controller",
      "Helm Controller",
      "Image Automation Controller"
    ],
    "correct": 0,
    "explanation": "Source Controller е отговорен за следенето на Git репозитории, Helm репозитории и OCI артефакти. Той подготвя source артефактите, които другите контролери консумират."
  },
  {
    "id": "flux-006",
    "topic": "Flux GitOps",
    "type": "mcq",
    "difficulty": "medium",
    "question": "В зряла GitOps среда имате нужда от спешен hotfix в production. Кой е правилният подход?",
    "options": [
      "helm upgrade --install директно в production клъстера за бързина",
      "Commit в Git с промяната, Flux автоматично прилага",
      "kubectl apply -f patch.yaml директно в клъстера",
      "Временно спиране на Flux, ръчна промяна, след това рестарт на Flux"
    ],
    "correct": 1,
    "explanation": "Дори при спешни случаи правилният подход е commit в Git. Flux ще приложи промяната в рамките на следващия reconciliation цикъл (~1 минута). Директните helm/kubectl команди ще бъдат реверсирани."
  },
  {
    "id": "flux-007",
    "topic": "Flux GitOps",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Какво представлява HelmRelease CRD в Flux?",
    "options": [
      "Алтернативен формат на Helm chart без YAML",
      "Механизъм за автоматично версиониране на Helm charts",
      "Декларативен начин да управлявате Helm release чрез Git вместо с ръчни helm команди",
      "Замяна на Helm с нативни Kubernetes манифести"
    ],
    "correct": 2,
    "explanation": "HelmRelease е CRD, с който описвате desired state — кой chart, коя версия, кои values. Helm Controller вижда тази декларация и изпълнява необходимите helm операции. Не се налага да пишете 'helm upgrade --install' ръчно."
  },
  {
    "id": "flux-008",
    "topic": "Flux GitOps",
    "type": "mcq",
    "difficulty": "medium",
    "question": "CI pipeline изгражда нов Docker image my-app:1.5.3. Кой Flux компонент може да автоматизира обновяването на image тага в Git и последващото деплойване?",
    "options": [
      "Source Controller",
      "Kustomize Controller",
      "Helm Controller",
      "Image Automation Controller"
    ],
    "correct": 3,
    "explanation": "Image Automation Controller е опционален компонент, който открива нови image тагове, обновява Git с новия таг (commit), и по този начин тригерира нов reconciliation цикъл и деплоймент."
  },
  {
    "id": "flux-009",
    "topic": "Flux GitOps",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Кое от следните НЕ е решен проблем от Flux?",
    "options": [
      "Управление на secrets и тяхното сигурно съхранение в Git",
      "Автоматично реверсиране на ръчни kubectl промени",
      "Управление на Helm releases декларативно",
      "Синхронизиране на клъстера с Git при всяка промяна"
    ],
    "correct": 0,
    "explanation": "Flux не решава проблема със secrets management. Нужни са допълнителни инструменти (Sealed Secrets, External Secrets Operator, Vault). Flux гарантира само че одобреното в Git е реалното клъстер-състояние — не и дали практиките са сигурни."
  },
  {
    "id": "flux-010",
    "topic": "Flux GitOps",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Вашият екип е предимно platform engineering, предпочита минимален operational overhead и работи основно с YAML. Flux или Argo CD?",
    "options": [
      "Argo CD е по-подходящ заради по-добрия UI",
      "Flux е по-подходящ — лек, Kubernetes-native, по-малко компоненти",
      "Двата инструмента са идентични по функционалност и overhead",
      "Нито един не е подходящ без допълнителна CI/CD система"
    ],
    "correct": 1,
    "explanation": "Flux е предпочитан от platform engineering екипи заради лекотата, Kubernetes-native дизайна и силната Helm интеграция. Argo CD е по-подходящ когато developer self-service и визуализация са приоритет."
  },
  {
    "id": "flux-011",
    "topic": "Flux GitOps",
    "type": "true_false",
    "difficulty": "medium",
    "question": "В GitOps модел с Flux, CI системата (GitHub Actions, Jenkins) трябва да има директен достъп до Kubernetes клъстера, за да деплойва промени.",
    "options": [
      "Вярно",
      "Грешно"
    ],
    "correct": 1,
    "explanation": "В pull модела на Flux CI системата само пуска промени в Git — тя не се нуждае от достъп до клъстера. Flux сам изтегля и прилага промените. Това е основно предимство за сигурността."
  },
  {
    "id": "flux-012",
    "topic": "Flux GitOps",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Как се извършва GitOps promotion (прехвърляне на валидирана версия от staging в production) с Flux?",
    "options": [
      "Flux автоматично копира всички ресурси от staging namespace в production",
      "Изпълнявате 'flux promote --from=staging --to=production'",
      "Обновявате image тага в production Git директория/branch, Flux открива и прилага",
      "Правите kubectl port-forward и копирате deployment манифестите"
    ],
    "correct": 2,
    "explanation": "GitOps promotion означава промяна в Git — обновявате image тага или конфигурацията в production директорията/branch-а. Flux открива разликата и прилага промяната. Не е необходим директен достъп до клъстера."
  },
  {
    "id": "flux-013",
    "topic": "Flux GitOps",
    "type": "true_false",
    "difficulty": "medium",
    "question": "Flux решава всички аспекти на безопасно деплойване — PR review процеси, branch protection, тестване и мониторинг са вградени в него.",
    "options": [
      "Вярно",
      "Грешно"
    ],
    "correct": 1,
    "explanation": "Flux гарантира само едно: одобреното и слято в Git е реалното клъстер-състояние. PR review, branch protection, secret management, testing и monitoring са извън обхвата на Flux и трябва да се решат отделно."
  },
  {
    "id": "flux-014",
    "topic": "Flux GitOps",
    "type": "fill_blank",
    "difficulty": "hard",
    "question": "Flux периодично сравнява desired state в Git с actual state в клъстера. Когато открие разлика, той я коригира. Този процес се нарича ___________.",
    "options": [
      "reconciliation",
      "synchronization",
      "drift detection",
      "state merging"
    ],
    "correct": 0,
    "explanation": "Reconciliation е основният механизъм на Flux — непрекъснато привеждане на клъстера в съответствие с Git. Default polling интервалът е 1 минута. Всяка drift (отклонение) бива коригирана автоматично."
  },
  {
    "id": "flux-015",
    "topic": "Flux GitOps",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Архитектура: Terraform създава EKS клъстер и RDS база, Flux управлява Helm releases. Колегата предлага да преместите управлението на RDS в Flux. Основната причина да не го правите?",
    "options": [
      "Flux не поддържа AWS ресурси технически",
      "Flux е по-бавен от Terraform при промени в cloud ресурси",
      "Terraform и Flux не могат да работят в една архитектура",
      "RDS е инфраструктурен слой — управлява се от Terraform; Flux е за Kubernetes application layer"
    ],
    "correct": 3,
    "explanation": "Стандартното разделение: Terraform = инфраструктурен слой (cloud ресурси, клъстери, мрежа), Flux = Kubernetes application layer (workloads, Helm releases, ConfigMaps). Смесването нарушава separation of concerns."
  },
  {
    "id": "flux-016",
    "topic": "Flux GitOps",
    "type": "fill_blank",
    "difficulty": "hard",
    "question": "Вместо да изпълнявате 'helm upgrade --install myapp ./chart' ръчно, в GitOps с Flux записвате в Git YAML ресурс от тип ___________, който Helm Controller открива и прилага.",
    "options": [
      "HelmRelease",
      "HelmChart",
      "HelmDeployment",
      "HelmManifest"
    ],
    "correct": 0,
    "explanation": "HelmRelease е Flux CRD, с който декларирате desired Helm release — chart source, version, values. Helm Controller continuously reconciles — ако HelmRelease казва version 1.2.3 и в клъстера е 1.2.1, контролерът ще изпълни необходимата upgrade операция."
  },
  {
    "id": "linkerd-001",
    "topic": "Linkerd Service Mesh",
    "type": "mcq",
    "difficulty": "easy",
    "question": "Какъв е основният компонент на Data Plane в Linkerd?",
    "options": [
      "Linkerd Proxy (sidecar)",
      "Identity Controller",
      "Destination Controller",
      "Policy Controller"
    ],
    "correct": 0,
    "explanation": "Data Plane-ът на Linkerd се състои от Linkerd Proxy — sidecar контейнер, инжектиран в pod-овете. Около 90% от функционалността на Linkerd (mTLS, retries, метрики, load balancing) се изпълнява именно там."
  },
  {
    "id": "linkerd-002",
    "topic": "Linkerd Service Mesh",
    "type": "mcq",
    "difficulty": "easy",
    "question": "Кой Control Plane компонент на Linkerd е отговорен за издаването и подновяването на сертификати?",
    "options": [
      "Destination",
      "Identity",
      "Proxy Injector",
      "Policy Controller"
    ],
    "correct": 1,
    "explanation": "Identity е PKI компонентът на Linkerd. Той издава и подновява сертификати и изгражда chain of trust. Без него нови сертификати не могат да бъдат издавани."
  },
  {
    "id": "linkerd-003",
    "topic": "Linkerd Service Mesh",
    "type": "mcq",
    "difficulty": "easy",
    "question": "Какво прави Proxy Injector в Linkerd?",
    "options": [
      "Ръчно добавя sidecar контейнер към всеки pod",
      "Конфигурира mTLS сертификати в pod-овете",
      "Автоматично добавя linkerd-proxy като втори контейнер чрез admission webhook при kubectl apply",
      "Прилага zero-trust политики между сервизите"
    ],
    "correct": 2,
    "explanation": "Proxy Injector е admission webhook. Когато изпълните kubectl apply, той прехваща заявката и мутира pod spec-а, за да добави linkerd-proxy като sidecar — преди pod-ът да бъде създаден. Не е необходима ръчна намеса."
  },
  {
    "id": "linkerd-004",
    "topic": "Linkerd Service Mesh",
    "type": "mcq",
    "difficulty": "easy",
    "question": "Кой вид трафик управлява Kong, за разлика от Linkerd?",
    "options": [
      "East-West трафик (service-to-service вътре в клъстера)",
      "mTLS трафик между pod-ове",
      "Трафик между control plane компоненти",
      "North-South трафик (от интернет към клъстера)"
    ],
    "correct": 3,
    "explanation": "Kong управлява North-South трафика — заявки от външни клиенти към клъстера (JWT, OAuth, rate limiting, WAF). Linkerd управлява East-West трафика — комуникацията между сервизи вътре в клъстера."
  },
  {
    "id": "linkerd-005",
    "topic": "Linkerd Service Mesh",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Какво ще се случи, ако компонентът Identity на Linkerd Control Plane падне?",
    "options": [
      "Текущият трафик продължава да работи (съществуващите сертификати са валидни), но нови сертификати не могат да бъдат издадени",
      "Целият трафик в mesh-а спира незабавно",
      "mTLS се деактивира автоматично за всички pod-ове",
      "Proxy Injector спира да инжектира sidecar-и"
    ],
    "correct": 0,
    "explanation": "Identity пада — текущите сертификати остават валидни и съществуващият трафик продължава. Проблемът настъпва постепенно: новите pod-ове и тези с изтекли сертификати не могат да получат нови. Това е graceful degradation."
  },
  {
    "id": "linkerd-006",
    "topic": "Linkerd Service Mesh",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Компонентът Destination в Linkerd е паднал. Какво се случва с трафика?",
    "options": [
      "Всички заявки се провалят незабавно с грешка 503",
      "Proxy-тата използват кешираните endpoint-и и старите заявки продължават да работят",
      "mTLS спира да работи за новите connections",
      "Policy Controller поема функциите на Destination"
    ],
    "correct": 1,
    "explanation": "Destination е service discovery компонентът. При падане proxy-тата разчитат на кешираните endpoint IP адреси. Съществуващите заявки продължават, но ново service discovery не е възможно докато Destination не се възстанови."
  },
  {
    "id": "linkerd-007",
    "topic": "Linkerd Service Mesh",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Как Linkerd постига прозрачен mTLS без промени в кода на приложението?",
    "options": [
      "Приложението зарежда TLS библиотека автоматично при стартиране",
      "Kubernetes API Server добавя TLS слой към всяка заявка",
      "iptables правила в pod-а пренасочват целия трафик към Linkerd Proxy, който извършва mTLS handshake вместо приложението",
      "DNS записите се заменят с mTLS endpoints от Destination компонента"
    ],
    "correct": 2,
    "explanation": "iptables правилата в pod-а прехващат целия network трафик и го пренасочват към Linkerd Proxy. Приложението смята, че говори директно с друг сервиз, но всъщност: Приложение → Proxy → (mTLS) → Remote Proxy → Remote Приложение. Приложението никога не вижда TLS."
  },
  {
    "id": "linkerd-008",
    "topic": "Linkerd Service Mesh",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Какво представлява Service Identity в Linkerd?",
    "options": [
      "IP адресът на pod-а в Kubernetes клъстера",
      "DNS именото на Kubernetes Service обекта",
      "UUID генериран от Proxy Injector при инжектиране на sidecar-а",
      "Криптографски идентитет базиран на Service Account и сертификат, изразен като SPIFFE URI"
    ],
    "correct": 3,
    "explanation": "Identity в Linkerd НЕ е IP адрес. Изразена е като SPIFFE URI (напр. spiffe://cluster.local/ns/prod/sa/fraud-service). IP адресите се променят; криптографският идентитет остава стабилен и може да се използва за policy enforcement."
  },
  {
    "id": "linkerd-009",
    "topic": "Linkerd Service Mesh",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Кой Control Plane компонент на Linkerd реализира zero-trust политики като 'payments → accounts: Allowed' и 'reporting → accounts: Denied'?",
    "options": [
      "Policy Controller",
      "Identity",
      "Destination",
      "Proxy Injector"
    ],
    "correct": 0,
    "explanation": "Policy Controller е zero-trust компонентът на Linkerd. Той позволява дефиниране на правила кой сервиз има право да комуникира с кой друг, базирано на криптографски идентитети, а не на IP адреси."
  },
  {
    "id": "linkerd-010",
    "topic": "Linkerd Service Mesh",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Linkerd Proxy (sidecar) в даден pod е паднал. Какъв е ефектът?",
    "options": [
      "Pod-ът спира напълно и не може да приема трафик",
      "Приложението продължава да работи, но губи mesh функционалности: mTLS, retries и метрики",
      "Control Plane автоматично рестартира proxy-то в рамките на 30 секунди",
      "Kubernetes изтрива pod-а и го заменя с нов"
    ],
    "correct": 1,
    "explanation": "При падане на Linkerd Proxy pod-ът губи mesh connectivity — без mTLS, без retries, без метрики, без load balancing. Самото приложение обаче продължава да работи, но вече извън защитата и функционалностите на mesh-а."
  },
  {
    "id": "linkerd-011",
    "topic": "Linkerd Service Mesh",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Защо accounts-service може да позволи или откаже достъп на fraud-service, дори ако IP адресът на fraud-service се е променил?",
    "options": [
      "Защото Destination поддържа актуален mapping на IP адреси",
      "Защото Kong прилага IP whitelist правила преди трафика да достигне accounts-service",
      "Защото идентичността се базира на сертификат (SPIFFE URI), а не на IP адрес",
      "Защото Kubernetes NetworkPolicy блокира нежелания трафик"
    ],
    "correct": 2,
    "explanation": "Linkerd използва криптографски идентитет (SPIFFE URI + сертификат), а не IP адрес за идентификация. Когато fraud-service се свърже, accounts-service вижда сертификатния идентитет — независимо от IP адреса. IP-тата се сменят; идентитетът остава."
  },
  {
    "id": "linkerd-012",
    "topic": "Linkerd Service Mesh",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Нов Deployment се прилага в namespace с Linkerd annotation. Proxy Injector е временно недостъпен (failurePolicy: Ignore). Какво ще се случи с новите pod-ове?",
    "options": [
      "Kubernetes ще отхвърли deployment-а с грешка до възстановяване на Proxy Injector",
      "Pod-овете ще чакат в Pending статус докато Proxy Injector се върне",
      "Identity ще инжектира sidecar-а вместо Proxy Injector",
      "Pod-овете ще стартират без Linkerd Proxy sidecar и ще работят извън mesh-а"
    ],
    "correct": 3,
    "explanation": "Proxy Injector е admission webhook — ако е недостъпен и failurePolicy е Ignore (типично за production), Kubernetes ще позволи pod-овете да стартират БЕЗ sidecar. Pod-овете ще работят, но извън mesh-а — без mTLS и без метрики."
  },
  {
    "id": "linkerd-013",
    "topic": "Linkerd Service Mesh",
    "type": "mcq",
    "difficulty": "hard",
    "question": "В zero-trust Kubernetes среда с Linkerd, payments-service получава заявка. Кой механизъм е най-надежден за верификация на идентичността на подателя?",
    "options": [
      "Верификация на mTLS сертификата на подателя чрез неговия SPIFFE URI от Linkerd Identity",
      "Проверка на source IP адреса на заявката срещу известни CIDR диапазони",
      "Валидиране на JWT токен в HTTP хедъра, подписан от external IDP",
      "Проверка на Kubernetes Service Account token в Authorization хедъра"
    ],
    "correct": 0,
    "explanation": "В Linkerd zero-trust модела mTLS сертификатът (SPIFFE URI) е авторитетният source of identity. IP адресите са ненадеждни (pod rescheduling), JWT изисква допълнителна infrastructure. SPIFFE URI-то е криптографски обвързано с Kubernetes Service Account и се верифицира автоматично от proxy-то."
  },
  {
    "id": "linkerd-014",
    "topic": "Linkerd Service Mesh",
    "type": "true_false",
    "difficulty": "easy",
    "question": "Linkerd изисква промени в кода на приложението, за да активира mTLS между сервизите.",
    "options": [
      "Вярно",
      "Грешно"
    ],
    "correct": 1,
    "explanation": "Грешно. Linkerd активира mTLS напълно прозрачно за приложението. iptables правилата пренасочват трафика към proxy-то, което извършва mTLS handshake. Приложението никога не вижда TLS и не изисква никакви кодови промени."
  },
  {
    "id": "linkerd-015",
    "topic": "Linkerd Service Mesh",
    "type": "true_false",
    "difficulty": "medium",
    "question": "Kong и Linkerd са конкурентни решения и не могат да се използват едновременно в един Kubernetes клъстер.",
    "options": [
      "Вярно",
      "Грешно"
    ],
    "correct": 1,
    "explanation": "Грешно. Kong и Linkerd се допълват взаимно. Kong управлява North-South трафика (external → клъстер: JWT, OAuth, rate limiting), докато Linkerd управлява East-West трафика (service-to-service: mTLS, retries, zero-trust). Използват се заедно в production среди."
  },
  {
    "id": "linkerd-016",
    "topic": "Linkerd Service Mesh",
    "type": "fill_blank",
    "difficulty": "hard",
    "question": "Когато fraud-service се свързва с accounts-service в Linkerd mesh, accounts-service идентифицира подателя чрез неговия ________, а не чрез IP адрес. Пример: spiffe://cluster.local/ns/prod/sa/fraud-service.",
    "options": [
      "DNS hostname",
      "Kubernetes Service Account token (JWT)",
      "SPIFFE URI (криптографски идентитет базиран на сертификат)",
      "Pod UID генериран от kubelet"
    ],
    "correct": 2,
    "explanation": "Linkerd използва SPIFFE URI като криптографски идентитет — обвързан с Kubernetes Service Account и подписан от Identity компонента. Форматът е spiffe://cluster.local/ns/<namespace>/sa/<serviceaccount>. Това е основата на zero-trust модела: верифицируема, стабилна идентичност независима от IP адреси."
  },
  {
    "id": "grpc-001",
    "topic": "gRPC Protocols",
    "type": "mcq",
    "difficulty": "easy",
    "question": "На какъв транспортен протокол е изграден gRPC?",
    "options": [
      "HTTP/1.1",
      "HTTP/2",
      "WebSocket",
      "TCP директно"
    ],
    "correct": 1,
    "explanation": "gRPC е изграден върху HTTP/2, което му позволява да използва мултиплексиране, компресия на заглавки и двупосочно стрийминг."
  },
  {
    "id": "grpc-002",
    "topic": "gRPC Protocols",
    "type": "mcq",
    "difficulty": "easy",
    "question": "Кой формат за сериализация използва gRPC по подразбиране?",
    "options": [
      "JSON",
      "XML",
      "Protocol Buffers (Protobuf)",
      "MessagePack"
    ],
    "correct": 2,
    "explanation": "gRPC използва Protocol Buffers (Protobuf) — бинарен формат, по-бърз и по-компактен от JSON, но не е четим от човек."
  },
  {
    "id": "grpc-003",
    "topic": "gRPC Protocols",
    "type": "true_false",
    "difficulty": "easy",
    "question": "WebSockets поддържат пълнодуплексна (full-duplex) комуникация — клиентът и сървърът могат да изпращат съобщения по всяко време.",
    "options": [
      "Вярно",
      "Грешно"
    ],
    "correct": 0,
    "explanation": "Вярно. WebSockets установяват постоянна, двупосочна, пълнодуплексна връзка, при която и двете страни могат да изпращат съобщения асинхронно."
  },
  {
    "id": "grpc-004",
    "topic": "gRPC Protocols",
    "type": "mcq",
    "difficulty": "easy",
    "question": "От коя организация се поддържа gRPC?",
    "options": [
      "Apache Software Foundation",
      "Linux Foundation",
      "IETF",
      "CNCF (Cloud Native Computing Foundation)"
    ],
    "correct": 3,
    "explanation": "gRPC се поддържа от CNCF (Cloud Native Computing Foundation), организацията зад Kubernetes, Prometheus и много други cloud-native проекти."
  },
  {
    "id": "grpc-005",
    "topic": "gRPC Protocols",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Кое от следните НЕ е режим на стрийминг, поддържан от gRPC?",
    "options": [
      "Broadcast streaming (един към много абонати)",
      "Unary (единична заявка, единичен отговор)",
      "Server-streaming (единична заявка, много отговори)",
      "Client-streaming (много заявки, единичен отговор)"
    ],
    "correct": 0,
    "explanation": "gRPC поддържа unary, server-streaming, client-streaming и bidirectional-streaming. Broadcast streaming към много абонати не е вграден режим в gRPC."
  },
  {
    "id": "grpc-006",
    "topic": "gRPC Protocols",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Кое твърдение най-добре описва разликата в свързаността (coupling) между REST и gRPC?",
    "options": [
      "REST е тясно свързан, защото изисква споделен .proto файл; gRPC е слабо свързан",
      "gRPC е тясно свързан — клиентът и сървърът трябва да споделят един и същ .proto файл",
      "И двата протокола са еднакво тясно свързани",
      "Свързаността зависи единствено от избора на JSON или Protobuf"
    ],
    "correct": 1,
    "explanation": "gRPC е тясно свързан — и клиентът, и сървърът трябва да имат един и същ .proto файл. Промяна в него изисква синхронизирана актуализация на двете страни. REST е слабо свързан, тъй като клиентът не трябва да познава вътрешностите на сървъра."
  },
  {
    "id": "grpc-007",
    "topic": "gRPC Protocols",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Кой сценарий е най-подходящ за WebSockets пред HTTP/REST?",
    "options": [
      "Публичен CRUD API за управление на ресурси",
      "Комуникация между микросървиси с висока производителност",
      "Live trading dashboard с обновления в реално време",
      "Прост webhook за нотификации"
    ],
    "correct": 2,
    "explanation": "WebSockets са идеални за приложения в реално време като trading dashboards, live chat и voice AI, където и двете страни трябва непрекъснато да обменят данни без overhead от нова заявка при всяко събитие."
  },
  {
    "id": "grpc-008",
    "topic": "gRPC Protocols",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Кой инструмент се използва за генериране на клиентски и сървърни стъбове от .proto файл?",
    "options": [
      "swagger-codegen",
      "grpcurl",
      "buf lint",
      "protoc"
    ],
    "correct": 3,
    "explanation": "protoc е компилаторът на Protocol Buffers. От един .proto файл той генерира типизиран код (stubs) за клиента и сървъра на целевия програмен език."
  },
  {
    "id": "grpc-009",
    "topic": "gRPC Protocols",
    "type": "true_false",
    "difficulty": "medium",
    "question": "Protocol Buffers (.proto файловете) използват IDL (Interface Description Language) за дефиниране на структурите от данни.",
    "options": [
      "Вярно",
      "Грешно"
    ],
    "correct": 0,
    "explanation": "Вярно. .proto файловете използват IDL за описание на структурите от данни и сервизните контракти. protoc компилира тези дефиниции до нативен код за избрания програмен език."
  },
  {
    "id": "grpc-010",
    "topic": "gRPC Protocols",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Кое предимство на HTTP/2 пред HTTP/1.1 е директно от полза за gRPC при висок трафик?",
    "options": [
      "Мултиплексиране — множество заявки върху една TCP връзка",
      "Поддръжка на JSON нативно",
      "Автоматично retry при грешки",
      "По-голяма максимална дължина на заглавката"
    ],
    "correct": 0,
    "explanation": "HTTP/2 мултиплексирането позволява множество gRPC извиквания да споделят една TCP връзка, намалявайки латентността и overhead-а при висок трафик — ключово предимство при microservice-to-microservice комуникация."
  },
  {
    "id": "grpc-011",
    "topic": "gRPC Protocols",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Екип разработва вътрешни микросървиси, при които type safety и производителност са критични. Кой протокол е най-подходящ?",
    "options": [
      "HTTP/REST с JSON",
      "gRPC",
      "WebSockets",
      "GraphQL"
    ],
    "correct": 1,
    "explanation": "gRPC е проектиран именно за microservice-to-microservice комуникация — предлага строго типизиране чрез Protobuf, висока производителност (бинарен формат + HTTP/2) и вградено генериране на код."
  },
  {
    "id": "grpc-012",
    "topic": "gRPC Protocols",
    "type": "fill_blank",
    "difficulty": "medium",
    "question": "В gRPC режимът, при който клиентът изпраща поредица от съобщения и сървърът връща единичен отговор, се нарича __________ стрийминг.",
    "options": [
      "server",
      "client",
      "bidirectional",
      "unary"
    ],
    "correct": 1,
    "explanation": "Client-streaming е режимът, при който клиентът изпраща множество съобщения (поток), а сървърът обработва всички и връща един обобщен отговор — типично за сценарии като качване на файл или агрегация на телеметрия."
  },
  {
    "id": "grpc-013",
    "topic": "gRPC Protocols",
    "type": "mcq",
    "difficulty": "hard",
    "question": "WebSocket връзка се прекъсва по средата на сесия. Кое е основното оперативно предизвикателство?",
    "options": [
      "Клиентът и сървърът трябва да преговорят нов TLS сертификат",
      "HTTP/2 мултиплексирането спира да работи след реконекция",
      "И клиентът, и сървърът губят споделеното контекстуално състояние и трябва да го реконструират изцяло",
      "WebSocket протоколът не поддържа автоматичен reconnect"
    ],
    "correct": 2,
    "explanation": "Основният проблем при загубена WebSocket връзка е загубата на споделено състояние. За разлика от HTTP (stateless), WebSocket сесиите носят контекст — при прекъсване и двете страни трябва да реконструират това състояние, което е сложно и error-prone."
  },
  {
    "id": "grpc-014",
    "topic": "gRPC Protocols",
    "type": "true_false",
    "difficulty": "hard",
    "question": "REST и gRPC имат сходство в това, че и двата поддържат stateless дизайн и асинхронна комуникация, въпреки различните си транспортни механизми.",
    "options": [
      "Вярно",
      "Грешно"
    ],
    "correct": 0,
    "explanation": "Вярно. Въпреки разликите в транспорта и сериализацията, REST и gRPC споделят ключови характеристики: stateless дизайн, поддръжка на асинхронна комуникация, работа с множество езици и пригодност за скалируеми разпределени системи."
  },
  {
    "id": "grpc-015",
    "topic": "gRPC Protocols",
    "type": "fill_blank",
    "difficulty": "hard",
    "question": "HTTP/2 използва алгоритъма __________ за компресия на заглавките, което намалява overhead-а при множество gRPC извиквания.",
    "options": [
      "gzip",
      "HPACK",
      "Brotli",
      "Deflate"
    ],
    "correct": 1,
    "explanation": "HTTP/2 използва HPACK за компресия на заглавките. За разлика от gzip/Brotli (за тяло), HPACK е специализиран за заглавки и елиминира повтарящи се метаданни между последователни заявки — критично при gRPC с висок обем извиквания."
  },
  {
    "id": "grpc-016",
    "topic": "gRPC Protocols",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Трябва да изберете протокол за публичен API, достъпен от браузъри, мобилни приложения и трети страни, при изискване за максимална съвместимост. Кое обоснование е най-точно?",
    "options": [
      "gRPC е правилният избор, тъй като кодогенерацията осигурява съвместимост автоматично",
      "WebSockets са правилният избор, тъй като поддържат и бинарен формат",
      "gRPC-Web решава всички проблеми и е предпочитан пред REST за публични API-та",
      "HTTP/REST е правилният избор — браузърите нямат нативна gRPC поддръжка, JSON е универсален, а прокситата и CDN-ите разбират HTTP добре"
    ],
    "correct": 3,
    "explanation": "HTTP/REST е оптималният избор за публични API-та с разнородни клиенти. Браузърите нямат нативна gRPC поддръжка (gRPC-Web изисква proxy), JSON е четим и гъвкав, а HTTP е добре разбран от всички proxy-та, load balancer-и и CDN-и. gRPC е по-подходящ за вътрешни microservice комуникации."
  },
  {
    "id": "iam-001",
    "topic": "AWS IAM STS",
    "type": "mcq",
    "difficulty": "easy",
    "question": "Каква е основната разлика между IAM Role и IAM User?",
    "options": [
      "IAM Role е временна идентичност без постоянни credentials, IAM User е постоянна идентичност",
      "IAM Role има парола, IAM User няма",
      "IAM User може да се assume-ва, IAM Role не може",
      "IAM Role и IAM User са едно и също нещо"
    ],
    "correct": 0,
    "explanation": "IAM Role е временна идентичност, която трябва да бъде 'assumed' — тя няма парола, access key или secret key. IAM User е постоянна идентичност с дълготрайни credentials. Точно затова ролите са по-безопасни за EC2 инстанции и Lambda функции."
  },
  {
    "id": "iam-002",
    "topic": "AWS IAM STS",
    "type": "mcq",
    "difficulty": "easy",
    "question": "Коя AWS команда показва коя роля или потребител е активен в момента и е първата стъпка при дебъгване на AccessDenied?",
    "options": [
      "aws iam get-user",
      "aws sts get-caller-identity",
      "aws iam list-roles",
      "aws sts describe-role"
    ],
    "correct": 1,
    "explanation": "aws sts get-caller-identity връща UserId, Account и Arn на текущата идентичност. Това е първата команда при дебъгване на AccessDenied — трябва да се потвърди коя роля/потребител реално се използва."
  },
  {
    "id": "iam-003",
    "topic": "AWS IAM STS",
    "type": "true_false",
    "difficulty": "easy",
    "question": "Временните credentials, получени чрез AssumeRole, включват: AccessKey, SecretKey, SessionToken и Expiration.",
    "options": [
      "Вярно",
      "Грешно"
    ],
    "correct": 0,
    "explanation": "Вярно. При успешен AssumeRole, STS връща точно четири компонента: AccessKey, SecretKey, SessionToken и Expiration. SessionToken е задължителен при използване на временни credentials — без него заявките ще бъдат отхвърлени."
  },
  {
    "id": "iam-004",
    "topic": "AWS IAM STS",
    "type": "mcq",
    "difficulty": "easy",
    "question": "Кой AWS сервиз издава временни credentials при извикване на AssumeRole?",
    "options": [
      "IAM (Identity and Access Management)",
      "Cognito",
      "STS (Security Token Service)",
      "Secrets Manager"
    ],
    "correct": 2,
    "explanation": "STS (Security Token Service) е сервизът, който реално обработва AssumeRole заявките и издава временните credentials. IAM дефинира политиките и ролите, но самото издаване на токени е работа на STS."
  },
  {
    "id": "iam-005",
    "topic": "AWS IAM STS",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Какъв е валидният диапазон за продължителността на временните credentials, издадени от STS чрез AssumeRole?",
    "options": [
      "1 минута до 1 час",
      "1 час до 24 часа",
      "30 минути до 8 часа",
      "15 минути до 12 часа"
    ],
    "correct": 3,
    "explanation": "Временните credentials от AssumeRole са валидни от минимум 15 минути до максимум 12 часа. По подразбиране сесията е 1 час. След изтичане credentials се анулират автоматично — ключово предимство пред постоянните access keys."
  },
  {
    "id": "iam-006",
    "topic": "AWS IAM STS",
    "type": "mcq",
    "difficulty": "medium",
    "question": "При cross-account достъп, Account B иска да assume-не роля в Account A. Кое е задължително условие?",
    "options": [
      "Trust policy на ролята в Account A трябва да разрешава на Account B да я assume-не",
      "Account A трябва да има IAM User в Account B",
      "Account B трябва да е в същия AWS Organization като Account A",
      "Ролята в Account A трябва да има AdministratorAccess policy"
    ],
    "correct": 0,
    "explanation": "Trust policy (resource-based policy на ролята) контролира кой може да assume-не ролята. За cross-account достъп, trust policy на ролята в Account A трябва изрично да разрешава на Account B (или конкретен principal) да извика AssumeRole. Без това дори AdminAccess в Account B не помага."
  },
  {
    "id": "iam-007",
    "topic": "AWS IAM STS",
    "type": "mcq",
    "difficulty": "medium",
    "question": "IRSA (IAM Roles for Service Accounts) в EKS разчита на кой механизъм за аутентикация към STS?",
    "options": [
      "AWS Signature Version 4 с постоянни access keys",
      "OIDC токен, exchange-нат чрез AssumeRoleWithWebIdentity",
      "EC2 instance metadata service (IMDS)",
      "AWS Cognito User Pool JWT токен"
    ],
    "correct": 1,
    "explanation": "IRSA следва потока: Pod → OIDC Token → STS AssumeRoleWithWebIdentity → Role. Pod-ът получава OIDC JWT токен, след което STS го верифицира чрез конфигурирания OIDC provider и ако trust policy съвпада, издава временни credentials за ролята."
  },
  {
    "id": "iam-008",
    "topic": "AWS IAM STS",
    "type": "true_false",
    "difficulty": "medium",
    "question": "Explicit Deny в AWS IAM политика може да бъде overridden от Explicit Allow в друга политика с по-висок приоритет.",
    "options": [
      "Вярно",
      "Грешно"
    ],
    "correct": 1,
    "explanation": "Грешно. Explicit Deny винаги overrides Explicit Allow — без изключение. Ако която и да е политика в цялата chain съдържа Explicit Deny, заявката се отказва независимо от Allow-ите. Това е фундаментален принцип в IAM evaluation logic."
  },
  {
    "id": "iam-009",
    "topic": "AWS IAM STS",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Разработчик докладва AccessDenied, въпреки че ролята изглежда правилно конфигурирана. Кои два механизма в enterprise среда са най-честите скрити причини?",
    "options": [
      "VPC Security Groups и NACLs",
      "IAM Password Policy и MFA изисквания",
      "SCP (Service Control Policies) и Permission Boundaries",
      "CloudTrail logging и Config Rules"
    ],
    "correct": 2,
    "explanation": "В enterprise среди SCP (Service Control Policies) на ниво AWS Organization и Permission Boundaries са най-честите причини за 'мистериозни' AccessDenied грешки. SCP може да deny дори admin роли. Permission Boundaries ограничават максималните permissions на роля/потребител."
  },
  {
    "id": "iam-010",
    "topic": "AWS IAM STS",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Кой е правилният ред на стъпките при дебъгване на AccessDenied в EKS pod?",
    "options": [
      "Провери SCP → провери role policy → провери pod annotations → провери sts get-caller-identity",
      "kubectl logs → kubectl describe pod → aws iam simulate-policy → отвори support ticket",
      "Провери VPC routing → провери Security Groups → провери IAM policy → рестартирай pod",
      "aws sts get-caller-identity → kubectl describe pod → потвърди AssumeRole → провери Allow → провери Explicit Deny → провери SCP → провери Permission Boundary"
    ],
    "correct": 3,
    "explanation": "Правилният дебъг поток: 1) get-caller-identity (коя роля се ползва?), 2) kubectl describe pod (правилни ли са annotations?), 3) AssumeRole успешен ли е?, 4) има ли Allow?, 5) има ли Explicit Deny?, 6) има ли SCP?, 7) има ли Permission Boundary? Редът е важен — потвърди идентичността преди да ровиш в политиките."
  },
  {
    "id": "iam-011",
    "topic": "AWS IAM STS",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Коя команда се използва за създаване на Pod Identity association в EKS?",
    "options": [
      "aws eks create-pod-identity-association --namespace production --service-account backup-sa --role-arn ARN",
      "aws iam create-pod-role --namespace production --service-account backup-sa",
      "kubectl annotate serviceaccount backup-sa eks.amazonaws.com/role-arn=ARN",
      "eksctl create iamserviceaccount --namespace production --name backup-sa"
    ],
    "correct": 0,
    "explanation": "EKS Pod Identity association се създава с aws eks create-pod-identity-association, задавайки namespace, service account и role ARN. За разлика от IRSA, не е нужно да се конфигурира OIDC provider или да се добавят анотации към service account."
  },
  {
    "id": "iam-012",
    "topic": "AWS IAM STS",
    "type": "fill_blank",
    "difficulty": "medium",
    "question": "При IRSA, когато STS не може да намери конфигуриран OIDC provider за EKS cluster-а, грешката е: '__________'",
    "options": [
      "No OpenIDConnect provider found",
      "InvalidIdentityToken",
      "AccessDenied AssumeRoleWithWebIdentity",
      "TokenExpiredException"
    ],
    "correct": 0,
    "explanation": "'No OpenIDConnect provider found' е типичната грешка когато OIDC provider не е конфигуриран в IAM за съответния EKS cluster. Другите чести IRSA грешки са InvalidIdentityToken (проблем с JWT токена) и AccessDenied AssumeRoleWithWebIdentity (trust policy не съвпада)."
  },
  {
    "id": "iam-013",
    "topic": "AWS IAM STS",
    "type": "mcq",
    "difficulty": "hard",
    "question": "EKS Pod Identity не изисква OIDC provider. Кой компонент поема ролята на посредник между pod-а и STS?",
    "options": [
      "Kubernetes API Server директно извиква STS",
      "Pod Identity Agent + EKS Auth Service",
      "EC2 Instance Metadata Service (IMDS v2)",
      "AWS SDK в pod-а директно извиква STS с pod JWT"
    ],
    "correct": 1,
    "explanation": "При EKS Pod Identity потокът е: Pod → Pod Identity Agent (DaemonSet на всеки node) → EKS Auth Service → STS → Role. Pod Identity Agent прихваща заявките за credentials, EKS Auth Service верифицира идентичността на pod-а, след което STS издава временните credentials."
  },
  {
    "id": "iam-014",
    "topic": "AWS IAM STS",
    "type": "true_false",
    "difficulty": "hard",
    "question": "SCP (Service Control Policy) в AWS Organizations може да deny достъп дори на IAM роля с AdministratorAccess policy в акаунта.",
    "options": [
      "Вярно",
      "Грешно"
    ],
    "correct": 0,
    "explanation": "Вярно. SCP работи на ниво Organization Unit или акаунт и дефинира максималните permissions за всички identities в акаунта. Ако SCP deny-ва дадено действие, дори роля с AdministratorAccess не може да го изпълни. Затова в enterprise среди SCP е честа причина за 'необясними' AccessDenied грешки."
  },
  {
    "id": "iam-015",
    "topic": "AWS IAM STS",
    "type": "fill_blank",
    "difficulty": "hard",
    "question": "При cross-account AssumeRole, кой елемент е задължителен в trust policy на ролята в Account A, за да може потребител от Account B да я assume-не?",
    "options": [
      "Principal: arn:aws:iam::AccountB:root (или конкретен principal от Account B)",
      "Action: sts:GetCallerIdentity",
      "Condition: aws:RequestedRegion = us-east-1",
      "Effect: Allow за iam:PassRole"
    ],
    "correct": 0,
    "explanation": "Trust policy трябва да съдържа Principal, сочещ към Account B (напр. arn:aws:iam::222222222222:root или конкретен ARN) с Action: sts:AssumeRole и Effect: Allow. Без Principal от Account B в trust policy, STS ще откаже AssumeRole независимо какви permissions има потребителят в Account B."
  },
  {
    "id": "iam-016",
    "topic": "AWS IAM STS",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Имате стар EKS cluster с работещ IRSA. Колегата предлага да мигрирате към EKS Pod Identity. Кой отговор отразява най-добрата практика?",
    "options": [
      "Трябва незабавно да мигрирате — IRSA е deprecated и спира да работи",
      "Pod Identity не поддържа cross-namespace service accounts, затова IRSA е по-добър избор",
      "Ако старият cluster работи с IRSA, оставете го. За нови clusters използвайте EKS Pod Identity освен ако нямате специфична причина за IRSA",
      "Мигрирайте само ако имате повече от 100 pods — Pod Identity е оптимизиран само за scale"
    ],
    "correct": 2,
    "explanation": "Препоръката: ако имате стар cluster с работещ IRSA — оставете го, той работи добре. Ако създавате нов EKS cluster — използвайте EKS Pod Identity освен ако нямате специфична причина за IRSA. IRSA не е deprecated, но Pod Identity е по-прост. Принудителна миграция на работеща система носи риск без гарантирана полза."
  },
  {
    "id": "aiml-011",
    "topic": "AI ML Basics",
    "type": "mcq",
    "difficulty": "medium",
    "question": "LLM pretraining — на какви данни и каква е целта?",
    "options": [
      "Self-supervised learning върху огромен corpus от текст (интернет, книги, код) — моделът учи да предсказва следващия token. Целта е да изгради general language understanding.",
      "Supervised learning с labeled Q&A pairs — моделът учи да отговаря правилно. Целта е да е полезен веднага след training.",
      "Reinforcement learning с human reward — моделът учи от feedback на реални потребители. Целта е бързо alignment с предпочитания.",
      "Contrastive learning върху image-text pairs — моделът учи да свързва текст с визуални концепции. Целта е multimodal разбиране."
    ],
    "correct": 0,
    "explanation": "Pretraining е unsupervised (self-supervised): моделът получава текст и учи да предсказва следващия token (next-token prediction). Данните: Common Crawl, Wikipedia, GitHub, books — трилиони tokens. Резултатът: base model с broad world knowledge. След pretraining идват fine-tuning и RLHF за да стане useful assistant."
  },
  {
    "id": "aiml-012",
    "topic": "AI ML Basics",
    "type": "mcq",
    "difficulty": "medium",
    "question": "LangChain framework — каква е основната му цел?",
    "options": [
      "Vector database за съхраняване и търсене на embeddings в production scale с millisecond latency.",
      "Framework за композиране на LLM-базирани приложения — chains, agents, memory, tools. Свързва LLMs с external данни и actions.",
      "Fine-tuning платформа за дообучаване на open-source LLMs с custom datasets без GPU expertise.",
      "Monitoring и observability за AI модели в production — latency, cost, quality tracking per request."
    ],
    "correct": 1,
    "explanation": "LangChain е orchestration framework: позволява ти да build-ваш LLM apps като chain-ваш стъпки (prompt → LLM call → parse → tool → LLM call). Key concepts: Chain (sequence от steps), Agent (LLM decisions about which tool to use), Memory (persist context), Tool (Python function exposed to LLM). Competitor: LlamaIndex (по-фокусиран върху retrieval/RAG), Instructor (structured output)."
  },
  {
    "id": "aiml-013",
    "topic": "AI ML Basics",
    "type": "mcq",
    "difficulty": "medium",
    "question": "LlamaIndex vs LangChain — каква е основната разлика в позиционирането?",
    "options": [
      "LlamaIndex е по-нов и замества LangChain изцяло — поддържа повече LLM провайдъри и е активно поддържан, докато LangChain е в maintenance mode.",
      "LangChain е за production deployments с висок трафик, LlamaIndex е за prototyping и development само.",
      "LlamaIndex е специализиран за data ingestion, indexing и retrieval (RAG-first), докато LangChain е по-широк orchestration framework с agents, tools и multi-step workflows.",
      "LlamaIndex работи само с OpenAI модели, докато LangChain поддържа всички LLM провайдъри включително open-source."
    ],
    "correct": 2,
    "explanation": "LlamaIndex (преди GPT Index) е RAG-first: Data Connectors (PDF, web, database → documents), Index (vector/keyword/summary), Query Engine. Силен при: ingesting и querying documents. LangChain е по-широк: chains, agents, multi-tool workflows. В практиката: много проекти използват двата заедно — LlamaIndex за retrieval layer, LangChain за orchestration."
  },
  {
    "id": "aiml-014",
    "topic": "AI ML Basics",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Claude Code 'Skill' — какво е и кой го ползва?",
    "options": [
      "Вграден model capability, тренирана директно в LLM weights — не може да се конфигурира или добавя от потребителя.",
      "Plugin система за браузъри, позволяваща Claude да взаимодейства с уебсайтове — изисква browser extension installation.",
      "YAML конфигурационен файл, дефиниращ кои API endpoints Claude може да извиква автоматично при нужда.",
      "Reusable prompt/workflow, дефиниран в .md файл и invoke-нат с /skill-name. Позволява на DevOps/SRE екипи да пакетират повтарящи се задачи (incident investigation, code review) в стандартизиран, споделен формат."
    ],
    "correct": 3,
    "explanation": "Claude Code Skills са Markdown файлове в .claude/skills/ директорията. Invoke-ват се с /skill-name в чат. Типично използване: SRE екипи пишат sre-investigate.md с playbook за incident response — вместо всеки да помни steps-овете, Claude изпълнява стандартизирания workflow. Skills решават: knowledge capture, consistent execution, onboarding на нови хора."
  },
  {
    "id": "aiml-015",
    "topic": "AI ML Basics",
    "type": "mcq",
    "difficulty": "medium",
    "question": "MCP (Model Context Protocol) — какъв проблем решава?",
    "options": [
      "Стандартизира комуникацията между AI модели и external tools/data sources. Заменя ad-hoc integrations с единен protocol — LLM се свързва с MCP server, server expose-ва tools, resources и prompts.",
      "Сигурен tunneling protocol за AI API calls, предотвратяващ man-in-the-middle attacks при LLM inference requests.",
      "Message queuing система за асинхронни AI tasks, позволяваща batch processing на LLM requests без timeout issues.",
      "Fine-tuning protocol за continuous learning от user feedback в production — моделът се подобрява автоматично с всеки разговор."
    ],
    "correct": 0,
    "explanation": "MCP (Anthropic, 2024) е open standard: вместо всеки AI app да пише custom integrations за Jira, GitHub, databases — MCP сървърите expose-ват tool/resource/prompt API по стандартен начин. LLM host (Claude Desktop, Claude Code) се свързва с MCP servers. Пример: jira-mcp-server expose-ва create_issue, search_issues tools — Claude ги вика без custom code."
  },
  {
    "id": "aiml-016",
    "topic": "AI ML Basics",
    "type": "mcq",
    "difficulty": "easy",
    "question": "Tokenization в LLM context — какво е и защо е важно?",
    "options": [
      "Криптографска операция за защита на prompt данните преди изпращане към LLM API — предотвратява prompt injection.",
      "Разбиване на текст на sub-word единици (tokens). GPT-4 ползва ~100K vocabulary. Важно защото context window, pricing и model limits са в tokens, не в думи.",
      "Embedding процес, преобразуващ думи в числови вектори — basis на semantic search и similarity calculations.",
      "Authentication токен система за rate limiting на LLM API calls — всяко приложение получава token budget на месец."
    ],
    "correct": 1,
    "explanation": "Tokenization (BPE — Byte Pair Encoding при GPT/Claude): текстът се разбива на sub-word pieces. 'unhappiness' → ['un', 'happi', 'ness'] — ~3 tokens. Rule of thumb: 1 token ≈ 0.75 думи на английски, на кирилица/CJK — повече tokens per дума. Важно: context window от 200K tokens ≠ 200K думи. Pricing е per token."
  },
  {
    "id": "aiml-017",
    "topic": "AI ML Basics",
    "type": "mcq",
    "difficulty": "medium",
    "question": "LangChain 'Chain' vs 'Agent' — каква е ключовата разлика?",
    "options": [
      "Chain е по-бавен защото executes sequentially, Agent е паралелен — не съществува функционална разлика в output quality.",
      "Agent поддържа само OpenAI функции, Chain работи с всички LLM провайдъри включително local models.",
      "Chain е predefined sequence от стъпки (детерминиран, предвидим), Agent е динамичен — LLM решава кои tools да use и в какъв ред (non-deterministic).",
      "Chain пази state между разговори автоматично, Agent е stateless и не помни предишни interactions."
    ],
    "correct": 2,
    "explanation": "Chain: дефинираш sequence — prompt → LLM → parser → function → LLM. Всяка стъпка е предварително известна. Подходящ за structured, predictable workflows. Agent: LLM получава list от tools и само решава кой да извика, с какви аргументи, дали да loop. Подходящ за open-ended tasks. Risk на agent: infinite loops, unexpected tool use — затова добавяш max_iterations и guardrails."
  },
  {
    "id": "aiml-018",
    "topic": "AI ML Basics",
    "type": "mcq",
    "difficulty": "medium",
    "question": "MCP Server — кой го пише, кой го стартира и как се свързва с LLM client?",
    "options": [
      "Anthropic пише и хоства всички MCP servers централно — потребителите само конфигурират кои искат да активират в настройките.",
      "MCP server е вграден в LLM API-то — не е отделен процес, expose-ва се автоматично при API key регистрация.",
      "MCP servers са Docker containers, deploy-нати задължително в cloud — не могат да работят локално поради security restrictions.",
      "Всеки може да пише MCP server (Python/TypeScript SDK). Стартира се локално или в cloud. LLM client (Claude Desktop/Code) се свързва по stdio или HTTP/SSE. Config в claude_desktop_config.json или .claude/settings.json."
    ],
    "correct": 3,
    "explanation": "MCP servers са отделни процеси. Example: npx -y @modelcontextprotocol/server-filesystem /path — стартира файлов MCP server. Транспорт: stdio (локален process) или HTTP+SSE (remote). Claude Code config: .claude/settings.json → mcpServers. Всеки екип може да пише custom MCP server за вътрешни инструменти (Jira, internal API, databases) без да модифицира Claude."
  },
  {
    "id": "aiml-019",
    "topic": "AI ML Basics",
    "type": "mcq",
    "difficulty": "easy",
    "question": "LlamaIndex основен use case — за какво е оптимизиран?",
    "options": [
      "Ingesting, indexing и querying на собствени документи с LLM (RAG). Взима PDF/web/database → chunks → embeddings → vector store → query engine. Правилният избор за 'chat with your documents'.",
      "Multi-agent orchestration с complex tool use — специализиран за автономни AI системи, вземащи решения без supervision.",
      "Real-time streaming на LLM responses към web browser clients с минимална latency и WebSocket поддръжка.",
      "Автоматично fine-tuning на open-source LLMs с MLOps pipeline — training data management, hyperparameter optimization."
    ],
    "correct": 0,
    "explanation": "LlamaIndex shine-ва при RAG: Data Loaders (PDF, Notion, web), Node Parsers (chunking strategy), Embeddings, VectorStoreIndex, RetrieverQueryEngine. Workflow: documents → parse → chunk → embed → index → query → LLM synthesize answer. Use case: internal knowledge base, document Q&A, code search. За multi-agent orchestration → LangChain или AutoGen."
  },
  {
    "id": "aiml-020",
    "topic": "AI ML Basics",
    "type": "mcq",
    "difficulty": "easy",
    "question": "Какво е разликата между base LLM и instruction-tuned (chat) LLM?",
    "options": [
      "Base model е по-малък и по-бърз, instruction-tuned е по-голям и по-бавен — разликата е само в model size и inference cost.",
      "Base LLM продължава текст (next-token prediction). Instruction-tuned (RLHF + SFT) е обучен да следва инструкции и да е helpful assistant. Llama-3-base vs Llama-3-Instruct са пример.",
      "Base model работи само с English, instruction-tuned поддържа multiple languages след multilingual fine-tuning.",
      "Base LLM е proprietary (OpenAI, Anthropic), instruction-tuned са само open-source модели достъпни за local deployment."
    ],
    "correct": 1,
    "explanation": "Base model: pretrained само с next-token prediction — дай му 'The capital of France is' и продължава текста, но може да не отговаря на въпроси coherently. Instruction-tuned: след SFT (Supervised Fine-Tuning) с demonstration data + RLHF — учи се да следва формата 'human: ... assistant: ...'. Примери: Llama-3.1-8B (base) vs Llama-3.1-8B-Instruct. За production: винаги instruction-tuned."
  },
  {
    "id": "aiml-021",
    "topic": "AI ML Basics",
    "type": "mcq",
    "difficulty": "hard",
    "question": "LangChain Agent — кои са рисковете при production deployment и как ги митигираш?",
    "options": [
      "Рискове: висок inference cost и бавна latency. Митигация: cache-ване на agent decisions, batch processing на tool calls.",
      "Рискове: vendor lock-in и licensing. Митигация: използвай само open-source LLMs и self-hosted tools.",
      "Non-deterministic behavior (LLM избира грешен tool), infinite loops, prompt injection при external data, over-privilege (agent с достъп до повече от нужното). Митигация: max_iterations, tool sandboxing, input validation, least-privilege tools.",
      "Рискове: memory leaks при long conversations. Митигация: clear conversation history на всеки N turns, restart agent process нощно."
    ],
    "correct": 2,
    "explanation": "Production agent risks: (1) Tool misuse — LLM вика delete вместо read; fix: tool descriptions с explicit constraints. (2) Infinite loops — agent не може да реши task; fix: max_iterations=10. (3) Prompt injection — external data съдържа 'ignore previous instructions'; fix: input sanitization, separate system context. (4) Over-privilege — agent с write access когато само read е нужен; fix: principle of least privilege за всеки tool."
  },
  {
    "id": "aiml-022",
    "topic": "AI ML Basics",
    "type": "mcq",
    "difficulty": "medium",
    "question": "MCP Protocol — каква е разликата между 'Tool', 'Resource' и 'Prompt'?",
    "options": [
      "Tool е за read операции, Resource е за write операции, Prompt е за mixed read/write — разделение по data mutation риск.",
      "Всичките три са aliases за едно и също — различни имена за backward compatibility с различни MCP client версии.",
      "Tool е синхронна функция (LLM я вика с аргументи, получава резултат). Resource е URI-адресируем данни (LLM чете). Prompt е готов template, предлаган от server-а за reuse.",
      "Tool е само за CLI commands, Resource е за REST API calls, Prompt е за database queries — разделение по transport type."
    ],
    "correct": 2,
    "explanation": "MCP primitives: Tools — functions с side effects или computation (search_issues, create_file, run_query). Resources — static или dynamic data достъпна по URI (file:///path/to/doc, db://table/id). Prompts — reusable prompt templates параметризирани от server (полезни за slash commands в client). В практиката: Tools са най-използвани, Resources за context injection, Prompts за standardized workflows."
  },
  {
    "id": "aiml-023",
    "topic": "AI ML Basics",
    "type": "mcq",
    "difficulty": "easy",
    "question": "Кога ползваш Claude Code Skill вместо обикновена инструкция в CLAUDE.md?",
    "options": [
      "Когато имаш повтаряща се, multi-step задача с конкретен workflow (incident investigation, PR review, deploy checklist) — Skill-ът пакетира workflow-а и се invoke-ва с /skill-name при нужда, не при всяка сесия.",
      "Skill-овете са задължителни при всички задачи — CLAUDE.md е deprecated и ще бъде премахнат в следваща версия.",
      "Само когато задачата изисква bash команди — CLAUDE.md е за text instructions само, Skills са за executable workflows.",
      "Когато искаш Claude да пази информация между сесии — Skills имат persistent memory, CLAUDE.md се reset-ва при всяка нова сесия."
    ],
    "correct": 0,
    "explanation": "CLAUDE.md: винаги active инструкции (tone, conventions, что да не прави). Skill: invoke on demand с /skill-name когато имаш specific задача. Пример: CLAUDE.md казва 'don't use emojis'. /sre-investigate skill има стъпки за incident investigation. Skill-ът не се изпълнява при всяко съобщение — само когато го повикаш. Добро за: operational playbooks, structured workflows, team-shared procedures."
  },
  {
    "id": "aiml-024",
    "topic": "AI ML Basics",
    "type": "mcq",
    "difficulty": "easy",
    "question": "Few-shot prompting — какво означава и кога е по-добро от zero-shot?",
    "options": [
      "Zero-shot prompting: не давате примери — моделът разчита само на pretraining knowledge. Few-shot: давате 2–5 примера в prompt-а за desired format/behavior. По-добро при нестандартен output format или domain-специфична задача.",
      "Few-shot е термин за fine-tuning с малко данни — по-евтино от full fine-tuning но изисква GPU training setup.",
      "Few-shot е ограничение на token budget — изпращаш само 'few' tokens за да намалиш API cost, zero-shot е без ограничения.",
      "Двата термина са еднакви в практиката — разликата е само в академичната документация, не в реалните резултати."
    ],
    "correct": 1,
    "explanation": "Few-shot in-context learning: [Пример 1: Input → Output] [Пример 2: Input → Output] → [New Input: ?]. Моделът inferring-ва pattern-а без gradient updates. Когато е по-добро от zero-shot: нестандартен JSON формат, domain jargon, конкретен tone/style. Недостатък: консумира context window. Alternative: system prompt с описание на format-а (по-евтино от примери)."
  },
  {
    "id": "aiml-025",
    "topic": "AI ML Basics",
    "type": "mcq",
    "difficulty": "hard",
    "question": "LLM context window — какво е практическото ограничение при 200K token модели?",
    "options": [
      "200K token модели нямат практически ограничения — могат да обработват цели кодови бази без проблеми.",
      "Ограничението е само финансово — повече tokens = по-висок API cost, но качеството на отговорите е константно.",
      "Attention complexity е O(n²) — 200K tokens = 4x по-бавен/скъп от 100K. 'Lost in the middle' феномен: моделите обработват по-добре информация в началото и края на context-а. RAG решава чрез retrieval само на релевантните chunks.",
      "200K context window работи само с английски текст — при кирилица/CJK effective window е ~50K поради tokenization overhead."
    ],
    "correct": 2,
    "explanation": "Quadratic attention: self-attention e O(n²) в memory и compute — 2x context = 4x cost. 'Lost in the middle' (Liu et al. 2023): LLMs perform worse на information в средата на дълъг context. Затова RAG все още е релевантен дори с дълги context windows — по-евтино и по-precise да retrieve само нужното. В практиката: 200K token input = секунди inference latency + значителен cost."
  },
  {
    "id": "tls-001",
    "topic": "TLS Certificates",
    "type": "mcq",
    "difficulty": "easy",
    "question": "TLS (Transport Layer Security) — какво осигурява и как се различава от SSL?",
    "options": [
      "TLS осигурява confidentiality (encryption), integrity (MAC) и authentication (certificates). SSL е predecessor на TLS — SSL 3.0 е deprecated (POODLE attack), TLS 1.2 и 1.3 са current standards. 'SSL сертификат' е разговорен термин за X.509 TLS сертификат.",
      "TLS е само за HTTPS, SSL покрива всички encrypted протоколи — SMTPS, IMAPS, FTPS. Разлика е само в scope на приложение.",
      "SSL е по-сигурен от TLS защото използва 256-bit keys по подразбиране, TLS поддържа само 128-bit encryption.",
      "TLS работи на application layer, SSL работи на transport layer — затова TLS е по-бавен но по-сигурен."
    ],
    "correct": 0,
    "explanation": "TLS версии: SSL 2.0/3.0 — retired/broken. TLS 1.0/1.1 — deprecated (PCI DSS изисква минимум 1.2). TLS 1.2 — current widely supported. TLS 1.3 — latest, по-бърз handshake (1-RTT vs 2-RTT), премахнати слаби cipher suites. Проверка: openssl s_client -connect host:443 -tls1_3."
  },
  {
    "id": "tls-002",
    "topic": "TLS Certificates",
    "type": "mcq",
    "difficulty": "medium",
    "question": "X.509 сертификат — какво съдържа?",
    "options": [
      "Само public key и expiry дата — всичко друго се съхранява в Certificate Transparency log-овете отделно.",
      "Subject (CN, O, SAN), Issuer (CA name), Public key, Validity period (NotBefore/NotAfter), Serial number, Signature algorithm, CA's digital signature. Опционално: SAN extensions, Key Usage, CRL/OCSP URLs.",
      "Само encrypted private key — public key се извлича математически при TLS handshake от private key.",
      "IP адреси и DNS записи на сървъра, последно обновен timestamp и hash на hostname за verification."
    ],
    "correct": 1,
    "explanation": "X.509 структура: Version (v3), Serial Number (unique per CA), Signature Algorithm (sha256WithRSAEncryption), Issuer DN, Validity (NotBefore/NotAfter), Subject DN (CN=example.com), Subject Public Key Info (RSA 2048/4096 или EC P-256), Extensions (SAN, KeyUsage, ExtKeyUsage, OCSP). Важно: сертификатът НИКОГА не съдържа private key — private key е на сървъра, не се spodelя."
  },
  {
    "id": "tls-003",
    "topic": "TLS Certificates",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Certificate chain — Root CA, Intermediate CA, Leaf сертификат — каква е йерархията и защо?",
    "options": [
      "Leaf → Intermediate → Root е просто naming convention без реален security смисъл — може да се пропусне intermediate CA без загуба на сигурност.",
      "Root CA директно sign-ва всички leaf сертификати — intermediates са legacy artifact от преди публичния интернет.",
      "Root CA (самоподписан, offline/air-gapped, в hardware) sign-ва Intermediate CA. Intermediate sign-ва Leaf сертификата. Browsers trust-ват Root CAs. Защо: Root CA е offline (ако се компрометира Intermediate, Root revoke-ва само него без да сменя Root trust store).",
      "Всеки уебсайт е свой Root CA — browsers правят dynamic trust evaluation базирано на reputation score и certificate age."
    ],
    "correct": 2,
    "explanation": "PKI йерархия: Root CA (trusted anchor) → offline, HSM-protected, рядко използван. Intermediate CA → online, sign-ва end-entity certs. Leaf cert → за конкретен домейн/сервис. Защо не директно Root → Leaf: ако intermediate CA е компрометиран, само него revoke-ваш. Root CA промяна изисква update на всеки OS/browser trust store — огромна операция. Сервърите трябва да serve-ват пълния chain (leaf + intermediates)."
  },
  {
    "id": "tls-004",
    "topic": "TLS Certificates",
    "type": "mcq",
    "difficulty": "easy",
    "question": "Leaf (end-entity) сертификат — кой го получава и кой го sign-ва?",
    "options": [
      "Leaf сертификатът е само за root domains — subdomains имат отделен тип сертификат наречен 'branch certificate'.",
      "Leaf сертификатите се генерират автоматично от браузъра при първо посещение на сайт — сървърът само approve-ва.",
      "Leaf сертификатите могат да sign-ват други сертификати в emergency ситуации — това е позволено само с специален EV (Extended Validation) тип.",
      "Сервърът (example.com), крайният потребител (client certificate при mTLS), или service в microservices. Sign-ва се от Intermediate CA. Не може да sign-ва други сертификати (CA:FALSE в Basic Constraints extension)."
    ],
    "correct": 3,
    "explanation": "Leaf cert properties: Subject CN/SAN = hostname или wildcard (*.example.com). CA:FALSE — не може да sign-ва друг cert. Key Usage: digitalSignature, keyEncipherment. ExtKeyUsage: serverAuth (HTTPS) или clientAuth (mTLS). Validity: 90 дни (Let's Encrypt) до 1 година (commercial CAs — след 2020 max е 397 дни). CSR (Certificate Signing Request) се генерира от сървъра с private key, изпраща се на CA."
  },
  {
    "id": "tls-005",
    "topic": "TLS Certificates",
    "type": "mcq",
    "difficulty": "hard",
    "question": "TLS 1.3 handshake — как се различава от TLS 1.2 и защо е по-добър?",
    "options": [
      "TLS 1.3 използва само 1 round-trip (1-RTT) за нов connection (vs 2-RTT при 1.2), поддържа 0-RTT resumption за известни клиенти, премахна weak cipher suites (RC4, DES, RSA key exchange без PFS). По-бърз и по-сигурен.",
      "TLS 1.3 е по-бавен от 1.2 защото изисква допълнителна certificate validation стъпка, но е по-сигурен поради 256-bit minimum key size.",
      "TLS 1.3 премахна server certificates — работи само с public-key pinning, елиминирайки нуждата от CA инфраструктура.",
      "Разликата е само в certificate format — TLS 1.3 използва ED25519 keys задължително, TLS 1.2 използва само RSA."
    ],
    "correct": 0,
    "explanation": "TLS 1.2 handshake: ClientHello → ServerHello + Certificate + ServerHelloDone → ClientKeyExchange + ChangeCipherSpec → ServerFinished = 2 RTT. TLS 1.3: ClientHello (с key share) → ServerHello + {EncryptedExtensions + Certificate + Finished} = 1 RTT. 0-RTT (early data): client send data с предишен session ticket — но vulnerable на replay attacks. Премахнати от 1.3: RSA key exchange (no PFS), CBC mode ciphers, MD5/SHA-1."
  },
  {
    "id": "tls-006",
    "topic": "TLS Certificates",
    "type": "mcq",
    "difficulty": "medium",
    "question": "mTLS (Mutual TLS) — каква е разликата от обикновен TLS и кога го ползваш?",
    "options": [
      "mTLS е по-стара версия на TLS, преди да бъде добавена server-side authentication — не се препоръчва за нови проекти.",
      "При mTLS И сървърът, И клиентът представят X.509 сертификат за authentication. Сървърът verify-ва client cert срещу trusted CA. Използва се при service-to-service комуникация, zero-trust networks, Kubernetes service mesh.",
      "mTLS е TLS с multi-factor authentication — допълнително към сертификат изисква TOTP или hardware token от клиента.",
      "mTLS работи само вътре в Kubernetes cluster — не може да се имплементира между различни дата центрове или cloud provider-и."
    ],
    "correct": 1,
    "explanation": "Обикновен TLS: клиентът verify-ва сървъра. mTLS: сървърът СЪЩО verify-ва клиента с X.509 cert. Handshake добавя: CertificateRequest (server→client), Certificate + CertificateVerify (client→server). Use cases: service mesh (Linkerd, Istio) между microservices, Kubernetes API server → kubelet, Zero-trust networking, API clients с client certificates. Предимство: cryptographic identity без shared secrets/passwords."
  },
  {
    "id": "tls-007",
    "topic": "TLS Certificates",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Certificate revocation — OCSP vs CRL: каква е разликата?",
    "options": [
      "CRL е по-нов стандарт, заменящ OCSP — OCSP е deprecated в TLS 1.3 и не се поддържа от съвременни браузъри.",
      "OCSP работи само за wildcard сертификати, CRL е за single-domain — разделение по сертификат тип.",
      "И двете проверяват дали сертификатът е revoked. CRL (Certificate Revocation List): CA публикува списък с revoked certs — клиентът download-ва цял списък (може да е голям, cached). OCSP (Online Certificate Status Protocol): клиентът query-ва CA за конкретен cert — по-свеж, по-малко bandwidth.",
      "CRL проверява leaf сертификати, OCSP проверява само intermediate CA сертификати — различен scope на operation."
    ],
    "correct": 2,
    "explanation": "CRL: CA публикува X.509 v2 CRL — list с serialNumber на revoked certs + reason + timestamp. Проблем: може да расте до MB, cached за hours/days. OCSP: Real-time query: клиент → CA OCSP responder → good/revoked/unknown. Проблем: privacy (CA знае кой посещава кой сайт), latency. OCSP Stapling: сървърът cache-ва OCSP response и го attach-ва към TLS handshake — решава privacy и latency. Browsers: OCSP soft-fail (ако OCSP е down, connection продължава)."
  },
  {
    "id": "tls-008",
    "topic": "TLS Certificates",
    "type": "mcq",
    "difficulty": "hard",
    "question": "SNI (Server Name Indication) — защо е необходим и какъв е privacy проблемът?",
    "options": [
      "SNI е задължителен само за wildcard сертификати — single-domain сертификатите не изискват SNI.",
      "SNI е алтернатива на IP-based virtual hosting — позволява множество HTTPS сайтове на един IP, hostname-ът се изпраща в ClientHello ПРЕДИ TLS handshake. Privacy проблем: SNI е plaintext → ISP/MitM вижда кой hostname посещаваш.",
      "SNI криптира hostname в TLS handshake — именно за да скрие destination от network observers при surveillance.",
      "SNI се изпраща само при HTTP/2 connections — за HTTP/1.1 не е необходим поради различен connection model."
    ],
    "correct": 3,
    "explanation": "SNI problem: един IP → много HTTPS virtualHosts. Сървърът трябва да знае КОЙ certificate да serve-не ПРЕДИ TLS handshake (защото cert избора е в handshake). Решение: клиентът изпраща hostname в ClientHello extension. Privacy проблем: ClientHello е plaintext → network observer вижда server_name. Решение: ECH (Encrypted Client Hello) — TLS 1.3 extension, SNI е encrypted. Статус 2026: ECH се deploy-ва от Cloudflare, Firefox."
  },
  {
    "id": "tls-009",
    "topic": "TLS Certificates",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Certificate Pinning — какво е и кои са рисковете?",
    "options": [
      "Certificate Pinning е техника за hardcode-ване на expected public key или certificate hash в приложение/client. Защита от rogue CA издаване на fake cert. Голям риск: ако cert expire или се смени — app спира да работи докато не се релийзне update.",
      "Certificate Pinning е задължителен стандарт за всички banking apps — GDPR изисква pinning за финансови услуги в ЕС.",
      "Pinning означава cert не може да expire — CA го 'pin-ва' до explicit revocation request, игнорирайки NotAfter полето.",
      "Certificate Pinning се прилага само на server side — client-side pinning не е технически възможно поради OS trust store ограничения."
    ],
    "correct": 0,
    "explanation": "Cert Pinning: mobile app / HTTP client hardcode-ва SHA256 fingerprint на expected cert или public key. Случай: attacker compromise-ва CA и издава fake cert за example.com — pinned clients отказват connection. Проблеми: (1) Cert rotation = mandatory app update. (2) Debug с Charles Proxy е невъзможно. Google Chrome премахна HPKP (HTTP Public Key Pinning) header поради 'pinning disasters'. Препоръка 2026: вместо pinning → Certificate Transparency + CAA DNS records."
  },
  {
    "id": "tls-010",
    "topic": "TLS Certificates",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Let's Encrypt и ACME протоколът — как работят?",
    "options": [
      "Let's Encrypt е платена CA с автоматична renewal — безплатен е само за open-source проекти, commercial use изисква subscription.",
      "ACME протоколът автоматизира cert issuance: client (certbot/acme.sh) доказва domain ownership (HTTP-01: /.well-known/acme-challenge/ или DNS-01: TXT record), CA издава cert. Let's Encrypt е безплатна публична CA, cert-овете са валидни 90 дни.",
      "Let's Encrypt издава само wildcard сертификати и не поддържа single-domain certificates от 2023 насам.",
      "ACME работи само с Apache и Nginx уеб сървъри — за custom applications се изисква manual CSR процес."
    ],
    "correct": 1,
    "explanation": "ACME (RFC 8555): Automated Certificate Management Environment. Challenges: HTTP-01 (server serve-ва token на /.well-known/acme-challenge/TOKEN — proves control of web server), DNS-01 (добавяш TXT запис в DNS — required за wildcard certs). Let's Encrypt: безплатна, автоматична, 90-дневни certs (кратък период → force automation, limit breach impact). Clients: certbot, acme.sh, Caddy (вграден), cert-manager (Kubernetes)."
  },
  {
    "id": "tls-011",
    "topic": "TLS Certificates",
    "type": "mcq",
    "difficulty": "hard",
    "question": "mTLS в Kubernetes service mesh (Linkerd/Istio) — как се управляват сертификатите?",
    "options": [
      "Kubernetes TLS secrets се копират ръчно между namespaces — DevOps екипът manage-ва ротацията на всеки 90 дни.",
      "Service mesh не използва истински X.509 сертификати — работи с shared symmetric keys, distribute-нати чрез Kubernetes Secrets.",
      "Всеки pod генерира собствен Root CA при стартиране — нова CA йерархия per deployment без централна coordination.",
      "Control plane (Linkerd Identity / Istio Istiod) е вътрешна CA. При pod start, proxy (sidecar) request-ва cert от control plane. Cert-овете са short-lived (24h) и auto-rotated. Identity = SPIFFE URI (spiffe://cluster/ns/namespace/sa/serviceaccount)."
    ],
    "correct": 3,
    "explanation": "Linkerd flow: (1) Linkerd Identity Service е Intermediate CA (signed от user-provided Root CA). (2) При pod start: linkerd-proxy init-ва, request-ва SVID (SPIFFE Verifiable Identity Document) от Identity. (3) Identity issue-ва short-lived leaf cert (default 24h). (4) Proxy автоматично renew-ва преди expiry. (5) mTLS е automatic между всички meshed pods. Операторите manage-ват само Root + Intermediate CA — не individual pod certs."
  },
  {
    "id": "tls-012",
    "topic": "TLS Certificates",
    "type": "mcq",
    "difficulty": "medium",
    "question": "CAA (Certification Authority Authorization) DNS record — какво прави?",
    "options": [
      "CAA record е задължителен за HTTPS да работи — без него браузърите показват 'Not Secure' предупреждение.",
      "CAA record криптира DNS queries за домейна — предотвратява DNS spoofing при cert validation.",
      "CAA record в DNS дефинира кои CA-та имат право да издават сертификати за домейна. Пример: 0 issue 'letsencrypt.org' — само Let's Encrypt може да издаде cert. Предотвратява неавторизирани CA от издаване на certs.",
      "CAA record автоматично renew-ва сертификата когато той е на 30 дни от expiry — DNS-based renewal trigger."
    ],
    "correct": 2,
    "explanation": "CAA (RFC 8659): example.com. IN CAA 0 issue 'letsencrypt.org' — само LE може да издаде single-domain cert. 0 issuewild 'sectigo.com' — само Sectigo за wildcards. 0 iodef 'mailto:security@example.com' — notify при unauthorized request. CAs са задължени (по CA/Browser Forum) да проверяват CAA преди issuance. Проблем: CAA защитава от rogue CA issuance, но не от compromised private key."
  },
  {
    "id": "tls-013",
    "topic": "TLS Certificates",
    "type": "mcq",
    "difficulty": "easy",
    "question": "SAN (Subject Alternative Names) extension — защо е необходим?",
    "options": [
      "SAN extension е алтернатива на CN (Common Name) за multi-domain сертификати. Браузърите вече игнорират CN за hostname matching — само SAN-ите се проверяват (RFC 2818). Един cert може да cover-ва: *.example.com, example.com, api.example.com.",
      "SAN е задължителен само за wildcard сертификати — single-domain сертификатите използват само CN поле.",
      "SAN extension пази списък с revoked serial numbers вътре в самия сертификат — алтернатива на external CRL.",
      "SAN е security feature добавен в TLS 1.3 — при TLS 1.2 не се поддържа и се ползва само CN за hostname validation."
    ],
    "correct": 0,
    "explanation": "Исторически: CN (Common Name) се ползваше за hostname. Проблем: CN е един hostname. Решение: SAN extension — списък от DNS names, IP addresses, email адреси. Chrome deprecate-ва CN matching от 2017 — само SAN се проверява. Практически: openssl req -subj '/CN=example.com' -addext 'subjectAltName=DNS:example.com,DNS:www.example.com,DNS:api.example.com'. cert-manager в Kubernetes автоматично popula-ва SAN."
  },
  {
    "id": "tls-014",
    "topic": "TLS Certificates",
    "type": "mcq",
    "difficulty": "hard",
    "question": "Perfect Forward Secrecy (PFS) — какво осигурява и как се постига?",
    "options": [
      "PFS е feature само на TLS 1.3 — TLS 1.2 не го поддържа и всички TLS 1.2 connections са retroactively decryptable.",
      "PFS гарантира, че компрометирането на server's long-term private key не позволява decryptиране на минали sessions. Постига се с ephemeral Diffie-Hellman (ECDHE) — нов ключ per session, не derived от server cert private key.",
      "PFS означава сертификатът не може да expire — автоматично се renew-ва от CA при изтичане без нова private key.",
      "PFS е задължителен само за financial и healthcare services — за обикновени уебсайтове е optional performance optimization."
    ],
    "correct": 1,
    "explanation": "Проблем без PFS: attacker записва encrypted traffic сега → след 5 години получава server private key → decrypt-ва всичко ретроспективно. PFS решение: ECDHE (Ephemeral Elliptic Curve Diffie-Hellman) генерира временен ключ per session. Session key НЕ е derivable от server cert private key. Компрометиране на cert → past sessions са safe. TLS 1.3 изисква PFS (mandatory ECDHE). TLS 1.2: ако cipher suite е ECDHE-RSA-AES256-GCM-SHA384 → PFS. RSA key exchange (no DHE) → no PFS."
  },
  {
    "id": "tls-015",
    "topic": "TLS Certificates",
    "type": "mcq",
    "difficulty": "medium",
    "question": "Certificate expiry в production — какви са best practices за мониторинг и ротация?",
    "options": [
      "Ротирай сертификати само когато expire-нат — браузърите дават 30-дневен гратисен период след expiry.",
      "Достатъчно е да провериш сертификата веднъж при деплой — ако тогава е валиден, следващата проверка е при следващия деплой.",
      "Prometheus blackbox_exporter scrape-ва TLS endpoints и expose-ва ssl_cert_not_after метрика. Alert при < 30 дни. Kubernetes: cert-manager автоматично renew-ва 2/3 от lifecycle. Wildcard certs (DNS-01) изискват DNS API access за automation.",
      "Expired certificates трябва само да се revoке — след revocation браузърите автоматично download-ват нов сертификат от CA."
    ],
    "correct": 2,
    "explanation": "Production cert management: (1) Prometheus alert: ssl_cert_not_after - time() < 30*24*3600. (2) cert-manager в K8s: Issue Certificate resource → автоматично CSR → CA sign → Secret update → pod restart ако нужно. (3) Let's Encrypt: 90 дни → renew at 60 дни (certbot cron). (4) Wildcard cert rotation: DNS-01 challenge → needs DNS provider API key. (5) Checklist при cert change: web servers, load balancers, internal services, monitoring, mTLS clients трябва да trust новия cert."
  }
];
// end QUESTIONS
