import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { MobileBottomNav } from './components/MobileBottomNav';
import { NamePromptModal } from './components/NamePromptModal';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { TeacherDashboard } from './pages/teacher/TeacherDashboard';
import { StudentDashboard } from './pages/student/StudentDashboard';

function MainApp() {
  const { user, role } = useAuth();
  const [viewMode, setViewMode] = useState<'landing' | 'login' | 'dashboard'>('dashboard');
  const [currentTab, setCurrentTab] = useState<string>('overview');

  const isNameConfigured = () => {
    if (!user) return true;
    if (typeof window !== 'undefined') {
      if (localStorage.getItem('learnova_name_configured') === 'true') {
        return true;
      }
      const saved = localStorage.getItem('learnova_user_name');
      if (saved && saved.trim().length > 0 && saved !== 'Institute Admin' && !saved.includes('Dr. Evelyn')) {
        return true;
      }
    }
    if (!user.full_name || user.full_name === 'Institute Admin' || user.full_name.includes('Dr. Evelyn') || user.full_name === 'Admin' || user.full_name === 'Learnova User') {
      return false;
    }
    return true;
  };

  const [showNameModal, setShowNameModal] = useState<boolean>(() => !isNameConfigured());

  useEffect(() => {
    if (user && !isNameConfigured()) {
      setShowNameModal(true);
    } else {
      setShowNameModal(false);
    }
  }, [user]);

  // If user signed out or unauthenticated, show login page or landing
  if (!user) {
    if (viewMode === 'landing') {
      return (
        <LandingPage
          onEnterDashboard={() => setViewMode('login')}
          onGoToLogin={() => setViewMode('login')}
        />
      );
    }
    return (
      <LoginPage
        onSuccess={() => setViewMode('dashboard')}
        onBackToHome={() => setViewMode('landing')}
      />
    );
  }

  if (viewMode === 'landing') {
    return (
      <LandingPage
        onEnterDashboard={() => setViewMode('dashboard')}
        onGoToLogin={() => setViewMode('login')}
      />
    );
  }

  if (viewMode === 'login') {
    return (
      <LoginPage
        onSuccess={() => setViewMode('dashboard')}
        onBackToHome={() => setViewMode('dashboard')}
      />
    );
  }

  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);

  return (
    <div className="min-h-screen bg-learnova-navy-950 text-white flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      {/* Main Navbar */}
      <Navbar onOpenMobileMenu={() => setIsMobileDrawerOpen(true)} />

      {/* Dashboard Body */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Role-Specific Sidebar (Desktop fixed + Mobile slide-in drawer) */}
        <Sidebar
          currentTab={currentTab}
          onTabChange={(tabId) => setCurrentTab(tabId)}
          isOpen={isMobileDrawerOpen}
          onClose={() => setIsMobileDrawerOpen(false)}
        />

        {/* Main Content Pane */}
        <main className="flex-1 overflow-y-auto p-3 sm:p-6 lg:p-8 pb-24 lg:pb-8 bg-learnova-navy-950">
          <div className="max-w-7xl mx-auto">
            {role === 'admin' && <AdminDashboard currentTab={currentTab} />}
            {role === 'teacher' && <TeacherDashboard currentTab={currentTab} />}
            {role === 'student' && <StudentDashboard currentTab={currentTab} />}
          </div>
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar (Visible only on mobile/tablet screens) */}
      <MobileBottomNav
        currentTab={currentTab}
        onTabChange={(tabId) => setCurrentTab(tabId)}
        onOpenDrawer={() => setIsMobileDrawerOpen(true)}
      />

      {/* Onboarding Name Setup Modal */}
      <NamePromptModal
        isOpen={showNameModal}
        onClose={() => {
          setShowNameModal(false);
          if (typeof window !== 'undefined') {
            localStorage.setItem('learnova_name_configured', 'true');
          }
        }}
      />
    </div>
  );
}

export function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}

export default App;
