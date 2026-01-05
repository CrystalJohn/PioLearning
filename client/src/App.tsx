import React from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { UserProvider } from "@/contexts/UserContext";
import { SidebarProvider } from "@/contexts/SidebarContext";
import { AppLayout } from "@/components/layout/AppLayout";
import LandingPage from "./pages/LandingPage";
import AuthPage from "./pages/AuthPage";
import OnboardingPage from "./pages/OnboardingPage";
import WelcomePage from "./pages/WelcomePage";
import DashboardPage from "./pages/DashboardPage";
import LessonsPage from "./pages/LessonsPage";
import LessonDetailPage from "./pages/LessonDetailPage";
import PracticePage from "./pages/PracticePage";
import FlashcardsPage from "./pages/FlashcardsPage";
import SettingsPage from "./pages/SettingsPage";
import NotFound from "./pages/NotFound";

// Learn pages
import PhrasalVerbsPage from "./pages/learn/PhrasalVerbsPage";
import IdiomsPage from "./pages/learn/IdiomsPage";
import PronunciationPage from "./pages/learn/PronunciationPage";

// Admin imports
import { AdminLayout } from "@/components/admin/AdminLayout";
import { AdminProtectedRoute } from "@/components/admin/AdminProtectedRoute";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminLanguages from "./pages/admin/AdminLanguages";
import AdminCourses from "./pages/admin/AdminCourses";
import AdminLessons from "./pages/admin/AdminLessons";
import LessonBuilder from "./pages/admin/LessonBuilder";
import AdminAudio from "./pages/admin/AdminAudio";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider>
      <UserProvider>
        <SidebarProvider>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            <BrowserRouter>
              <Routes>
              {/* Public routes */}
              <Route path="/" element={<AppLayout><LandingPage /></AppLayout>} />
              <Route path="/auth" element={<AuthPage />} />
              <Route path="/onboarding" element={<AppLayout><OnboardingPage /></AppLayout>} />
              <Route path="/welcome" element={<WelcomePage />} />
              <Route path="/dashboard" element={<AppLayout><DashboardPage /></AppLayout>} />
              <Route path="/lessons" element={<AppLayout><LessonsPage /></AppLayout>} />
              <Route path="/lessons/:lessonId" element={<AppLayout><LessonDetailPage /></AppLayout>} />
              <Route path="/learn/phrasal-verbs" element={<AppLayout><PhrasalVerbsPage /></AppLayout>} />
              <Route path="/learn/idioms" element={<AppLayout><IdiomsPage /></AppLayout>} />
              <Route path="/learn/pronunciation" element={<AppLayout><PronunciationPage /></AppLayout>} />
              <Route path="/practice" element={<AppLayout><PracticePage /></AppLayout>} />
              <Route path="/flashcards" element={<AppLayout><FlashcardsPage /></AppLayout>} />
              <Route path="/settings" element={<AppLayout><SettingsPage /></AppLayout>} />

              {/* Admin routes */}
              <Route path="/admin" element={
                <AdminProtectedRoute>
                  <AdminLayout><AdminDashboard /></AdminLayout>
                </AdminProtectedRoute>
              } />
              <Route path="/admin/languages" element={
                <AdminProtectedRoute>
                  <AdminLayout><AdminLanguages /></AdminLayout>
                </AdminProtectedRoute>
              } />
              <Route path="/admin/courses" element={
                <AdminProtectedRoute>
                  <AdminLayout><AdminCourses /></AdminLayout>
                </AdminProtectedRoute>
              } />
              <Route path="/admin/lessons" element={
                <AdminProtectedRoute>
                  <AdminLayout><AdminLessons /></AdminLayout>
                </AdminProtectedRoute>
              } />
              <Route path="/admin/lessons/:lessonId/builder" element={
                <AdminProtectedRoute>
                  <AdminLayout><LessonBuilder /></AdminLayout>
                </AdminProtectedRoute>
              } />
              <Route path="/admin/audio" element={
                <AdminProtectedRoute>
                  <AdminLayout><AdminAudio /></AdminLayout>
                </AdminProtectedRoute>
              } />

              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </SidebarProvider>
    </UserProvider>
  </ThemeProvider>
</QueryClientProvider>
);

export default App;
