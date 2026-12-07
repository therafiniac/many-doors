const guide = 'https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/az-900';

const domains = [
  { id: 'cloud', title: 'Cloud concepts', weight: '25–30%', icon: 'cloud', description: 'Build your foundation in cloud models, benefits, pricing, and shared responsibility.' },
  { id: 'architecture', title: 'Architecture & services', weight: '35–40%', icon: 'layers', description: 'Design how the store runs, connects, stores data, and grants access in Azure.' },
  { id: 'governance', title: 'Management & governance', weight: '30–35%', icon: 'shield', description: 'Manage spending, enforce standards, deploy resources, and diagnose issues.' },
];

// Each objective contains a teaching note, an original practice question, and
// its options. The correct option is first here and shuffled during practice.
const mission = (id, domain, title, scenario, task, entries, simulation) => ({
  id, domain, title, scenario, task, simulation,
  objectives: entries.map(([key, title, explanation, prompt, ...options]) => ({
    id: key, title, explanation, prompt, options,
  })),
});

const missions = [
  mission('cloud-models', 'cloud', 'Cloud models and billing',
    'The store has outgrown its first server. Its team needs room to grow, and some inventory systems must stay on premises.',
    'Choose where each workload should run and how to pay for it.', [
      ['cloud-computing', 'Cloud computing', 'Cloud computing delivers resources such as servers, storage, and networking over the internet. You can provision capacity on demand instead of buying hardware upfront.', 'What makes provisioning a server in minutes possible?', 'On-demand cloud computing', 'A fixed hardware purchase cycle', 'An offline backup'],
      ['cloud-models', 'Public, private, and hybrid cloud', 'A public cloud uses provider infrastructure shared across customers with logical isolation. A private cloud is dedicated to one organization. Hybrid cloud connects private or on-premises systems with public cloud services.', 'Which description fits a private cloud?', 'Cloud infrastructure dedicated to one organization', 'A subnet in any public cloud', 'Two public cloud providers working together'],
      ['model-selection', 'Choosing a cloud model', 'Public cloud suits workloads that need elastic rented capacity. Private cloud can suit strict infrastructure control. Hybrid cloud helps when local systems must keep running alongside cloud services.', 'Inventory stays on premises while the website runs in Azure. The two systems must communicate. Which model fits?', 'Hybrid cloud', 'Public cloud only', 'Private cloud only'],
      ['consumption', 'Consumption-based billing', 'With consumption pricing, measured usage drives charges. A stopped or deleted service may still leave billable dependencies such as storage. Check the meters for each resource.', 'Which pricing model charges based on measured usage?', 'Consumption based', 'Fixed upfront hardware purchase', 'Perpetual license only'],
      ['pricing-models', 'Comparing pricing models', 'Pay-as-you-go suits uncertain demand. Reservations or savings plans can reduce eligible costs in exchange for a commitment. An upfront server purchase is capital expenditure. Recurring cloud usage is generally operational expenditure.', 'The store is testing a short-lived workload with uncertain usage. Which pricing approach avoids a long commitment?', 'Pay-as-you-go', 'A multi-year reservation', 'Purchase servers upfront'],
      ['serverless', 'Serverless', 'With serverless computing, the provider manages the underlying servers. Code can run in response to events, such as a new order. Scaling and billing depend on the service and hosting plan.', 'Which approach fits a small job that runs whenever an order arrives, with infrastructure managed by Azure?', 'Serverless event-driven compute', 'A dedicated physical server the team patches', 'Azure File Sync'],
    ]),
  mission('cloud-benefits', 'cloud', 'Availability, scale, and cloud benefits',
    'A weekend sale brings a sudden traffic spike. The team needs the storefront to remain reachable and wants a repeatable way to operate it.',
    'Match each operational need to the cloud benefit that addresses it.', [
      ['availability-scale', 'High availability and scalability', 'High availability reduces downtime through redundancy and failover. Scalability lets you add capacity. Scale up by increasing the size of an instance or scale out by adding instances. Elasticity adjusts capacity as demand changes.', 'The storefront needs more instances during a sale. Which change is it making?', 'Scaling out', 'Scaling up', 'Restoring from backup'],
      ['reliability', 'Reliability and predictability', 'Reliability helps a system recover from failures and continue operating. Predictability covers expected performance and cost, supported by service commitments, testing, monitoring, and estimates.', 'Which design choice most directly improves reliability when an instance fails?', 'Route traffic to another healthy instance', 'Give the instance a descriptive tag', 'Move the deployment script into version control'],
      ['security-governance-benefits', 'Security and governance benefits', 'Central controls can help enforce consistent configurations and access across many resources. Organizations still decide what controls to apply and who gets access.', 'Which cloud benefit helps apply the same resource standards across multiple teams?', 'Governance', 'Elasticity', 'Consumption billing'],
      ['manageability', 'Manageability', 'You can manage cloud resources using a portal, command-line tools, APIs, and templates. Automation makes repetitive actions easier to perform consistently.', 'What illustrates cloud manageability?', 'Automating repeatable resource changes with scripts', 'Buying an extra server in advance', 'Putting every workload on one VM'],
    ]),
  mission('service-types', 'cloud', 'Service types and shared responsibility',
    'The store needs a managed web host, a legacy server with custom software, and a ready-to-use email service.',
    'Compare who manages each layer before choosing a service model.', [
      ['shared-responsibility', 'Shared responsibility', 'Microsoft manages Azure physical facilities, hosts, and physical networking. Customers retain responsibilities for their data, identities, and access. The split for applications, operating systems, and network controls depends on the service model.', 'Who patches the guest operating system on a standard Azure virtual machine?', 'The customer', 'Microsoft', 'The internet service provider'],
      ['iaas', 'Infrastructure as a service', 'IaaS provides infrastructure such as virtual machines, disks, and virtual networks. The customer configures the guest operating system and installed applications.', 'The legacy app requires a customized guest OS. Which model gives the team that control?', 'IaaS', 'PaaS', 'SaaS'],
      ['paas', 'Platform as a service', 'PaaS provides a managed environment for applications. For example, with Azure App Service the team deploys and configures its code while Azure manages underlying infrastructure and OS maintenance.', 'Which model lets the team deploy its web code into a managed runtime?', 'PaaS', 'IaaS', 'SaaS'],
      ['saas', 'Software as a service', 'SaaS provides a finished application operated by the vendor. Customers use and configure it, manage their users, and retain responsibilities for their data and access.', 'Employees need ready-to-use hosted business email. Which model fits?', 'SaaS', 'IaaS', 'PaaS'],
      ['service-selection', 'Choosing a service type', 'Choose IaaS when you need OS control, PaaS when you want to focus on application code, and SaaS when you need a finished application.', 'Which pairing matches the store’s requirements?', 'Legacy VM → IaaS, managed web host → PaaS, hosted email → SaaS', 'Legacy VM → SaaS, managed web host → IaaS, hosted email → PaaS', 'Legacy VM → PaaS, managed web host → SaaS, hosted email → IaaS'],
    ], 'responsibility'),
  mission('azure-geography', 'architecture', 'Regions and availability zones',
    'The store is preparing for launch. It must choose a deployment location and keep serving customers during a local infrastructure failure.',
    'Decide how Azure locations and redundancy fit the store’s needs.', [
      ['regions', 'Regions, region pairs, and sovereign regions', 'An Azure region is a geographic area with Azure datacenters. Some regions are paired for certain cross-region capabilities. Availability and replication depend on the service. Sovereign Azure clouds serve specific regulatory needs, such as Azure Government.', 'What should the team consider for a workload governed by requirements specific to a sovereign cloud?', 'Whether an appropriate sovereign Azure cloud meets its requirements', 'Whether two subnets have identical names', 'Whether a storage account has a cost tag'],
      ['zones', 'Availability zones', 'Availability zones are physically separate groups of datacenters within a region, with independent power, cooling, and networking. Configuring supported workloads across zones can help them survive a zone outage.', 'Which placement protects a supported workload against the loss of one zone?', 'Distribute instances across availability zones in one region', 'Put all instances in one zone', 'Give the instances different resource tags'],
      ['datacenters', 'Datacenters', 'Datacenters are physical facilities containing servers, networking, and supporting infrastructure. Azure groups these facilities into geographic regions and, where supported, availability zones.', 'Where is the physical hardware underlying Azure services housed?', 'Azure datacenters', 'Resource groups', 'Subscriptions'],
    ], 'availability'),
  mission('resource-organization', 'architecture', 'Azure resource hierarchy',
    'The store wants different billing and access boundaries for production and development, and consistent rules across both.',
    'Place resources at the scope where the team needs to manage them.', [
      ['resources', 'Resources and resource groups', 'A resource is an Azure service instance, such as a VM. A resource group is a logical container for resources managed together. A resource belongs to one resource group at a time, and group members can be in different Azure regions.', 'Where should the team place the interrelated resources for a deployment with a shared lifecycle?', 'In a resource group', 'In an availability zone definition', 'In a billing invoice'],
      ['subscriptions', 'Subscriptions', 'Subscriptions provide boundaries for Azure resource usage, billing, access, and some quotas. A subscription contains resource groups.', 'Which boundary can separate production and development resource billing?', 'Separate subscriptions', 'Separate zone numbers', 'Separate VM guest accounts'],
      ['management-groups', 'Management groups', 'Management groups organize subscriptions into a hierarchy. Policies and access assignments at a parent scope can be inherited by descendants.', 'Where can the team assign a common policy across a collection of subscriptions?', 'A parent management group', 'One VM in each region', 'An availability set'],
      ['hierarchy', 'Scope hierarchy', 'The Azure scope order from broad to narrow is management group, subscription, resource group, then resource. Scope affects where access or policy applies.', 'Which order goes from broadest to narrowest?', 'Management group → subscription → resource group → resource', 'Subscription → resource → resource group → management group', 'Resource group → management group → subscription → resource'],
    ]),
  mission('compute-hosting', 'architecture', 'Compute and application hosting',
    'The store is splitting its website, order processor, and employee desktops into workloads with different infrastructure needs.',
    'Select compute and hosting options for each workload.', [
      ['compute-types', 'VMs, containers, and functions', 'VMs provide a complete guest OS. Containers package an app and its dependencies while sharing a host kernel. Azure Functions runs code in response to triggers such as timers or messages.', 'Which option is the most direct fit for running a short handler when an order message arrives?', 'Azure Functions', 'Azure Virtual Desktop', 'Azure DNS'],
      ['vm-options', 'VM options', 'Azure VMs supply configurable guest operating systems. VM Scale Sets manage groups of VMs and can autoscale. Availability sets distribute VMs across fault and update domains. Azure Virtual Desktop delivers remote desktops or applications.', 'Which service fits a web tier that needs a group of similar VMs with autoscaling?', 'Virtual Machine Scale Sets', 'Azure Virtual Desktop', 'An availability set alone'],
      ['vm-resources', 'VM dependencies', 'A typical Azure VM needs an OS disk and a network interface that connects to a subnet in a virtual network. Data disks and public IP addresses can be added when needed.', 'Which resource connects an Azure VM to a subnet?', 'A network interface', 'An Azure Policy assignment', 'A Blob access tier'],
      ['hosting-options', 'Application hosting', 'App Service hosts managed web apps. Azure Container Apps runs containerized workloads with managed infrastructure, and AKS provides managed Kubernetes. Use VMs when the application needs guest OS control.', 'Which service directly fits a standard web app that the team wants to deploy without running its own VM?', 'Azure App Service', 'Azure Virtual Desktop', 'Azure Data Box'],
    ]),
  mission('networking', 'architecture', 'Networks and private access',
    'The store’s cloud apps need to talk to each other and to its warehouse. Its data service should be reachable through a private IP.',
    'Choose how the store’s systems connect.', [
      ['virtual-networking', 'Virtual networks and connectivity', 'A virtual network provides an isolated address space, divided into subnets. Peering connects virtual networks using Azure’s backbone. Azure DNS hosts DNS zones. VPN Gateway can carry encrypted traffic over the internet. ExpressRoute provides private connectivity through a provider.', 'Which option provides private connectivity from the warehouse to Microsoft cloud services through a connectivity provider?', 'ExpressRoute', 'Azure DNS', 'VNet peering by itself'],
      ['endpoints', 'Public and private endpoints', 'A public endpoint is addressed publicly, with access controlled by the service. A private endpoint gives a supported service a private IP in your virtual network through Azure Private Link.', 'Which option gives the storage service a private IP in the store’s virtual network?', 'Private endpoint', 'Public endpoint', 'Azure DNS public zone alone'],
    ]),
  mission('storage', 'architecture', 'Storage, redundancy, and data movement',
    'The store needs storage for photos, staff files, order messages, and archived records. It also needs to move data out of its old environment.',
    'Choose storage and migration tools based on the kind of data, how often it is accessed, and how it will move.', [
      ['storage-services', 'Storage services', 'Blob stores unstructured objects. Files provides managed file shares. Queue stores messages for asynchronous processing. Table stores schemaless key-attribute data. Managed Disks handle VM block storage.', 'Which service fits product images that the web app reads as objects?', 'Azure Blob Storage', 'Azure Queue Storage', 'Azure Table Storage'],
      ['storage-tiers', 'Blob access tiers', 'Hot suits frequent access. Cool and cold suit progressively less frequent access with different storage and access costs. Archive is offline and requires rehydration before reading.', 'Which tier is designed for rarely read data where delayed retrieval is acceptable?', 'Archive', 'Hot', 'Premium file shares'],
      ['redundancy', 'Redundancy options', 'LRS replicas stay in one physical location in the primary region. ZRS spans availability zones. GRS adds a secondary region with locally redundant copies. GZRS combines primary-region zone redundancy and secondary-region replication. RA options expose reads from the secondary.', 'Which option replicates synchronously across availability zones within the primary region, without requiring another region?', 'ZRS', 'LRS', 'GRS'],
      ['storage-accounts', 'Storage account options', 'A storage account provides a namespace and configuration for supported data services. Standard general-purpose v2 is a common choice for blobs, files, queues, and tables. Premium account types target workloads such as block blobs, file shares, or page blobs.', 'Which common account type supports blobs, files, queues, and tables under one account?', 'Standard general-purpose v2', 'Premium block blob account', 'Premium file share account'],
      ['file-tools', 'File movement tools', 'AzCopy is a command-line utility for transferring data to and from Azure Storage. Storage Explorer is a graphical tool. Azure File Sync syncs Windows Server file shares with Azure Files and can cache files locally.', 'Which tool fits a scheduled script that uploads many files to Blob Storage?', 'AzCopy', 'Azure Storage Explorer GUI', 'Microsoft Entra Conditional Access'],
      ['migration', 'Migration options', 'Azure Migrate helps discover, assess, and migrate workloads such as on-premises servers. Azure Data Box ships a physical appliance for moving large amounts of data when network transfer is impractical.', 'The warehouse has a slow connection and needs to move terabytes of archived files. Which option fits an offline bulk transfer?', 'Azure Data Box', 'Azure Advisor', 'Azure Policy'],
    ]),
  mission('identity', 'architecture', 'Identity and authentication',
    'Employees need a simpler sign-in process, and external suppliers need limited access. Legacy apps still expect traditional directory protocols.',
    'Choose how people and applications sign in.', [
      ['directories', 'Entra directory services', 'Microsoft Entra ID provides cloud identity and access management. Microsoft Entra Domain Services provides managed traditional domain features such as domain join, LDAP, Group Policy, and Kerberos or NTLM.', 'A migrated legacy app needs managed LDAP and domain join. Which service fits?', 'Microsoft Entra Domain Services', 'Azure Files by itself', 'Azure Resource Manager'],
      ['authentication', 'SSO, MFA, and passwordless', 'Single sign-on lets users access multiple apps after signing in once. MFA requires proof from multiple factor categories. Passwordless methods such as passkeys let users authenticate without typing an account password.', 'Which feature lets employees use one sign-in session across multiple connected apps?', 'Single sign-on', 'A resource lock', 'A management group'],
      ['external-identities', 'External identities', 'Microsoft Entra External ID supports access for people outside the organization. B2B collaboration lets guests use their own identity to access resources they have been granted.', 'A supplier needs to collaborate using its existing organizational identity. Which option fits?', 'Entra B2B collaboration', 'A shared staff username and password', 'A resource lock'],
      ['conditional-access', 'Conditional Access', 'Conditional Access evaluates signals such as identity, device, location, or risk and applies controls such as requiring MFA, requiring a compliant device, or blocking access.', 'What can require MFA when a user signs in under specified conditions?', 'Microsoft Entra Conditional Access', 'Azure Cost Management', 'Azure resource tags'],
    ]),
  mission('security', 'architecture', 'Access and cloud security',
    'The store needs a contractor to inspect a resource, and its team wants better security visibility without broadening access.',
    'Apply least privilege and choose controls that work together.', [
      ['rbac', 'Azure role-based access control', 'Azure RBAC grants permissions to a principal by assigning a role at a scope. A Reader role lets someone view resources at that scope. Assign the smallest role and scope that meet the need.', 'A contractor only needs to inspect the resources in one resource group. Which assignment fits?', 'Reader on that resource group', 'Owner on the subscription', 'Contributor on the management group'],
      ['zero-trust', 'Zero Trust', 'Zero Trust follows three principles. Verify explicitly using available signals, use least-privilege access, and assume breach to limit the impact of compromise.', 'Which decision follows Zero Trust?', 'Verify requests using identity and device signals, even from an internal network', 'Automatically trust everyone on the office network', 'Give every employee permanent administrative access'],
      ['defense', 'Defense in depth', 'Defense in depth uses layers of controls across areas such as identity, networking, compute, applications, and data. Another layer can still limit an incident if one control fails.', 'Which approach shows defense in depth?', 'Use MFA, network segmentation, and application authorization together', 'Rely only on a perimeter firewall', 'Rely only on a single password policy'],
      ['defender', 'Microsoft Defender for Cloud', 'Defender for Cloud helps assess cloud security posture and provides recommendations. Defender plans can also add workload protection and security alerts.', 'Which service can assess security posture and recommend hardening across cloud resources?', 'Microsoft Defender for Cloud', 'Azure Storage Explorer', 'Azure Service Health'],
    ]),
  mission('costs', 'governance', 'Costs, budgets, and tags',
    'Finance wants a forecast before launch and a warning when actual costs approach a threshold. It also wants to see costs by team.',
    'Pick tools for estimates, actual spend, and resource organization.', [
      ['cost-factors', 'Cost drivers', 'Azure charges depend on service, SKU, region, measured usage, and eligible discounts. Storage and outbound data transfer can contribute to costs even if you are focused on compute.', 'Which change can affect cost even when compute hours remain unchanged?', 'Higher outbound data transfer', 'Changing a resource’s display description', 'Opening the Azure portal'],
      ['calculator', 'Pricing Calculator', 'The Azure Pricing Calculator estimates planned costs. Choose services, region, SKU, and expected use. The estimate depends on your assumptions and can differ from the final bill.', 'Which tool should you use before deployment to estimate what a configuration will cost?', 'Azure Pricing Calculator', 'Azure Service Health', 'Azure Activity Log'],
      ['cost-management', 'Cost Management', 'Cost Management helps analyze usage, track spending, and create budgets with alerts. A budget alert by itself does not shut down the resources.', 'Which feature can notify finance when spending reaches a threshold?', 'A Cost Management budget alert', 'An Azure resource lock', 'A private endpoint'],
      ['tags', 'Tags', 'Tags attach key-value metadata such as Department=Retail to supported resources. Tags can help group and filter costs. Resource group tags are not automatically inherited by resources.', 'Which feature labels individual resources with a cost center?', 'Tags', 'Availability zones', 'VM fault domains'],
    ], 'cost'),
  mission('governance', 'governance', 'Policy, locks, and data governance',
    'The store must limit deployments to approved regions, prevent accidental database deletion, and catalog sensitive data.',
    'Match each requirement to its governance control.', [
      ['purview', 'Microsoft Purview', 'Microsoft Purview helps discover, catalog, classify, and govern data across supported sources. It can help teams understand where sensitive information is stored.', 'Which service fits discovering and classifying sensitive data across sources?', 'Microsoft Purview', 'Azure VPN Gateway', 'Azure VM Scale Sets'],
      ['policy', 'Azure Policy', 'Azure Policy evaluates resource configurations against organizational requirements. A policy can audit, deny, or remediate supported conditions depending on its configured effect.', 'What can deny deployment to unapproved Azure regions?', 'Azure Policy with a deny effect', 'A tag by itself', 'A CanNotDelete lock'],
      ['locks', 'Resource locks', 'CanNotDelete blocks deletion while allowing changes. ReadOnly also restricts changes. Azure resource locks apply to control-plane operations and can be inherited from parent scopes.', 'Which control keeps the team from accidentally deleting a resource while still allowing changes?', 'CanNotDelete lock', 'ReadOnly lock', 'A cost budget alert'],
    ]),
  mission('deployment', 'governance', 'Deploying and managing Azure',
    'The store wants repeatable deployments, an easy way to run scripts, and a management view for servers outside Azure.',
    'Decide how the team will deploy and manage infrastructure at scale.', [
      ['portal', 'Azure portal', 'The Azure portal is a web interface for creating, configuring, managing, and inspecting Azure resources.', 'What is the browser-based graphical interface for managing Azure resources?', 'Azure portal', 'Azure DNS', 'Azure Files'],
      ['command-tools', 'Cloud Shell, CLI, and PowerShell', 'Cloud Shell is a browser-based environment that offers Bash and PowerShell. Azure CLI uses az commands. Azure PowerShell uses Az module cmdlets. Both command-line tools can also run outside Cloud Shell.', 'What provides an authenticated browser-based terminal with Bash or PowerShell?', 'Azure Cloud Shell', 'Azure Pricing Calculator', 'Microsoft Purview'],
      ['arc', 'Azure Arc', 'Azure Arc brings supported servers, Kubernetes clusters, and other resources outside Azure into Azure’s management plane so teams can manage them consistently across environments.', 'Which service can bring on-premises servers into Azure management without moving the workloads to Azure?', 'Azure Arc', 'Azure Data Box', 'Azure Functions'],
      ['iac', 'Infrastructure as code', 'IaC defines infrastructure in version-controlled files so environments can be reviewed, reproduced, and deployed consistently. ARM templates and Bicep support declarative definitions.', 'What approach makes it easier to recreate the same test environment from versioned definitions?', 'Infrastructure as code', 'Only creating each resource by hand', 'Applying one billing tag'],
      ['arm', 'ARM and ARM templates', 'Azure Resource Manager is Azure’s deployment and management layer. ARM templates are declarative JSON files describing resources and their configuration. Bicep compiles to ARM templates.', 'What describes the desired Azure resources in a declarative JSON deployment file?', 'An ARM template', 'An Azure Service Health alert', 'A Microsoft Entra user group'],
    ]),
  mission('monitoring', 'governance', 'Monitoring and health',
    'Shoppers are reporting slow checkout. The team needs to distinguish an application problem from an Azure incident and get actionable alerts.',
    'Choose the tool that answers each operational question.', [
      ['advisor', 'Azure Advisor', 'Advisor analyzes resource configuration and usage and recommends improvements across areas such as reliability, performance, cost, security, and operational excellence.', 'Which service provides optimization recommendations for existing Azure resources?', 'Azure Advisor', 'Azure Data Box', 'Azure DNS'],
      ['service-health', 'Azure Service Health', 'Service Health provides personalized information about Azure incidents, planned maintenance, and advisories relevant to your services and regions. Resource Health reports the health of individual resources.', 'Which tool reports an Azure service incident that affects the store’s regions or subscriptions?', 'Azure Service Health', 'Azure Pricing Calculator', 'An ARM template'],
      ['monitor', 'Azure Monitor tools', 'Azure Monitor collects and analyzes telemetry. Log Analytics queries log data, alerts notify or trigger actions when conditions are met, and Application Insights provides application performance telemetry such as request latency and failures.', 'Which capability helps trace slow requests, failures, and dependencies in the checkout application?', 'Application Insights', 'Azure Policy', 'Azure Service Health'],
    ]),
];

const questions = missions.flatMap(({ id: mission, domain, objectives }) =>
  objectives.map(question => ({ ...question, mission, domain })));

const scenarios = [
  ['model-selection', 'The company has a policy requiring dedicated cloud hardware that it operates itself. What cloud model fits?', 'Private cloud', 'Public cloud', 'SaaS'],
  ['availability-scale', 'Database memory is the bottleneck. The team replaces the instance with a larger one. What changed?', 'The database scaled up', 'The database scaled out', 'The database became serverless'],
  ['shared-responsibility', 'An employee leaves the company. Who must remove their access to the store’s SaaS account?', 'The customer organization', 'The SaaS provider acting without customer input', 'The datacenter operator'],
  ['service-selection', 'The team is building its own product catalog UI and wants a managed runtime. It does not need guest OS access. Which service model fits?', 'PaaS', 'IaaS', 'SaaS'],
  ['zones', 'Two VM instances are in the same Azure region but have separate power and cooling infrastructure. What placement explains this?', 'Different availability zones', 'Different subscriptions', 'Different Azure resource groups'],
  ['hierarchy', 'The team applies a management policy at subscription scope. Which resources fall within that scope?', 'The subscription’s resource groups and their resources', 'All sibling subscriptions', 'All resources in the same Azure region'],
  ['vm-options', 'The team wants to reduce exposure to hardware faults and planned host updates within one datacenter. Which VM feature separates fault and update domains?', 'An availability set', 'Azure Virtual Desktop', 'Azure App Service'],
  ['virtual-networking', 'The team needs an encrypted connection from its warehouse over the public internet. Which Azure option provides this?', 'Azure VPN Gateway', 'Azure DNS', 'ExpressRoute'],
  ['storage-services', 'The order worker must pick up messages asynchronously after checkout. Which storage service is designed for this?', 'Azure Queue Storage', 'Azure Table Storage', 'Azure Files'],
  ['file-tools', 'The store needs a local Windows Server cache backed by an Azure file share. Which tool can keep the two in sync?', 'Azure File Sync', 'AzCopy alone', 'Azure Storage Explorer'],
  ['redundancy', 'The store needs storage replicated across zones in its primary region and also into a secondary region. Which replication option combines these?', 'GZRS', 'LRS', 'ZRS'],
  ['authentication', 'A user enters a password and approves a sign-in using a registered authenticator. Which concept does this demonstrate?', 'Multifactor authentication', 'A resource lock', 'Passwordless authentication'],
  ['rbac', 'An operations engineer needs to restart and configure a VM without granting access to colleagues. Which built-in role generally fits better than Owner?', 'Contributor at the required scope', 'Reader at the required scope', 'Billing Reader at the required scope'],
  ['cost-management', 'A budget alert has fired for the store’s subscription. What happens by default?', 'An alert is sent according to the budget settings', 'All virtual machines are deleted', 'Azure changes the billing currency'],
  ['locks', 'The store wants to allow administrators to view a resource but block control-plane updates and deletion. Which lock fits?', 'ReadOnly', 'CanNotDelete', 'No lock with a cost tag'],
  ['command-tools', 'The deployment script uses commands beginning with az. Which tool does it require?', 'Azure CLI', 'Azure PowerShell cmdlets', 'Azure Advisor'],
  ['monitor', 'The team has collected logs and wants to query them across a time window. Which capability should it use?', 'Log Analytics', 'Azure Service Health', 'Azure Resource Manager'],
];

const questionBank = [
  ...questions.map(question => ({ ...question, objectiveId: question.id })),
  ...scenarios.map(([objectiveId, prompt, ...options]) => ({
    ...questions.find(question => question.id === objectiveId),
    id: objectiveId + '-scenario', objectiveId, prompt, options,
  })),
];

const course = {
  id: 'az-900', title: 'AZ-900 Mission Lab', label: 'AZ-900',
  eyebrow: 'MICROSOFT AZURE FUNDAMENTALS',
  headline: ['Your AZ-900', 'study workspace'],
  summary: 'Learn Azure through realistic missions, practice the exam objectives, and see where to focus next.',
  skillLabel: 'Exam coverage', domainLabel: 'exam domains', namedGuide: 'Microsoft Learn',
  guide, domains, missions, questions, questionBank,
  assessments: {
    diagnostic: { title: 'Quick diagnostic', counts: [3, 3, 3], minutes: null },
    exam: { title: 'Timed mock exam', counts: [8, 12, 10], minutes: 35 },
  },
};
export default course;
