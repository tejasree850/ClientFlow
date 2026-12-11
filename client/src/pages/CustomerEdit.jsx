import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../lib/api';
import { useData } from '../lib/useData';
import CustomerForm from '../components/CustomerForm';
import { PageHeader, Loading, ErrorState } from '../components/ui';
import { useToast } from '../components/Toast';

export default function CustomerEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  // Load once: don't refresh a form the person is typing in
  const { data, error, loading, reload } = useData(() => api.customer(id), [id]);
  if (loading && !data) return <Loading />;
  if (error) return <ErrorState error={error} onRetry={reload} />;
  const { name, email, phone, company, service, status, followUpDate, notes } = data;
  return (
    <>
      <PageHeader title={`Edit ${data.name}`} />
      <CustomerForm
        key={data.id}
        initial={{ name, email, phone, company, service, status, followUpDate, notes }}
        submitLabel="Save changes"
        onCancel={() => navigate(`/customers/${id}`)}
        onSubmit={async (body) => {
          await api.updateCustomer(id, body);
          toast('Changes saved');
          navigate(`/customers/${id}`);
        }}
      />
    </>
  );
}
