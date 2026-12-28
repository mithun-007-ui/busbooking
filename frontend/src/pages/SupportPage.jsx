import { ArrowLeft } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import Button from '../components/common/Button';
import { ROUTES } from '../constants/routes';

const SUPPORT_CONTENT = {
  help: {
    title: 'Help Center',
    subtitle: 'Quick answers about tickets, boarding points, and schedule changes.',
    body: 'Arrive at your boarding point at least 15 minutes before departure with a valid photo ID and your e-ticket. For cancellations or seat updates, visit My Bookings.',
  },
  contact: {
    title: 'Contact Us',
    subtitle: 'Our support desk is available 24/7 for active journeys.',
    body: 'Reach our travel assistance team at support@sakuratravels.in or call +91 8000 123 456 for urgent boarding or booking queries.',
  },
  terms: {
    title: 'Terms and Conditions',
    subtitle: 'Guidelines for booking and travelling with NBS & KBS Travels.',
    body: 'All bookings shown in this frontend demonstration use mock travel data. Seat availability, fares, and cancellation policies are simulated for demonstration purposes.',
  },
  privacy: {
    title: 'Privacy Policy',
    subtitle: 'How passenger information is handled on NBS & KBS Travels.',
    body: 'Passenger contact details entered during booking are used solely to display your ticket summary in this frontend prototype without external storage.',
  },
};

function SupportPage() {
  const { topic } = useParams();
  const navigate = useNavigate();
  const content = SUPPORT_CONTENT[topic] || SUPPORT_CONTENT.help;

  return (
    <section className="sakura-section py-12">
      <div className="sakura-card p-6 sm:p-8 max-w-3xl space-y-4">
        <h1 className="text-2xl font-bold text-sakura-navy">{content.title}</h1>
        <p className="text-sm font-medium text-sakura-rose">{content.subtitle}</p>
        <p className="text-sm text-sakura-muted leading-relaxed">{content.body}</p>

        <div className="pt-3">
          <Button
            variant="outline"
            leftIcon={<ArrowLeft className="w-4 h-4" />}
            onClick={() => navigate(ROUTES.HOME)}
          >
            Back to Home
          </Button>
        </div>
      </div>
    </section>
  );
}

export default SupportPage;
