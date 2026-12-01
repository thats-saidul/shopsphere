// Shown while the code of a page is being downloaded
function PageLoader() {
  return (
    <div
      className="flex items-center justify-center py-24"
      role="status"
      aria-label="Loading page"
    >
      <div className="h-10 w-10 rounded-full border-4 border-line border-t-primary animate-spin" />
    </div>
  );
}

export default PageLoader;