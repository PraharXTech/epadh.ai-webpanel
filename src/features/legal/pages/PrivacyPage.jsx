import LegalDocument from '../components/LegalDocument';
import { PRIVACY } from '../content/privacy';

export default function PrivacyPage() {
  return <LegalDocument doc={PRIVACY} icon="shield-check" />;
}
