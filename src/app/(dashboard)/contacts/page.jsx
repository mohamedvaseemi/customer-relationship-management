import { LeadsView } from '@/modules/leads/components/LeadsView';

export const metadata = {
  title: 'Contacts | Nexa',
};

export default function ContactsPage() {
  return <LeadsView mode="contacts" />;
}