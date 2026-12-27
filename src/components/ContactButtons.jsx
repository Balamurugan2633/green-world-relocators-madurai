import Icon from './Icon.jsx';
import { business, telLink, whatsappLink, greeting } from '../content.js';

export default function ContactButtons({ callLabel = `Call ${business.phone}`, onDark = false, message = greeting }) {
  return (
    <div className="actions">
      <a className="btn btn-primary" href={telLink}>
        <Icon name="phone" />
        {callLabel}
      </a>
      <a className={`btn ${onDark ? 'btn-line-light' : 'btn-line'}`} href={whatsappLink(message)} target="_blank" rel="noopener noreferrer">
        <Icon name="whatsapp" />
        WhatsApp us
      </a>
    </div>
  );
}
