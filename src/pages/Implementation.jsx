import ModulePage from '../components/ModulePage';

const sections = [
  {
    title: 'Current Setup Status',
    items: [
      {
        icon: 'check_circle',
        title: 'Repository Configuration',
        description: 'Repository configured successfully with CMake 4.3.3.',
        content: (
          <div className="mt-4 space-y-2">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-[20px]">check</span>
              <span className="font-body-md text-on-surface-variant">Build files generated into build/ with -DENABLE_TESTS=ON</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-[20px]">check</span>
              <span className="font-body-md text-on-surface-variant">Test target mnemosyne_tests configured</span>
            </div>
          </div>
        )
      },
      {
        icon: 'description',
        title: 'Test Queries',
        description: 'TEST_QUERIES.md defines 13 levels of SQL and OLAP functionality.',
        content: (
          <div className="mt-4 p-4 bg-surface-container-low border border-outline-variant rounded">
            <span className="font-label-caps text-[10px] text-primary">COVERAGE</span>
            <p className="font-body-md text-on-surface-variant mt-2">From basic SELECT to advanced window functions and analytics</p>
          </div>
        )
      }
    ]
  },
  {
    title: 'Key Objectives',
    items: [
      {
        icon: 'foundation',
        title: 'Foundation',
        description: 'Complete SQL parser, semantic analyzer, and query tree builder.',
        span: true,
        content: (
          <ul className="mt-4 space-y-2 font-body-md text-on-surface-variant">
            <li className="flex items-start gap-2">
              <span className="material-symbols-outlined text-primary text-[18px]">arrow_right</span>
              <span>SQL parser for DDL/DML/SELECT and expression grammar</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="material-symbols-outlined text-primary text-[18px]">arrow_right</span>
              <span>Semantic analyzer and query tree builder</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="material-symbols-outlined text-primary text-[18px]">arrow_right</span>
              <span>Planner to emit execution plan DAG</span>
            </li>
          </ul>
        )
      },
      {
        icon: 'settings',
        title: 'Execution Engine',
        description: 'Implement processor pipeline stages and BlockInterpreter execution.',
        span: true,
        content: (
          <ul className="mt-4 space-y-2 font-body-md text-on-surface-variant">
            <li className="flex items-start gap-2">
              <span className="material-symbols-outlined text-primary text-[18px]">arrow_right</span>
              <span>Scan, Filter, Project, GroupBy, Sort, Limit stages</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="material-symbols-outlined text-primary text-[18px]">arrow_right</span>
              <span>Joins and basic aggregation functions</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="material-symbols-outlined text-primary text-[18px]">arrow_right</span>
              <span>BlockInterpreter execution</span>
            </li>
          </ul>
        )
      },
      {
        icon: 'code',
        title: 'SQL Feature Support',
        description: 'DDL, DML, queries, joins, subqueries, and window functions.',
        span: true,
        content: (
          <div className="grid grid-cols-2 gap-4 mt-4">
            <div>
              <span className="font-label-caps text-[10px] text-primary">DDL</span>
              <p className="font-body-md text-on-surface-variant mt-1">CREATE DATABASE, USE, SHOW, CREATE TABLE, DESCRIBE, DROP TABLE</p>
            </div>
            <div>
              <span className="font-label-caps text-[10px] text-primary">DML</span>
              <p className="font-body-md text-on-surface-variant mt-1">INSERT INTO ... VALUES</p>
            </div>
            <div>
              <span className="font-label-caps text-[10px] text-primary">QUERIES</span>
              <p className="font-body-md text-on-surface-variant mt-1">SELECT, WHERE, ORDER BY, GROUP BY, HAVING, LIMIT</p>
            </div>
            <div>
              <span className="font-label-caps text-[10px] text-primary">ADVANCED</span>
              <p className="font-body-md text-on-surface-variant mt-1">Joins, Subqueries, Window functions</p>
            </div>
          </div>
        )
      }
    ]
  },
  {
    title: 'Columnar Database Features',
    items: [
      {
        icon: 'speed',
        title: 'Performance Optimizations',
        description: 'Column pruning, predicate pushdown, late materialization.',
        span: true,
        content: (
          <div className="grid grid-cols-3 gap-4 mt-4">
            <div className="p-4 bg-surface-container border border-outline-variant rounded text-center">
              <span className="material-symbols-outlined text-primary text-[32px]">filter_alt</span>
              <p className="font-label-caps text-[10px] text-primary mt-2">COLUMN PRUNING</p>
            </div>
            <div className="p-4 bg-surface-container border border-outline-variant rounded text-center">
              <span className="material-symbols-outlined text-primary text-[32px]">push_pin</span>
              <p className="font-label-caps text-[10px] text-primary mt-2">PREDICATE PUSHDOWN</p>
            </div>
            <div className="p-4 bg-surface-container border border-outline-variant rounded text-center">
              <span className="material-symbols-outlined text-primary text-[32px]">schedule</span>
              <p className="font-label-caps text-[10px] text-primary mt-2">LATE MATERIALIZATION</p>
            </div>
          </div>
        )
      }
    ]
  },
  {
    title: 'Testing Strategy',
    items: [
      {
        icon: 'science',
        title: 'Comprehensive Testing',
        description: 'Unit tests, integration tests, and end-to-end validation.',
        span: true,
        content: (
          <ul className="mt-4 space-y-2 font-body-md text-on-surface-variant">
            <li className="flex items-start gap-2">
              <span className="material-symbols-outlined text-primary text-[18px]">arrow_right</span>
              <span>Unit tests for parser, analyzer, planner, processors</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="material-symbols-outlined text-primary text-[18px]">arrow_right</span>
              <span>Integration tests covering each TEST_QUERIES.md level</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="material-symbols-outlined text-primary text-[18px]">arrow_right</span>
              <span>HTTP /query endpoint end-to-end validation</span>
            </li>
          </ul>
        )
      }
    ]
  }
];

export default function Implementation() {
  return (
    <ModulePage
      title="Implementation Plan"
      description="A comprehensive roadmap for building the Mnemosyne analytical database from scratch, covering parser development, execution engine implementation, and comprehensive testing."
      sections={sections}
    />
  );
}
