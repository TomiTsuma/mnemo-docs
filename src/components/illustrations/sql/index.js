import ParserPipelineDiagram from './ParserPipelineDiagram';
import DAGExecutionDiagram from './DAGExecutionDiagram';
import EntityTopologyDiagram from './EntityTopologyDiagram';
import MLLifecycleDiagram from './MLLifecycleDiagram';
import StatementCategoriesDiagram from './StatementCategoriesDiagram';

export const sqlIllustrations = {
  parser: ParserPipelineDiagram,
  dag: DAGExecutionDiagram,
  entities: EntityTopologyDiagram,
  ml: MLLifecycleDiagram,
  statements: StatementCategoriesDiagram,
};

export function getIllustration(key) {
  return sqlIllustrations[key] || null;
}
