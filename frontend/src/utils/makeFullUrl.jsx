// Resolves a possibly-relative image path into an absolute URL.
//
// All images in HSM are stored on Cloudinary and already come back from the
// API as full https:// URLs, so this is mostly a defensive helper for any
// legacy/relative path that might still show up. Crucially, it now passes
// already-absolute URLs straight through instead of prefixing them with the
// API origin (the previous version would have produced a broken URL like
// "http://localhost:4000https://res.cloudinary.com/..." had it ever been
// used on a Cloudinary URL).
export const makeFullURL = (imagePath) => {
    if (!imagePath) return null;

    if (/^https?:\/\//i.test(imagePath)) {
        return imagePath;
    }

    let base = import.meta.env.VITE_API_URL || "http://localhost:4003";

    if (base.endsWith("/api")) {
        base = base.slice(0, -4);
    }

    return `${base}${imagePath.startsWith("/") ? imagePath : `/${imagePath}`}`;
};
