import { FileText, ExternalLink } from "lucide-react";

export const DocumentsList = ({ documents = [] }) => {
  if (!documents || documents.length === 0) return null;

  return (
    <div className="mt-4">
      <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-ink-600 dark:text-ink-300">
        <FileText size={15} className="text-accent-600 dark:text-accent-400" />
        संलग्न दस्तावेज़
      </p>
      <div className="flex flex-wrap gap-2.5">
        {documents.map((url, index) => (
          <button
            key={index}
            onClick={() => window.open(url, "_blank", "noopener,noreferrer")}
            className="flex items-center gap-1.5 rounded-lg bg-accent-100 px-3.5 py-2 text-sm font-medium text-accent-700 transition-colors hover:bg-accent-200 dark:bg-accent-900/30 dark:text-accent-300 dark:hover:bg-accent-900/50"
          >
            दस्तावेज़ #{index + 1}
            <ExternalLink size={13} />
          </button>
        ))}
      </div>
    </div>
  );
};
