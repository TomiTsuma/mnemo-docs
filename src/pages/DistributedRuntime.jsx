import ModulePage from '../components/ModulePage';
import { raftClusterTopology } from '../assets/blueprint-illustrations';

const sections = [
  {
    title: 'Cluster Architecture',
    items: [
      {
        icon: 'hub',
        title: 'Node Coordination',
        description: 'Distributed consensus protocol for cluster-wide consistency.',
        span: true,
        content: (
          <div className="mt-4 space-y-4">
            <div className="p-4 bg-surface-container-low border border-outline-variant rounded">
              <span className="font-label-caps text-[10px] text-primary">CONSENSUS PROTOCOL</span>
              <p className="font-body-md text-on-surface-variant mt-2">Raft-based consensus with leader election and log replication for fault tolerance</p>
            </div>
            <div className="p-4 bg-surface-container-low border border-outline-variant rounded">
              <span className="font-label-caps text-[10px] text-primary">FAULT TOLERANCE</span>
              <p className="font-body-md text-on-surface-variant mt-2">Automatic failover with N/2 - 1 node failures tolerated without data loss</p>
            </div>
          </div>
        )
      },
      {
        icon: 'public',
        title: 'Multi-Region Deployment',
        description: 'Deploy across geographic regions for low-latency global access.',
        span: true,
        content: (
          <div className="flex gap-8 mt-6">
            <div className="flex flex-col">
              <span className="font-label-caps text-[10px] text-outline">REPLICATION LAG</span>
              <span className="font-code-block text-[14px] text-primary font-bold">&lt; 100ms</span>
            </div>
            <div className="flex flex-col">
              <span className="font-label-caps text-[10px] text-outline">CROSS-REGION</span>
              <span className="font-code-block text-[14px] text-primary font-bold">Active-Active</span>
            </div>
          </div>
        )
      }
    ]
  },
  {
    title: 'Query Distribution',
    items: [
      {
        icon: 'share',
        title: 'Query Planning',
        description: 'Distributed query planner that optimizes for data locality.',
        content: (
          <div className="mt-4 p-4 bg-surface-container-lowest border border-outline-variant font-code-block text-[12px] text-on-surface-variant">
            <span className="text-outline">-- Distributed query execution</span><br/>
            {'SELECT region, COUNT(*) FROM users GROUP BY region'}
          </div>
        )
      },
      {
        icon: 'swap_horiz',
        title: 'Data Sharding',
        description: 'Automatic data distribution across cluster nodes.',
        span: true,
        content: (
          <ul className="mt-4 space-y-2 font-body-md text-on-surface-variant">
            <li className="flex items-start gap-2">
              <span className="material-symbols-outlined text-primary text-[18px]">arrow_right</span>
              <span>Hash-based sharding for even distribution</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="material-symbols-outlined text-primary text-[18px]">arrow_right</span>
              <span>Automatic rebalancing on node addition/removal</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="material-symbols-outlined text-primary text-[18px]">arrow_right</span>
              <span>Colocation optimization for join performance</span>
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
        title: 'Scalability',
        description: 'Linear scalability with automatic horizontal scaling.',
        span: true,
        content: (
          <div className="flex gap-8 mt-6">
            <div className="flex flex-col">
              <span className="font-label-caps text-[10px] text-outline">MAX NODES</span>
              <span className="font-code-block text-[14px] text-primary font-bold">10,000+</span>
            </div>
            <div className="flex flex-col">
              <span className="font-label-caps text-[10px] text-outline">DATA SCALE</span>
              <span className="font-code-block text-[14px] text-primary font-bold">Petabytes</span>
            </div>
          </div>
        )
      }
    ]
  }
];

export default function DistributedRuntime() {
  return (
    <ModulePage
      title="Distributed Execution Runtime"
      description="Cluster coordination layer that manages node communication, data distribution, and fault tolerance for scalable, reliable query execution across distributed environments."
      heroImage={raftClusterTopology}
      heroImageAlt="Three-node Raft consensus cluster with leader election and replication"
      heroImageCaption="AXONOMETRIC BLUEPRINT · RAFT CLUSTER TOPOLOGY"
      sections={sections}
    />
  );
}
