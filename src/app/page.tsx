import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function Home() {
  return (
    <main className="animate-slide-up-fade flex flex-col items-center justify-center content-center h-full  p-2">
      <Card className="max-w-2xl w-full shadow-xl border-0">
        <CardHeader>
          <CardTitle className="text-3xl font-bold bg-gradient-to-r from-orange-500 to-orange-800 bg-clip-text text-transparent  mb-2">
            Welcome to Drill AI Intelligence
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-lg  mb-6">
            This platform empowers you to upload, visualize, and analyze well
            data with the help of AI. Effortlessly manage your well files,
            explore interactive dashboards, and chat with our AI assistant for
            insights and support.
          </p>
          <ul className="list-disc pl-6  mb-6 space-y-2">
            <li>
              Upload Excel files containing well data (depth, rock composition,
              DT, GR, and more).
            </li>
            <li>Visualize your data with interactive charts and tables.</li>
            <li>Access a dashboard overview of all your wells.</li>
            <li>Chat with the AI assistant for instant help and analysis.</li>
          </ul>
          <div className="flex gap-4 mt-8">
            <Button
              asChild
              className="bg-primary-color text-white hover:bg-orange-700"
              size="lg"
            >
              <Link href="/upload">Get Started</Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/visualization">View Wells</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
      <footer className="mt-16 text-gray-400 text-xs">
        &copy; {new Date().getFullYear()} Drill AI Intelligence. All rights
        reserved.
      </footer>
    </main>
  );
}
