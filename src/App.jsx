import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Landing from './pages/Landing';
import DocumentationHome from './pages/DocumentationHome';
import IngestionEngine from './pages/IngestionEngine';
import Implementation from './pages/Implementation';
import Architecture from './pages/Architecture';
import GettingStarted from './pages/GettingStarted';
import QueryEngine from './pages/QueryEngine';
import ObjectStorage from './pages/ObjectStorage';
import TableFormat from './pages/TableFormat';
import ColumnarStorage from './pages/ColumnarStorage';
import MetadataCatalog from './pages/MetadataCatalog';
import DistributedRuntime from './pages/DistributedRuntime';
import StreamingEngine from './pages/StreamingEngine';
import GraphEngine from './pages/GraphEngine';
import MLRuntime from './pages/MLRuntime';
import SemanticLayer from './pages/SemanticLayer';
import AIReasoning from './pages/AIReasoning';
import DecisionEngine from './pages/DecisionEngine';
import Security from './pages/Security';
import MultiTenant from './pages/MultiTenant';
import UnifiedExecution from './pages/UnifiedExecution';
import APIReference from './pages/APIReference';
import SQLDocPage from './pages/sql/SQLDocPage';


function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout><Landing /></Layout>} />
        <Route path="/docs" element={<Layout><DocumentationHome /></Layout>} />
        <Route path="/ingestion-engine" element={<Layout><IngestionEngine /></Layout>} />
        
        {/* Placeholder routes for other pages */}
        <Route path="/getting-started" element={<Layout><GettingStarted /></Layout>} />
        <Route path="/architecture" element={<Layout><Architecture /></Layout>} />
        <Route path="/object-storage" element={<Layout><ObjectStorage /></Layout>} />
        <Route path="/table-format" element={<Layout><TableFormat /></Layout>} />
        <Route path="/columnar-storage" element={<Layout><ColumnarStorage /></Layout>} />
        <Route path="/metadata-catalog" element={<Layout><MetadataCatalog /></Layout>} />
        <Route path="/query-engine" element={<Layout><QueryEngine /></Layout>} />
        <Route path="/distributed-runtime" element={<Layout><DistributedRuntime /></Layout>} />
        <Route path="/streaming-engine" element={<Layout><StreamingEngine /></Layout>} />
        <Route path="/graph-engine" element={<Layout><GraphEngine /></Layout>} />
        <Route path="/ml-runtime" element={<Layout><MLRuntime /></Layout>} />
        <Route path="/semantic-layer" element={<Layout><SemanticLayer /></Layout>} />
        <Route path="/ai-reasoning" element={<Layout><AIReasoning /></Layout>} />
        <Route path="/decision-engine" element={<Layout><DecisionEngine /></Layout>} />
        <Route path="/security" element={<Layout><Security /></Layout>} />
        <Route path="/multi-tenant" element={<Layout><MultiTenant /></Layout>} />
        <Route path="/unified-execution" element={<Layout><UnifiedExecution /></Layout>} />
        <Route path="/implementation" element={<Layout><Implementation /></Layout>} />
        <Route path="/api" element={<Layout><APIReference /></Layout>} />
        <Route path="/sql-reference" element={<Layout><SQLDocPage slug="overview" /></Layout>} />
        <Route path="/sql-reference/:section" element={<Layout><SQLDocPage /></Layout>} />
      </Routes>
    </Router>
  );
}

export default App
