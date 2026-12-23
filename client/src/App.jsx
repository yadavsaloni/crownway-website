import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { SiteDataProvider } from './context/SiteDataContext';
import { AuthProvider } from './context/AuthContext';
import PublicLayout from './components/PublicLayout';
import HomePage from './pages/public/HomePage';
import AboutPage from './pages/public/AboutPage';
import ServicesPage from './pages/public/ServicesPage';
import ServiceLandingPage from './pages/public/ServiceLandingPage';
import VacanciesPage from './pages/public/VacanciesPage';
import ContactPage from './pages/public/ContactPage';
import TrackStatusPage from './pages/public/TrackStatusPage';
import ServiceApplyPage from './pages/public/ServiceApplyPage';
import AdminLoginPage from './pages/admin/AdminLoginPage';
import AdminLayout from './pages/admin/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminJobs from './pages/admin/AdminJobs';
import AdminApplications from './pages/admin/AdminApplications';
import AdminEnquiries from './pages/admin/AdminEnquiries';
import AdminServices from './pages/admin/AdminServices';
import AdminSettingsCMS from './pages/admin/AdminSettingsCMS';
import AdminTracking from './pages/admin/AdminTracking';

export default function App() {
  return (
    <AuthProvider>
      <SiteDataProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/services" element={<ServicesPage />} />
              <Route path="/services/:slug" element={<ServiceLandingPage />} />
              <Route path="/vacancies" element={<VacanciesPage />} />
              <Route path="/apply/:type" element={<ServiceApplyPage />} />
              <Route path="/apply" element={<Navigate to="/apply/visa" replace />} />
              <Route path="/track" element={<TrackStatusPage />} />
              <Route path="/contact" element={<ContactPage />} />
            </Route>

            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminDashboard />} />
              <Route path="tracking" element={<AdminTracking />} />
              <Route path="jobs" element={<AdminJobs />} />
              <Route path="applications" element={<AdminApplications />} />
              <Route path="enquiries" element={<AdminEnquiries />} />
              <Route path="services" element={<AdminServices />} />
              <Route path="cms" element={<AdminSettingsCMS />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </SiteDataProvider>
    </AuthProvider>
  );
}
