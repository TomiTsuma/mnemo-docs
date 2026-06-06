import ModulePage from '../components/ModulePage';
import { columnarStorageStack } from '../assets/blueprint-illustrations';

const sections = [
  {
    title: 'Columnar Architecture',
    items: [
      {
        icon: 'view_column',
        title: 'Column-Oriented Storage',
        description: 'Data stored by column instead of row for analytical query efficiency.',
        span: true,
        content: (
          <div className="mt-4 space-y-4">
            <div className="p-4 bg-surface-container-low border border-outline-variant rounded">
              <span className="font-label-caps text-[10px] text-primary">I/O EFFICIENCY</span>
              <p className="font-body-md text-on-surface-variant mt-2">Read only the columns needed for a query, reducing I/O by 10-100x compared to row-oriented storage</p>
            </div>
            <div className="p-4 bg-surface-container-low border border-outline-variant rounded">
              <span className="font-label-caps text-[10px] text-primary">COMPRESSION</span>
              <p className="font-body-md text-on-surface-variant mt-2">Column-level compression achieves 5-20x better ratios due to data homogeneity within columns</p>
            </div>
          </div>
        )
      },
      {
        icon: 'memory',
        title: 'Vectorized Processing',
        description: 'Process data in batches using SIMD instructions for maximum throughput.',
        span: true,
        content: (
          <div className="flex gap-8 mt-6">
            <div className="flex flex-col">
              <span className="font-label-caps text-[10px] text-outline">BATCH SIZE</span>
              <span className="font-code-block text-[14px] text-primary font-bold">1024 rows</span>
            </div>
            <div className="flex flex-col">
              <span className="font-label-caps text-[10px] text-outline">SIMD WIDTH</span>
              <span className="font-code-block text-[14px] text-primary font-bold">512-bit AVX</span>
            </div>
            <div className="flex flex-col">
              <span className="font-label-caps text-[10px] text-outline">THROUGHPUT</span>
              <span className="font-code-block text-[14px] text-primary font-bold">2B rows/sec</span>
            </div>
          </div>
        )
      }
    ]
  },
  {
    title: 'Optimization Techniques',
    items: [
      {
        icon: 'filter_alt',
        title: 'Column Pruning',
        description: 'Automatically skip reading columns not referenced in the query.',
        content: (
          <div className="mt-4 p-4 bg-surface-container-lowest border border-outline-variant font-code-block text-[12px] text-on-surface-variant">
            <span className="text-outline">-- Only reads 'name' and 'age' columns</span><br/>
            {'SELECT name, age FROM users WHERE age > 25'}
          </div>
        )
      },
      {
        icon: 'push_pin',
        title: 'Predicate Pushdown',
        description: 'Apply filters at the storage layer to minimize data transfer.',
        content: (
          <div className="mt-4 p-4 bg-surface-container-lowest border border-outline-variant font-code-block text-[12px] text-on-surface-variant">
            <span className="text-outline">-- Filter applied during scan</span><br/>
            {'SELECT * FROM sales WHERE date >= \'2024-01-01\''}
          </div>
        )
      },
      {
        icon: 'schedule',
        title: 'Late Materialization',
        description: 'Reconstruct rows only after all filtering and aggregation is complete.',
        span: true,
        content: (
          <div className="mt-4 p-4 bg-surface-container-low border border-outline-variant rounded">
            <span className="font-label-caps text-[10px] text-primary">BENEFIT</span>
            <p className="font-body-md text-on-surface-variant mt-2">Reduces memory bandwidth by operating on compressed column data until final result construction</p>
          </div>
        )
      }
    ]
  },
  {
    title: 'Encoding Schemes',
    items: [
      {
        icon: 'code',
        title: 'Adaptive Encoding',
        description: 'Automatically selects optimal encoding based on data characteristics.',
        span: true,
        content: (
          <div className="grid grid-cols-3 gap-4 mt-4">
            <div className="p-4 bg-surface-container border border-outline-variant rounded text-center">
              <span className="font-label-caps text-[10px] text-primary">DICTIONARY</span>
              <p className="font-body-md text-[12px] text-on-surface-variant mt-2">Low cardinality</p>
            </div>
            <div className="p-4 bg-surface-container border border-outline-variant rounded text-center">
              <span className="font-label-caps text-[10px] text-primary">DELTA</span>
              <p className="font-body-md text-[12px] text-on-surface-variant mt-2">Sequential data</p>
            </div>
            <div className="p-4 bg-surface-container border border-outline-variant rounded text-center">
              <span className="font-label-caps text-[10px] text-primary">RLE</span>
              <p className="font-body-md text-[12px] text-on-surface-variant mt-2">Repeated values</p>
            </div>
          </div>
        )
      }
    ]
  }
];

export default function ColumnarStorage() {
  return (
    <ModulePage
      title="Columnar Storage Engine"
      description="High-performance column-oriented storage that maximizes analytical query throughput through vectorized processing, adaptive compression, and intelligent I/O optimization."
      heroImage={columnarStorageStack}
      heroImageAlt="Layered columnar storage stack from column chunks through table segments"
      heroImageCaption="AXONOMETRIC BLUEPRINT · COLUMNAR STORAGE TIERS"
      sections={sections}
    />
  );
}
