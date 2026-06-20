import { useNavigate } from "react-router-dom";
import { Compass } from "lucide-react";
import Button from "../components/ui/Button";
import BrandMark from "../components/ui/BrandMark";

export default function NotFound() {
  const nav = useNavigate();

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-paper-50 px-6 text-center dark:bg-ink-950">
      <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-accent-200/30 blur-3xl dark:bg-accent-900/20" />

      <BrandMark size="lg" />

      <h1 className="mt-6 font-display text-6xl font-bold text-ink-900 dark:text-ink-50">404</h1>
      <h2 className="mt-2 text-xl font-semibold text-ink-700 dark:text-ink-200">Page not found</h2>
      <p className="mt-3 max-w-md text-ink-500 dark:text-ink-400">
        The page you're looking for doesn't exist or has been moved.
      </p>

      <Button className="mt-6" icon={Compass} onClick={() => nav("/")}>
        Back to dashboard
      </Button>
    </div>
  );
}
