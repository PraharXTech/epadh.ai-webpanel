import LegalDocument from '../components/LegalDocument';
import { TERMS } from '../content/terms';

export default function TermsPage() {
  return <LegalDocument doc={TERMS} icon="file-text" />;
}
