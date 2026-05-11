import LoginButton from "@/components/LoginButton";

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-gray-900 to-gray-800 text-white p-8">
      <div className="max-w-md w-full text-center space-y-8">
        <h1 className="text-4xl font-bold">GitHub Weekly Report</h1>
        <p className="text-gray-400">
          Generate AI-powered weekly reports from your GitHub activity
        </p>
        <div className="pt-4">
          <LoginButton />
        </div>
      </div>
    </main>
  );
}
