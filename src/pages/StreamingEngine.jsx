import ModulePage from '../components/ModulePage';
import { streamingEnginePipeline } from '../assets/blueprint-illustrations';

const sections = [
  {
    title: 'Stream Processing',
    items: [
      {
        icon: 'stream',
        title: 'Real-Time Event Processing',
        description: 'Process streaming data with sub-millisecond latency.',
        span: true,
        content: (
          <div className="mt-4 space-y-4">
            <div className="p-4 bg-surface-container-low border border-outline-variant rounded">
              <span className="font-label-caps text-[10px] text-primary">EVENT LATENCY</span>
              <p className="font-body-md text-on-surface-variant mt-2">End-to-end processing latency of &lt; 5ms for complex event pipelines</p>
            </div>
            <div className="p-4 bg-surface-container-low border border-outline-variant rounded">
              <span className="font-label-caps text-[10px] text-primary">THROUGHPUT</span>
              <p className="font-body-md text-on-surface-variant mt-2">Process millions of events per second with automatic backpressure handling</p>
            </div>
          </div>
        )
      },
      {
        icon: 'timeline',
        title: 'Window Functions',
        description: 'Time-based and count-based windowing for stream analytics.',
        span: true,
        content: (
          <div className="grid grid-cols-2 gap-4 mt-4">
            <div>
              <span className="font-label-caps text-[10px] text-primary">TIME WINDOWS</span>
              <p className="font-body-md text-on-surface-variant mt-1">Tumbling, sliding, and session windows</p>
            </div>
            <div>
              <span className="font-label-caps text-[10px] text-primary">COUNT WINDOWS</span>
              <p className="font-body-md text-on-surface-variant mt-1">Fixed-size and dynamic count windows</p>
            </div>
          </div>
        )
      }
    ]
  },
  {
    title: 'Stream Features',
    items: [
      {
        icon: 'join_inner',
        title: 'Stream-Stream Joins',
        description: 'Join multiple streams in real-time with temporal correlation.',
        content: (
          <div className="mt-4 p-4 bg-surface-container-lowest border border-outline-variant font-code-block text-[12px] text-on-surface-variant">
            <span className="text-outline">-- Join two streams</span><br/>
            {'SELECT * FROM stream1 s1'}<br/>
            {'INNER JOIN stream2 s2'}<br/>
            {'ON s1.id = s2.id'}<br/>
            {'WITHIN 5 MINUTES'}
          </div>
        )
      },
      {
        icon: 'table_chart',
        title: 'Stream-Table Joins',
        description: 'Enrich streaming data with static reference data.',
        span: true,
        content: (
          <ul className="mt-4 space-y-2 font-body-md text-on-surface-variant">
            <li className="flex items-start gap-2">
              <span className="material-symbols-outlined text-primary text-[18px]">arrow_right</span>
              <span>Low-latency lookup joins with cached reference data</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="material-symbols-outlined text-primary text-[18px]">arrow_right</span>
              <span>Automatic cache invalidation on table updates</span>
            </li>
          </ul>
        )
      }
    ]
  },
  {
    title: 'State Management',
    items: [
      {
        icon: 'save',
        title: 'Exactly-Once Semantics',
        description: 'Guaranteed exactly-once processing with checkpoint-based recovery.',
        span: true,
        content: (
          <div className="flex gap-8 mt-6">
            <div className="flex flex-col">
              <span className="font-label-caps text-[10px] text-outline">CHECKPOINT INTERVAL</span>
              <span className="font-code-block text-[14px] text-primary font-bold">1 second</span>
            </div>
            <div className="flex flex-col">
              <span className="font-label-caps text-[10px] text-outline">RECOVERY TIME</span>
              <span className="font-code-block text-[14px] text-primary font-bold">&lt; 10s</span>
            </div>
          </div>
        )
      }
    ]
  }
];

export default function StreamingEngine() {
  return (
    <ModulePage
      title="Streaming Engine"
      description="Real-time event processing engine that enables continuous queries, windowed analytics, and stream-table joins with exactly-once processing guarantees."
      heroImage={streamingEnginePipeline}
      heroImageAlt="Streaming pipeline from publish through stream engine to subscribe consumers"
      heroImageCaption="AXONOMETRIC BLUEPRINT · STREAMING PIPELINE"
      sections={sections}
    />
  );
}
