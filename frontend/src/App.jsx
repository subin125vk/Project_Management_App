import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import { ToastProvider } from "./components/Toasts";
import AuthPage from "./pages/AuthPage";
import OverviewPage from "./pages/OverviewPage";
import ProjectPage from "./pages/ProjectPage";
import ProjectsPage from "./pages/ProjectsPage";
import { useSession } from "./session";

export default function App() {
    const session = useSession();
    return (
        <ToastProvider>
            {session ? (
                <Routes>
                    <Route element={<Layout username={session.username} />}>
                        <Route path="/" element={<OverviewPage />} />
                        <Route path="/projects" element={<ProjectsPage />} />
                        <Route path="/projects/:id" element={<ProjectPage />} />
                    </Route>
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            ) : (
                <Routes>
                    <Route path="/login" element={<AuthPage key="login" />} />
                    <Route path="/register" element={<AuthPage key="register" registering />} />
                    <Route path="*" element={<Navigate to="/login" replace />} />
                </Routes>
            )}
        </ToastProvider>
    );
}
