import { useState } from 'react';
import { Download, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '../utils/api';
import Button from './ui/Button';

/**
 * Exports the current HS list to an Excel file. Respects whatever search
 * filter is currently applied on the list page - previously the search
 * term was accepted as a prop but never actually sent with the request,
 * so "export" always returned every record regardless of the filter.
 */
const HSExportButton = ({ searchQuery = '', className = '' }) => {
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    setIsExporting(true);
    const loadingToast = toast.loading('डाउनलोड शुरू हो रहा है...');

    try {
      const response = await api.get('/hs/export', {
        params: searchQuery ? { search: searchQuery } : {},
        responseType: 'blob',
        headers: { Accept: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' },
        timeout: 300000,
      });

      const blob = new Blob([response.data], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });

      const now = new Date();
      const dateStr = now.toISOString().split('T')[0];
      const timeStr = now.toTimeString().split(' ')[0].replace(/:/g, '-');
      const fileName = `HSM_Export_${dateStr}_${timeStr}.xlsx`;

      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = fileName;
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      setTimeout(() => {
        document.body.removeChild(link);
        window.URL.revokeObjectURL(downloadUrl);
      }, 100);

      toast.success('Excel फ़ाइल सफलतापूर्वक डाउनलोड हो गई!', { id: loadingToast });
    } catch (error) {
      let message = 'Export failed. Please try again.';
      if (error.response?.status === 401) message = 'Session expired. Please login again.';
      else if (error.response?.status === 403) message = 'You do not have permission to export data.';
      else if (error.response?.status === 504) message = 'Request timed out - the dataset may be too large.';
      else if (error.request) message = 'No response from server. Check your connection.';
      toast.error(message, { id: loadingToast });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Button
      onClick={handleExport}
      disabled={isExporting}
      icon={isExporting ? undefined : Download}
      variant="secondary"
      className={className}
    >
      {isExporting ? (
        <>
          <Loader2 size={16} className="animate-spin" /> Exporting...
        </>
      ) : (
        'Export to Excel'
      )}
    </Button>
  );
};

export default HSExportButton;
