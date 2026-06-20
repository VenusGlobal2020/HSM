import { FileText } from "lucide-react";

// --- NEW: Documents URL Viewer ---
export const DocumentsViewer = ({ documents = [] }) => {
    if (!documents || documents.length === 0) return null;

    return (
        <div className="mt-4 col-span-4">
            <h5 className="text-sm font-bold text-orange-700 dark:text-accent-300 mb-2 flex items-center gap-2">
                <FileText className="w-4 h-4" /> संलग्न दस्तावेज़
            </h5>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                {documents.map((url, index) => (
                    <a
                        key={index}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 px-3 py-2 border border-orange-300 dark:border-accent-900/40 rounded-lg text-sm text-orange-700 dark:text-accent-300 font-semibold hover:bg-orange-50 hover:border-orange-400 transition"
                    >
                        <FileText className="w-4 h-4" />
                        दस्तावेज़ {index + 1}
                    </a>
                ))}
            </div>
        </div>
    );
};
