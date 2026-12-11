import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import CustomerForm from '../components/CustomerForm';
import { PageHeader } from '../components/ui';
import { useToast } from '../components/Toast';

export default function CustomerNew() {
  const navigate = useNavigate();
  const toast = useToast();
  return (
    <>
      <PageHeader title="Add customer" description="Only the name is required. You can fill in the rest later." />
      <CustomerForm
        submitLabel="Add customer"
        onCancel={() => navigate(-1)}
        onSubmit={async (body) => {
          const c = await api.createCustomer(body);
          toast(`Added ${c.name}`);
          navigate(`/customers/${c.id}`);
        }}
      />
    </>
  );
}
