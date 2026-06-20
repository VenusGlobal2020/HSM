
import imageCompression from "browser-image-compression";
import { X, Upload } from "lucide-react";

export default function DocumentUpload({ files, setFiles }) {

    const handleFileChange = async (e) => {
        const selectedFiles = Array.from(e.target.files);

        const processedFiles = await Promise.all(
            selectedFiles.map(async (file) => {
                if (file.type.startsWith("image/")) {
                    try {
                        const compressedFile = await imageCompression(file, {
                            maxSizeMB: 1,
                            maxWidthOrHeight: 1920,
                            useWebWorker: true,
                        });
                        return compressedFile;
                    } catch (err) {
                        console.error("Image compression error:", err);
                        return file;
                    }
                }
                return file; // PDFs remain as-is
            })
        );

        setFiles([...files, ...processedFiles]);
        
    };

    const removeFile = (index) => {
        setFiles(files.filter((_, i) => i !== index));
    };

    return (
        <div className="w-full md:col-span-4 space-y-4">
            {/* Upload Button */}
            <div className="flex justify-center">
                <label className="group relative inline-flex items-center gap-3 cursor-pointer bg-gradient-to-r from-orange-500 to-orange-600 text-white px-6 py-3 rounded-lg shadow-md hover:shadow-lg hover:from-orange-600 hover:to-orange-700 transition-all duration-300 transform hover:scale-105">
                    <Upload className="w-5 h-5 group-hover:rotate-12 transition-transform duration-300" />
                    <span className="font-medium">डॉक्यूमेंट्स जोड़ें</span>
                    <input
                        type="file"
                        multiple
                        accept="image/*,application/pdf"
                        className="hidden"
                        onChange={handleFileChange}
                    />
                </label>
            </div>

            {/* Files List */}
            {files.length > 0 && (
                <div className="space-y-3">
                    <div className="flex items-center justify-between px-1">
                        <p className="text-orange-600 dark:text-accent-400 font-semibold text-sm">
                            {files.length} दस्तावेज़ चयनित
                        </p>
                    </div>

                    <div className="grid gap-2 max-h-64 overflow-y-auto pr-1 custom-scrollbar">
                        {files.map((file, index) => (
                            <div
                                key={index}
                                className="group flex items-center justify-between bg-orange-50 dark:bg-ink-800/60 px-4 py-3 rounded-lg border border-orange-200 dark:border-ink-800 hover:border-orange-400 hover:shadow-md transition-all duration-200"
                            >
                                <div className="flex items-center gap-3 flex-1 min-w-0">
                                    <div className="flex-shrink-0 w-10 h-10 bg-orange-500 rounded-lg flex items-center justify-center">
                                        <span className="text-white font-bold text-sm">
                                            {index + 1}
                                        </span>
                                    </div>
                                    <span className="truncate text-gray-700 dark:text-ink-200 font-medium text-sm md:text-base">
                                        {file.name}
                                    </span>
                                </div>
                                <button
                                    type="button"
                                    className="flex-shrink-0 ml-3 w-8 h-8 flex items-center justify-center rounded-full bg-red-100 text-red-500 hover:bg-red-500 hover:text-white transition-all duration-200 transform hover:scale-110"
                                    onClick={() => removeFile(index)}
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
