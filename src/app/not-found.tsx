import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-20">
      <p className="kicker">404</p>
      <h1 className="display mt-3 text-5xl">That page is not in the catalogue.</h1>
      <p className="mt-4 text-muted-foreground">
        Try search, or go back to the people and the pieces.
      </p>
      <div className="mt-6 flex gap-4 text-sm">
        <Link href="/search" className="underline-offset-2 hover:underline">Search</Link>
        <Link href="/" className="underline-offset-2 hover:underline">Home</Link>
      </div>
    </div>
  );
}
