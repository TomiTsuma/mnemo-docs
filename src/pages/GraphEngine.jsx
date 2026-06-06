import ModulePage from '../components/ModulePage';
import { graphMlBridge } from '../assets/blueprint-illustrations';

const sections = [
  {
    title: 'Graph Processing',
    items: [
      {
        icon: 'account_tree',
        title: 'Native Graph Storage',
        description: 'Optimized storage for vertices, edges, and properties.',
        span: true,
        content: (
          <div className="mt-4 space-y-4">
            <div className="p-4 bg-surface-container-low border border-outline-variant rounded">
              <span className="font-label-caps text-[10px] text-primary">EDGE TRAVERSAL</span>
              <p className="font-body-md text-on-surface-variant mt-2">O(1) edge lookup with adjacency list compression for sparse graphs</p>
            </div>
            <div className="p-4 bg-surface-container-low border border-outline-variant rounded">
              <span className="font-label-caps text-[10px] text-primary">PROPERTY INDEXING</span>
              <p className="font-body-md text-on-surface-variant mt-2">Automatic indexing on frequently queried vertex and edge properties</p>
            </div>
          </div>
        )
      },
      {
        icon: 'device_hub',
        title: 'Graph Algorithms',
        description: 'Built-in algorithms for common graph analytics tasks.',
        span: true,
        content: (
          <div className="grid grid-cols-2 gap-4 mt-4">
            <div>
              <span className="font-label-caps text-[10px] text-primary">PATH FINDING</span>
              <p className="font-body-md text-on-surface-variant mt-1">BFS, DFS, Dijkstra, A*</p>
            </div>
            <div>
              <span className="font-label-caps text-[10px] text-primary">CENTRALITY</span>
              <p className="font-body-md text-on-surface-variant mt-1">PageRank, Betweenness, Closeness</p>
            </div>
          </div>
        )
      }
    ]
  },
  {
    title: 'Graph Query Language',
    items: [
      {
        icon: 'code',
        title: 'GQL Support',
        description: 'Graph Query Language for pattern matching and traversal.',
        content: (
          <div className="mt-4 p-4 bg-surface-container-lowest border border-outline-variant font-code-block text-[12px] text-on-surface-variant">
            <span className="text-outline">-- Find friends of friends</span><br/>
            {'MATCH (a:Person)-[:FRIEND]->(b:Person)-[:FRIEND]->(c:Person)'}<br/>
            {'WHERE a.name = \'Alice\''}<br/>
            {'RETURN c.name'}
          </div>
        )
      },
      {
        icon: 'query_stats',
        title: 'Pattern Matching',
        description: 'Efficient pattern matching with variable-length paths.',
        span: true,
        content: (
          <ul className="mt-4 space-y-2 font-body-md text-on-surface-variant">
            <li className="flex items-start gap-2">
              <span className="material-symbols-outlined text-primary text-[18px]">arrow_right</span>
              <span>Variable-length path queries with depth limits</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="material-symbols-outlined text-primary text-[18px]">arrow_right</span>
              <span>Cypher-compatible syntax for easy migration</span>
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
        title: 'Traversal Performance',
        description: 'Optimized for multi-hop traversals at scale.',
        span: true,
        content: (
          <div className="flex gap-8 mt-6">
            <div className="flex flex-col">
              <span className="font-label-caps text-[10px] text-outline">HOPS/SECOND</span>
              <span className="font-code-block text-[14px] text-primary font-bold">10M+</span>
            </div>
            <div className="flex flex-col">
              <span className="font-label-caps text-[10px] text-outline">GRAPH SIZE</span>
              <span className="font-code-block text-[14px] text-primary font-bold">100B edges</span>
            </div>
          </div>
        )
      }
    ]
  }
];

export default function GraphEngine() {
  return (
    <ModulePage
      title="Graph Engine"
      description="Native graph processing engine for relationship-based intelligence, supporting efficient traversals, pattern matching, and graph algorithms at scale."
      heroImage={graphMlBridge}
      heroImageAlt="Graph engine bridged to ML feature store via feature sync pipeline"
      heroImageCaption="AXONOMETRIC BLUEPRINT · GRAPH ↔ ML BRIDGE"
      sections={sections}
    />
  );
}
