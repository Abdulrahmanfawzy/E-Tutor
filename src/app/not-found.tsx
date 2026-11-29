import Link from "next/link";

export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body>
        <main className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
          <p className="text-8xl font-bold tracking-tight text-primary">404</p>

          <h1 className="mt-6 text-2xl font-semibold">Page not found</h1>

          <p className="mt-3 max-w-md text-muted-foreground">
            The page you are looking for does not exist or may have been moved.
          </p>
          <Link
            href="/"
            className="mt-8 inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go to homepage
          </Link>
        </main>
      </body>
    </html>
  );
}
