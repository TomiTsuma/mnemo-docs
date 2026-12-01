import ParserPipelineDiagram from './ParserPipelineDiagram';
import DAGExecutionDiagram from './DAGExecutionDiagram';
import EntityTopologyDiagram from './EntityTopologyDiagram';
import MLLifecycleDiagram from './MLLifecycleDiagram';
import StatementCategoriesDiagram from './StatementCategoriesDiagram';
import {
  DataLayerDiagram,
  StorageUnitDiagram,
  NodesClusterDiagram,
  ReplicationDiagram,
  ShardingDiagram,
  ConnectorDiagram,
  PipelineDiagram,
  StreamDiagram,
  WorkflowDiagram,
  ETLWorkflowDiagram,
} from './EntityDiagrams';

export const sqlIllustrations = {
  parser: ParserPipelineDiagram,
  dag: DAGExecutionDiagram,
  entities: EntityTopologyDiagram,
  ml: MLLifecycleDiagram,
  statements: StatementCategoriesDiagram,
  'data-layer': DataLayerDiagram,
  'storage-unit': StorageUnitDiagram,
  'nodes-cluster': NodesClusterDiagram,
  replication: ReplicationDiagram,
  sharding: ShardingDiagram,
  connector: ConnectorDiagram,
  pipeline: PipelineDiagram,
  stream: StreamDiagram,
  workflow: WorkflowDiagram,
  'etl-workflow': ETLWorkflowDiagram,
};

export function getIllustration(key) {
  return sqlIllustrations[key] || null;
}
