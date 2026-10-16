import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen flex items-center justify-center p-8">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-8 text-center">
        <h1 className="text-3xl font-bold text-brand mb-2">Threadwave</h1>
        <p className="text-gray-600 mb-6">KOC network + AI brand assistant untuk Threads.</p>
        <Link
          href="/login"
          className="inline-block bg-brand text-white px-6 py-2 rounded-lg hover:bg-brand-dark"
        >
          Login ke Dashboard
        </Link>
      </div>
    </main>
  );
}
