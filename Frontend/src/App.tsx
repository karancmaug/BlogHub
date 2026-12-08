import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Provider } from 'react-redux';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { Box, ThemeProvider, CssBaseline } from '@mui/material';
import theme from './theme/theme';

import { store } from './store/store';
import ErrorBoundary from './components/ErrorBoundary';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';

import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegistrationPage from './pages/RegistrationPage';
import AboutUsPage from './pages/AboutUsPage';
import ContactUsPage from './pages/ContactUsPage';
import PostEditorPage from './pages/PostEditorPage';
import ArticleDetailPage from './pages/ArticleDetailPage';
import UserDashboardPage from './pages/UserDashboardPage';
import AuthorProfilePage from './pages/AuthorProfilePage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import NotFoundPage from './pages/NotFoundPage';

export default function App(): React.JSX.Element {
  return (
    <Provider store={store}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <BrowserRouter>
          <ErrorBoundary>
            <Box className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#111317]">

              <Navbar />

              <Box component="main" className="flex-grow">
                <Routes>

                  <Route path="/" element={<HomePage />} />
                  <Route path="/about" element={<AboutUsPage />} />
                  <Route path="/contact" element={<ContactUsPage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegistrationPage />} />
                  <Route path="/posts/:slugOrId" element={<ArticleDetailPage />} />
                  <Route path="/author/:id" element={<AuthorProfilePage />} />

                  <Route element={<ProtectedRoute />}>
                    <Route path="/dashboard" element={<UserDashboardPage />} />
                    <Route path="/editor" element={<PostEditorPage />} />
                  </Route>

                  <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
                    <Route path="/admin" element={<AdminDashboardPage />} />
                  </Route>

                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </Box>

              <Footer />

              <ToastContainer
                position="top-right"
                autoClose={3500}
                hideProgressBar={false}
                newestOnTop
                closeOnClick
                pauseOnHover
                theme="colored"
              />
            </Box>
          </ErrorBoundary>
        </BrowserRouter>
      </ThemeProvider>
    </Provider>
  );
}
