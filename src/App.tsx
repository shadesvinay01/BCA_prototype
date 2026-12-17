import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { AppShell } from './components/layout/AppShell';
import { DemoWelcomeScreen } from './components/layout/DemoWelcomeScreen';
import { ToastContainer } from './components/ui/ToastContainer';
import { OverviewPage } from './pages/OverviewPage';
import { AdmissionsPage } from './pages/AdmissionsPage';
import { FamiliesPage } from './pages/FamiliesPage';
import { CommunicationsPage } from './pages/CommunicationsPage';
import { StaffPage } from './pages/StaffPage';
import { ReportsPage } from './pages/ReportsPage';
import { SettingsPage } from './pages/SettingsPage';

const AppRoutes: React.FC = () => {
  const { hasEnteredDemo } = useApp();

  if (!hasEnteredDemo) {
    return <DemoWelcomeScreen />;
  }

  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<OverviewPage />} />
        <Route path="/admissions" element={<AdmissionsPage />} />
        <Route path="/families" element={<FamiliesPage />} />
        <Route path="/communications" element={<CommunicationsPage />} />
        <Route path="/staff" element={<StaffPage />} />
        <Route path="/reports" element={<ReportsPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppShell>
  );
};

export function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <AppRoutes />
        <ToastContainer />
      </AppProvider>
    </BrowserRouter>
  );
}

export default App;
