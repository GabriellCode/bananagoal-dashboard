import { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AuthScreen } from './components/AuthScreen';
import { DashboardApp } from './components/DashboardApp';
import { LandingPage } from './components/LandingPage';

type Screen = 'landing' | 'auth' | 'dashboard';

function AppShell() {
  const { user, loading } = useAuth();
  const [screen, setScreen] = useState<Screen>('landing');

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FCE24C] flex items-center justify-center">
        <div className="bg-white border-2 border-[#141414] rounded-full px-6 py-3 font-extrabold text-sm shadow-md">
          🍌 Carregando BananaGoal...
        </div>
      </div>
    );
  }

  if (screen === 'dashboard') {
    if (!user) {
      return (
        <AuthScreen
          onBackHome={() => setScreen('landing')}
          onSuccess={() => setScreen('dashboard')}
        />
      );
    }
    return <DashboardApp onGoLanding={() => setScreen('landing')} />;
  }

  if (screen === 'auth') {
    if (user) {
      return <DashboardApp onGoLanding={() => setScreen('landing')} />;
    }
    return (
      <AuthScreen
        onBackHome={() => setScreen('landing')}
        onSuccess={() => setScreen('dashboard')}
      />
    );
  }

  return (
    <LandingPage
      isAuthenticated={Boolean(user)}
      onOpenDashboard={() => setScreen(user ? 'dashboard' : 'auth')}
    />
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}
