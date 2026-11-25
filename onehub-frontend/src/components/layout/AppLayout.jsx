import React, { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import CreateActivityModal from '../activity/CreateActivityModal';

export const AppLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(true);
  const [createModalOpen, setCreateModalOpen] = useState(false);

  useEffect(() => {
    const openCreateModal = () => setCreateModalOpen(true);
    window.addEventListener('onehub:create-activity', openCreateModal);
    return () => window.removeEventListener('onehub:create-activity', openCreateModal);
  }, []);

  useEffect(() => {
    document.body.classList.toggle('drawer-open', sidebarOpen);
    return () => document.body.classList.remove('drawer-open');
  }, [sidebarOpen]);

  const handleSidebarToggle = () => {
    if (window.matchMedia('(max-width: 1024px)').matches) setSidebarOpen((open) => !open);
    else setSidebarCollapsed((collapsed) => !collapsed);
  };

  return (
    <div className="app-layout">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        isCollapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
      />

      <div className={`main-content-wrapper ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
        <Navbar
          onOpenSidebar={() => setSidebarOpen(true)}
          onToggleSidebar={handleSidebarToggle}
          isSidebarCollapsed={sidebarCollapsed}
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
          window.dispatchEvent(new CustomEvent('activity-updated'));
        }}
      />
    </div>
  );
};

export default AppLayout;
