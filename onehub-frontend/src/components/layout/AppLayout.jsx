import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import CreateActivityModal from '../activity/CreateActivityModal';

export const AppLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);

  return (
    <div className="app-layout">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      
      <div className="main-content-wrapper">
        <Navbar
          onOpenSidebar={() => setSidebarOpen(true)}
          onOpenCreateModal={() => setCreateModalOpen(true)}
        />
        <main className="page-container">
          <Outlet />
        </main>
      </div>

      <CreateActivityModal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onCreated={() => {
          // Trigger custom event so page components can refetch
          window.dispatchEvent(new CustomEvent('activity-updated'));
        }}
      />
    </div>
  );
};

export default AppLayout;
