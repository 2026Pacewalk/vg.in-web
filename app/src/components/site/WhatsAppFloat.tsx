import { Icon } from '@/components/Icons';
import { CONTACT } from '@/lib/types';

export function WhatsAppFloat() {
  const text = encodeURIComponent(
    'Hi VideoGiri, I would like a wedding invitation website.',
  );
  return (
    <a
      className="wa-float"
      href={`https://wa.me/${CONTACT.phoneRaw}?text=${text}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
    >
      <Icon name="i-whatsapp" />
    </a>
  );
}
