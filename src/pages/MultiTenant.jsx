import ModulePage from '../components/ModulePage';

const sections = [
  {
    title: 'Multi-Tenancy Architecture',
    items: [
      {
        icon: 'apartment',
        title: 'Organization Isolation',
        description: 'Complete logical and physical isolation between tenants.',
        span: true,
        content: (
          <div className="mt-4 space-y-4">
            <div className="p-4 bg-surface-container-low border border-outline-variant rounded">
              <span className="font-label-caps text-[10px] text-primary">LOGICAL ISOLATION</span>
              <p className="font-body-md text-on-surface-variant mt-2">Separate namespaces, schemas, and access controls per organization</p>
            </div>
            <div className="p-4 bg-surface-container-low border border-outline-variant rounded">
              <span className="font-label-caps text-[10px] text-primary">PHYSICAL ISOLATION</span>
              <p className="font-body-md text-on-surface-variant mt-2">Optional dedicated compute and storage for sensitive workloads</p>
            </div>
          </div>
        )
      },
      {
        icon: 'account_tree',
        title: 'Resource Quotas',
        description: 'Fine-grained resource allocation and limiting per tenant.',
        span: true,
        content: (
          <div className="flex gap-8 mt-6">
            <div className="flex flex-col">
              <span className="font-label-caps text-[10px] text-outline">COMPUTE QUOTAS</span>
              <span className="font-code-block text-[14px] text-primary font-bold">CPU/Memory</span>
            </div>
            <div className="flex flex-col">
              <span className="font-label-caps text-[10px] text-outline">STORAGE QUOTAS</span>
              <span className="font-code-block text-[14px] text-primary font-bold">Per-tenant limits</span>
            </div>
          </div>
        )
      }
    ]
  },
  {
    title: 'Tenant Features',
    items: [
      {
        icon: 'settings',
        title: 'Tenant Configuration',
        description: 'Per-tenant configuration for custom behavior.',
        content: (
          <div className="mt-4 p-4 bg-surface-container-lowest border border-outline-variant font-code-block text-[12px] text-on-surface-variant">
            <span className="text-outline">-- Configure tenant</span><br/>
            {'CREATE TENANT acme_corp'}<br/>
            {'SET compute_quota = 50'}<br/>
            {'SET storage_quota = \'10TB\''}
          </div>
        )
      },
      {
        icon: 'monitoring',
        title: 'Tenant Monitoring',
        description: 'Independent monitoring and alerting per organization.',
        span: true,
        content: (
          <ul className="mt-4 space-y-2 font-body-md text-on-surface-variant">
            <li className="flex items-start gap-2">
              <span className="material-symbols-outlined text-primary text-[18px]">arrow_right</span>
              <span>Per-tenant performance metrics and dashboards</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="material-symbols-outlined text-primary text-[18px]">arrow_right</span>
              <span>Tenant-specific cost allocation and billing</span>
            </li>
          </ul>
        )
      }
    ]
  },
  {
    title: 'Performance',
    items: [
      {
        icon: 'speed',
        title: 'Isolation Performance',
        description: 'Zero performance impact between tenants.',
        span: true,
        content: (
          <div className="flex gap-8 mt-6">
            <div className="flex flex-col">
              <span className="font-label-caps text-[10px] text-outline">NOISE NEIGHBOR</span>
              <span className="font-code-block text-[14px] text-primary font-bold">Eliminated</span>
            </div>
            <div className="flex flex-col">
              <span className="font-label-caps text-[10px] text-outline">MAX TENANTS</span>
              <span className="font-code-block text-[14px] text-primary font-bold">10,000+</span>
            </div>
          </div>
        )
      }
    ]
  }
];

export default function MultiTenant() {
  return (
    <ModulePage
      title="Multi-Tenant Architecture"
      description="Organization isolation framework that provides complete logical and physical separation between tenants with resource quotas, independent monitoring, and zero noise neighbor impact."
      sections={sections}
    />
  );
}
