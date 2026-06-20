import { useEffect, useState } from "react";
import { Upload, X } from "lucide-react";

export default function RowImageUpload({ file, onChange }) {
  const [previewUrl, setPreviewUrl] = useState(null);

  // Create the object URL once per file and revoke it on cleanup, instead
  // of calling URL.createObjectURL() on every render (which leaked a new
  // blob URL each time and never freed it).
  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  return (
    <div className="space-y-2 flex justify-center  items-end">
      {previewUrl ? (
        <div className="relative">
          <img
            src={previewUrl}
            alt="चयनित फोटो"
            className="h-24 w-full object-cover rounded-lg border border-ink-200 dark:border-ink-700"
          />
          <button
            type="button"
            onClick={() => onChange(null)}
            className="absolute top-1 right-1 bg-danger-500 text-white rounded-full p-1"
          >
            <X size={14} />
          </button>
        </div>
      ) : (
        <label className="flex items-center justify-center gap-2 p-3 border-2 border-dashed border-ink-300 dark:border-ink-700 rounded-lg cursor-pointer text-sm text-gray-600 dark:text-ink-300 hover:border-orange-500">
          <Upload size={16} />
          फोटो अपलोड करें
          <input
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => onChange(e.target.files[0])}
          />
        </label>
      )}
    </div>
  );
}
