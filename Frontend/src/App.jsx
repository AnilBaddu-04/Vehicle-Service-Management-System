import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import Vehicles from './components/Vehicles';
import Components from './components/Components';
import Issues from './components/Issues';

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/vehicles" element={<Vehicles />} />
          <Route path="/components" element={<Components />} />
          <Route path="/issues" element={<Issues />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
