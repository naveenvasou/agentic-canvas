import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Outlet } from 'react-router-dom';
import Sidebar from './components/Sidebar/Sidebar';
import Dashboard from './pages/Dashboard';
import CanvasPage from './pages/CanvasPage';
import WorkspacePage from './pages/WorkspacePage';
import NotionEditor from './components/Editor/NotionEditor';

const Layout = () => {
  return (
    <div className="flex w-full h-screen bg-[#F3F4F6] overflow-hidden bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-indigo-100/50 via-purple-50/40 to-white">
      <Sidebar />
      <main className="flex-1 h-full overflow-y-auto relative">
        {/* Decorative background blobs */}
        <div className="fixed top-0 left-64 w-96 h-96 bg-purple-200/30 rounded-full blur-3xl -z-10" />
        <div className="fixed bottom-0 right-0 w-[500px] h-[500px] bg-indigo-200/30 rounded-full blur-3xl -z-10" />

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
          <Route path="canvas" element={<CanvasPage />} />
          <Route path="workspace/:workspaceId" element={<WorkspacePage />} />
          <Route path="doc/:id" element={<NotionEditor />} />
        </Route>
      </Routes>
    </Router>
  );
};

export default App;