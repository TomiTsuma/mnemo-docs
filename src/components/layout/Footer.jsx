export default function Footer() {
  return (
    <footer className="w-full py-base mt-auto border-t border-outline-variant bg-surface-container-low font-body-md">
      <div className="flex flex-col md:flex-row justify-between items-center px-margin-desktop max-w-container-max mx-auto h-24">
        <div className="flex flex-col md:flex-row items-center gap-4">
          <span className="font-label-caps text-label-caps text-on-surface">Finding Mnemo</span>
          <p className="font-body-md text-body-md text-on-surface-variant opacity-70">
            © 2024 Mnemo Systems. Built for high-performance analysis.
          </p>
        </div>
        <div className="flex gap-6 mt-4 md:mt-0">
          <a className="text-on-surface-variant hover:underline transition-opacity" href="/security">Privacy Policy</a>
          <a className="text-on-surface-variant hover:underline transition-opacity" href="/security">Terms of Service</a>
          <a className="text-on-surface-variant hover:underline transition-opacity" href="/security">Security</a>
          <a className="text-on-surface-variant hover:underline transition-opacity" href="/docs">Status</a>
        </div>
      </div>
    </footer>
  );
}
