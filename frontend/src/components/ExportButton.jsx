import { FileDown } from 'lucide-react';
import Button from './ui/Button';

/**
 * Direct link to the (now auth-protected) dossier PDF download endpoint.
 * Because this is a normal top-level navigation rather than an XHR/fetch,
 * the browser still attaches the session cookie automatically, so the
 * download keeps working exactly as before even now that the route
 * requires login.
 */
const ExportButton = ({ hs_no }) => {
  if (!hs_no) return null;

  const downloadUrl = `${import.meta.env.VITE_API_URL}/export/download/${hs_no}`;

  return (
    <Button as="a" href={downloadUrl} target="_blank" rel="noopener noreferrer" icon={FileDown} variant="primary">
      डाउनलोड (PDF)
    </Button>
  );
};

export default ExportButton;
