import { Routes, Route, Link } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Customers from './pages/Customers';
import CustomerDetail from './pages/CustomerDetail';
import CustomerNew from './pages/CustomerNew';
import CustomerEdit from './pages/CustomerEdit';
import FollowUps from './pages/FollowUps';
import Connect from './pages/Connect';
import { EmptyState } from './components/ui';

function NotFound() {
  return <div className="panel"><EmptyState title="Page not found" action={<Link to="/" className="btn-primary">Go to dashboard</Link>}>The link may be old or mistyped.</EmptyState></div>;
}

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="customers" element={<Customers />} />
        <Route path="customers/new" element={<CustomerNew />} />
        <Route path="customers/:id" element={<CustomerDetail />} />
        <Route path="customers/:id/edit" element={<CustomerEdit />} />
        <Route path="follow-ups" element={<FollowUps />} />
        <Route path="connect" element={<Connect />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
