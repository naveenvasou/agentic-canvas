import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Outlet } from 'react-router-dom';
import Sidebar from './components/Sidebar/Sidebar';
import Dashboard from './pages/Dashboard';
import WorkspacePage from './pages/WorkspacePage';

const Layout = () => {
  return (
    <div className="flex w-full h-screen bg-[#F5F5F5] overflow-hidden">
      <Sidebar />
      <main className="flex-1 h-full overflow-y-auto relative">
        <Outlet />
      </main>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="workspace/:workspaceId" element={<WorkspacePage />} />
        </Route>
      </Routes>
    </Router>
  );
};

export default App;