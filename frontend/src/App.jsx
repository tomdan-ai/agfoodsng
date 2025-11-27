import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import FarmerDashboard from './pages/FarmerDashboard';
import ProcessorDashboard from './pages/ProcessorDashboard';
import DistributorDashboard from './pages/DistributorDashboard';
import ConsumerView from './pages/ConsumerView';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/farmer" element={<FarmerDashboard />} />
          <Route path="/processor" element={<ProcessorDashboard />} />
          <Route path="/distributor" element={<DistributorDashboard />} />
          <Route path="/consumer" element={<ConsumerView />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
