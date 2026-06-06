import ModulePage from '../components/ModulePage';

const sections = [
  {
    title: 'Security Architecture',
    items: [
      {
        icon: 'security',
        title: 'Role-Based Access Control',
        description: 'Granular permissions management with hierarchical roles.',
        span: true,
        content: (
          <div className="mt-4 space-y-4">
            <div className="p-4 bg-surface-container-low border border-outline-variant rounded">
              <span className="font-label-caps text-[10px] text-primary">RBAC MODEL</span>
              <p className="font-body-md text-on-surface-variant mt-2">Define roles with fine-grained permissions on databases, tables, columns, and rows</p>
            </div>
            <div className="p-4 bg-surface-container-low border border-outline-variant rounded">
              <span className="font-label-caps text-[10px] text-primary">ATTRIBUTE-BASED</span>
              <p className="font-body-md text-on-surface-variant mt-2">Dynamic access control based on user attributes, time, location, and data sensitivity</p>
            </div>
          </div>
        )
      },
      {
        icon: 'lock',
        title: 'Encryption',
        description: 'Comprehensive encryption for data at rest and in transit.',
        span: true,
        content: (
          <div className="grid grid-cols-2 gap-4 mt-4">
            <div>
              <span className="font-label-caps text-[10px] text-primary">AT REST</span>
              <p className="font-body-md text-on-surface-variant mt-1">AES-256 with per-file keys</p>
            </div>
            <div>
              <span className="font-label-caps text-[10px] text-primary">IN TRANSIT</span>
              <p className="font-body-md text-on-surface-variant mt-1">TLS 1.3 with mTLS support</p>
            </div>
          </div>
        )
      }
    ]
  },
  {
    title: 'Security Features',
    items: [
      {
        icon: 'visibility',
        title: 'Data Masking',
        description: 'Dynamic data masking for sensitive information protection.',
        content: (
          <div className="mt-4 p-4 bg-surface-container-lowest border border-outline-variant font-code-block text-[12px] text-on-surface-variant">
            <span className="text-outline">-- Define masking policy</span><br/>
            {'CREATE MASKING POLICY pii_mask'}<br/>
            {'AS SUBSTRING(email, 1, 3) || \'***@***.com\''}
          </div>
        )
      },
      {
        icon: 'admin_panel_settings',
        title: 'Audit Logging',
        description: 'Comprehensive audit trail for all data access and modifications.',
        span: true,
        content: (
          <ul className="mt-4 space-y-2 font-body-md text-on-surface-variant">
            <li className="flex items-start gap-2">
              <span className="material-symbols-outlined text-primary text-[18px]">arrow_right</span>
              <span>Immutable audit logs with tamper-evident storage</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="material-symbols-outlined text-primary text-[18px]">arrow_right</span>
              <span>Real-time alerting on suspicious activities</span>
            </li>
          </ul>
        )
      }
    ]
  },
  {
    title: 'Compliance',
    items: [
      {
        icon: 'verified_user',
        title: 'Compliance Standards',
        description: 'Built-in compliance with major security standards.',
        span: true,
        content: (
          <div className="grid grid-cols-3 gap-4 mt-4">
            <div className="p-4 bg-surface-container border border-outline-variant rounded text-center">
              <span className="font-label-caps text-[10px] text-primary">SOC 2</span>
            </div>
            <div className="p-4 bg-surface-container border border-outline-variant rounded text-center">
              <span className="font-label-caps text-[10px] text-primary">GDPR</span>
            </div>
            <div className="p-4 bg-surface-container border border-outline-variant rounded text-center">
              <span className="font-label-caps text-[10px] text-primary">HIPAA</span>
            </div>
          </div>
        )
      }
    ]
  }
];

export default function Security() {
  return (
    <ModulePage
      title="Security & Governance"
      description="Comprehensive security framework with role-based access control, encryption, data masking, and audit logging to ensure data protection and regulatory compliance."
      sections={sections}
    />
  );
}
