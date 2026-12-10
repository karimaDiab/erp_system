import { Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/AppLayout';
import SignIn from './pages/SignIn';
import Dashboard from './pages/Dashboard';
import Finance from './pages/Finance';
import HR from './pages/HR';
import Inventory from './pages/Inventory';
import Sales from './pages/Sales';
import Procurement from './pages/Procurement';
import Production from './pages/Production';
import CRM from './pages/CRM';
import SupplyChain from './pages/SupplyChain';
import Projects from './pages/Projects';
import Approvals from './pages/Approvals';
import Integrations from './pages/Integrations';
import Analytics from './pages/Analytics';
import Administration from './pages/Administration';

export default function App() {
  return (
    <Routes>
      <Route path="/sign-in" element={<SignIn />} />
      <Route element={<AppLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="finance" element={<Finance />} />
        <Route path="hr" element={<HR />} />
        <Route path="inventory" element={<Inventory />} />
        <Route path="sales" element={<Sales />} />
        <Route path="procurement" element={<Procurement />} />
        <Route path="production" element={<Production />} />
        <Route path="crm" element={<CRM />} />
        <Route path="supply-chain" element={<SupplyChain />} />
        <Route path="projects" element={<Projects />} />
        <Route path="approvals" element={<Approvals />} />
        <Route path="integrations" element={<Integrations />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="admin" element={<Administration />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
