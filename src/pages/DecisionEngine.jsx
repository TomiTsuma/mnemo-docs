import ModulePage from '../components/ModulePage';

const sections = [
  {
    title: 'Decision Optimization',
    items: [
      {
        icon: 'precision_manufacturing',
        title: 'Optimization Engine',
        description: 'Mathematical optimization for complex decision problems.',
        span: true,
        content: (
          <div className="mt-4 space-y-4">
            <div className="p-4 bg-surface-container-low border border-outline-variant rounded">
              <span className="font-label-caps text-[10px] text-primary">LINEAR PROGRAMMING</span>
              <p className="font-body-md text-on-surface-variant mt-2">Solve linear optimization problems with millions of variables and constraints</p>
            </div>
            <div className="p-4 bg-surface-container-low border border-outline-variant rounded">
              <span className="font-label-caps text-[10px] text-primary">MIXED INTEGER</span>
              <p className="font-body-md text-on-surface-variant mt-2">Handle discrete decision variables with branch-and-bound algorithms</p>
            </div>
          </div>
        )
      },
      {
        icon: 'simulation',
        title: 'Simulation Engine',
        description: 'Monte Carlo simulation for scenario analysis and risk assessment.',
        span: true,
        content: (
          <div className="flex gap-8 mt-6">
            <div className="flex flex-col">
              <span className="font-label-caps text-[10px] text-outline">SIMULATIONS/SEC</span>
              <span className="font-code-block text-[14px] text-primary font-bold">100K+</span>
            </div>
            <div className="flex flex-col">
              <span className="font-label-caps text-[10px] text-outline">SCENARIOS</span>
              <span className="font-code-block text-[14px] text-primary font-bold">Unlimited</span>
            </div>
          </div>
        )
      }
    ]
  },
  {
    title: 'Decision Features',
    items: [
      {
        icon: 'rule',
        title: 'Decision Rules',
        description: 'Define and execute business rules with automated enforcement.',
        content: (
          <div className="mt-4 p-4 bg-surface-container-lowest border border-outline-variant font-code-block text-[12px] text-on-surface-variant">
            <span className="text-outline">-- Define decision rule</span><br/>
            {'CREATE RULE inventory_reorder'}<br/>
            {'WHEN stock_level &lt; threshold'}<br/>
            {'THEN trigger_purchase_order(quantity * 1.5)'}
          </div>
        )
      },
      {
        icon: 'autorenew',
        title: 'Automation',
        description: 'Automate repetitive decisions with confidence scoring.',
        span: true,
        content: (
          <ul className="mt-4 space-y-2 font-body-md text-on-surface-variant">
            <li className="flex items-start gap-2">
              <span className="material-symbols-outlined text-primary text-[18px]">arrow_right</span>
              <span>Human-in-the-loop for low-confidence decisions</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="material-symbols-outlined text-primary text-[18px]">arrow_right</span>
              <span>Audit trail for all automated decisions</span>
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
        title: 'Optimization Speed',
        description: 'Fast convergence for large-scale optimization problems.',
        span: true,
        content: (
          <div className="flex gap-8 mt-6">
            <div className="flex flex-col">
              <span className="font-label-caps text-[10px] text-outline">SOLVE TIME</span>
              <span className="font-code-block text-[14px] text-primary font-bold">&lt; 10s</span>
            </div>
            <div className="flex flex-col">
              <span className="font-label-caps text-[10px] text-outline">VARIABLES</span>
              <span className="font-code-block text-[14px] text-primary font-bold">10M+</span>
            </div>
          </div>
        )
      }
    ]
  }
];

export default function DecisionEngine() {
  return (
    <ModulePage
      title="Decision Engine"
      description="Optimization and automation engine that uses mathematical programming and simulation to solve complex decision problems with automated rule enforcement."
      sections={sections}
    />
  );
}
