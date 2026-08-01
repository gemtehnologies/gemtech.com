import { Routes, Route } from 'react-router-dom';
import PublicLayout from './components/PublicLayout';
import PagePreloader from './components/PagePreloader';
import Home from './pages/Home';
import AboutPage from './pages/AboutPage';
import ServicesPage from './pages/ServicesPage';
import PortfolioPage from './pages/PortfolioPage';
import ContactPage from './pages/ContactPage';
import AdminLogin from './pages/admin/Login';
import AdminLayout from './pages/admin/AdminLayout';
import Dashboard from './pages/admin/Dashboard';
import ManageProjects from './pages/admin/ManageProjects';
import ManageMessages from './pages/admin/ManageMessages';
import SiteSettings from './pages/admin/SiteSettings';
import ManageUsers from './pages/admin/ManageUsers';
import ManageNewsletter from './pages/admin/ManageNewsletter';

export default function App() {
  return (
    <>
      <PagePreloader />
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/portfolio" element={<PortfolioPage />} />
          <Route path="/contact" element={<ContactPage />} />
        </Route>
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="projects" element={<ManageProjects />} />
          <Route path="messages" element={<ManageMessages />} />
          <Route path="newsletter" element={<ManageNewsletter />} />
          <Route path="settings" element={<SiteSettings />} />
          <Route path="users" element={<ManageUsers />} />
        </Route>
      </Routes>
    </>
  );
}
