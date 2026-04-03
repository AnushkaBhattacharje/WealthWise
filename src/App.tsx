import React, { useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import Onboarding from './components/Onboarding';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import GoalsPlanner from './components/GoalsPlanner';
import InvestmentAdvisor from './components/InvestmentAdvisor';
import TaxOptimizer from './components/TaxOptimizer';
import Calculators from './components/Calculators';
import BudgetAnalyzer from './components/BudgetAnalyzer';
import { Toaster } from 'react-hot-toast';
import type { UserProfile } from './types';

// Inner component — has access to both AppContext and AuthContext
const AppContent: React.FC = () => {
  const { hasCompletedOnboarding, activeTab, setProfile, setOnProfileSave } = useApp();
  const { user, saveProfileToCloud, isSupabaseEnabled } = useAuth();

  // Wire: whenever profile changes and user is signed in → save to cloud
  useEffect(() => {
    if (user && isSupabaseEnabled) {
      // Debounce — save 2 seconds after last change to avoid hammering the DB
      let timer: ReturnType<typeof setTimeout>;
      setOnProfileSave((profile: UserProfile) => {
        clearTimeout(timer);
        timer = setTimeout(() => saveProfileToCloud(profile), 2000);
      });
    }
  }, [user, isSupabaseEnabled]);

  if (!hasCompletedOnboarding) return <Onboarding />;

  const renderTab = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard />;
      case 'budget': return <BudgetAnalyzer />;
      case 'goals': return <GoalsPlanner />;
      case 'investments': return <InvestmentAdvisor />;
      case 'tax': return <TaxOptimizer />;
      case 'calculators': return <Calculators />;
      default: return <Dashboard />;
    }
  };

  return <Layout>{renderTab()}</Layout>;
};

// Bridge: lets AuthProvider call setProfile from AppContext
const AppBridge: React.FC = () => {
  const { setProfile } = useApp();

  return (
    <AuthProvider onRestoreProfile={(p: UserProfile) => setProfile(p)}>
      <AppContent />
    </AuthProvider>
  );
};

const App: React.FC = () => {
  return (
    <AppProvider>
      <Toaster position="top-right" toastOptions={{
        style: { borderRadius: '12px', fontFamily: 'Inter, sans-serif' }
      }} />
      <AppBridge />
    </AppProvider>
  );
};

export default App;
