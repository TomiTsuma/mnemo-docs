import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Landing from './pages/Landing';
import DocPage from './docs/DocPage';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout><Landing /></Layout>} />
        <Route path="/docs" element={<Layout><DocPage /></Layout>} />
        <Route path="/docs/*" element={<Layout><DocPage /></Layout>} />
        <Route path="*" element={<Layout><DocPage /></Layout>} />
      </Routes>
    </Router>
  );
}

export default App
