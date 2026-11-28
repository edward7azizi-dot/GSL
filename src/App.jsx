import { Toaster } from "@/components/ui/toaster"
import { useState, createContext, useContext } from 'react';

export const SplashContext = createContext(false);
export const useSplashDone = () => useContext(SplashContext);
import SplashScreen from '@/components/SplashScreen';
import PlayoffSplashScreen from '@/components/PlayoffSplashScreen';
import { PLAYOFFS_MODE, COUNTDOWN_MODE } from '@/config/season';
import CountdownPage from '@/components/countdown/CountdownPage';
import { hasPreviewAccess } from '@/lib/countdownAccess';
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import { PendingTeamProvider } from '@/lib/PendingTeamContext';

import AppLayout from '@/components/layout/AppLayout';
import Home from '@/pages/Home';
import Teams from '@/pages/Teams';
import Schedule from '@/pages/Schedule';
import Standings from '@/pages/Standings';
import PlayerStats from '@/pages/PlayerStats';
import Media from '@/pages/Media';
import AboutUs from '@/pages/AboutUs';
import TeamChat from '@/pages/TeamChat';
import Admin from '@/pages/Admin';
import TeamRoster from '@/pages/TeamRoster';
import Login from '@/pages/Login';
import StandingsDiagnostic from '@/pages/StandingsDiagnostic';

// Redirects unauthenticated users to /Login
function RequireAuth({ children }) {
  const { isAuthenticated, isLoadingAuth } = useAuth();
  if (isLoadingAuth) return (
    <div className="fixed inset-0 flex items-center justify-center bg-background">
      <div className="w-8 h-8 border-4 border-muted border-t-primary rounded-full animate-spin" />
    </div>
  );
  if (!isAuthenticated) return <Navigate to="/Login" replace />;
  return children;
}

// Redirects non-admins to /Home (Admin.jsx also has its own role-check UI)
function RequireAdmin({ children }) {
  const { user, isLoadingAuth } = useAuth();
  if (isLoadingAuth) return null;
  if (user?.role !== 'admin') return <Navigate to="/Home" replace />;
  return children;
}

const AppRoutes = () => {
  const { isLoadingAuth } = useAuth();

  if (isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-background">
        <div className="w-8 h-8 border-4 border-muted border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/Login" element={<Login />} />
      <Route element={<AppLayout />}>
        {/* Public routes — accessible without login */}
        <Route path="/" element={<Navigate to="/Home" replace />} />
        <Route path="/Home" element={<Home />} />
        <Route path="/Teams" element={<Teams />} />
        <Route path="/Schedule" element={<Schedule />} />
        <Route path="/Standings" element={<Standings />} />
        <Route path="/PlayerStats" element={<PlayerStats />} />
        <Route path="/Media" element={<Media />} />
        <Route path="/AboutUs" element={<AboutUs />} />
        <Route path="/TeamRoster/:teamId" element={<TeamRoster />} />
        {/* Auth-required routes */}
        <Route path="/TeamChat" element={
          <RequireAuth><TeamChat /></RequireAuth>
        } />
        {/* Admin-only routes */}
        <Route path="/Admin" element={
          <RequireAuth><RequireAdmin><Admin /></RequireAdmin></RequireAuth>
        } />
        <Route path="/StandingsDiagnostic" element={
          <RequireAuth><RequireAdmin><StandingsDiagnostic /></RequireAdmin></RequireAuth>
        } />
      </Route>
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};

// During playoffs the splash is a ~3.8s bracket animation, so it plays once per
// browser session instead of on every page load. The regular splash is short and
// keeps its original every-load behaviour.
const PLAYOFF_SEEN_KEY = 'gsl-playoff-splash-seen';

const shouldShowSplash = () => {
  if (!PLAYOFFS_MODE) return true;
  try {
    return sessionStorage.getItem(PLAYOFF_SEEN_KEY) !== '1';
  } catch {
    return true;
  }
};

// Decided once per page load: in-app navigation drops the ?preview= parameter.
const SHOW_COUNTDOWN = COUNTDOWN_MODE && !hasPreviewAccess();

function LiveSite() {
  const [showSplash, setShowSplash] = useState(shouldShowSplash);
  // When the splash is skipped, downstream consumers must not wait on it.
  const [splashDone, setSplashDone] = useState(() => !shouldShowSplash());

  const finishSplash = () => {
    setShowSplash(false);
    setSplashDone(true);
    if (PLAYOFFS_MODE) {
      try {
        sessionStorage.setItem(PLAYOFF_SEEN_KEY, '1');
      } catch {
        // Private mode / storage disabled — the splash just replays next load.
      }
    }
  };

  const Splash = PLAYOFFS_MODE ? PlayoffSplashScreen : SplashScreen;

  return (
    <AuthProvider>
      <PendingTeamProvider>
        <QueryClientProvider client={queryClientInstance}>
          <SplashContext.Provider value={splashDone}>
          {showSplash && <Splash onDone={finishSplash} />}
          <Router>
            <AppRoutes />
          </Router>
          <Toaster />
          </SplashContext.Provider>
        </QueryClientProvider>
      </PendingTeamProvider>
    </AuthProvider>
  );
}

function App() {
  return SHOW_COUNTDOWN ? <CountdownPage /> : <LiveSite />;
}

export default App
