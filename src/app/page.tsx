import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle, BarChart, Home, DollarSign } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <header className="px-4 lg:px-6 h-16 flex items-center bg-background shadow-sm">
        <Link href="#" className="flex items-center justify-center">
          <DollarSign className="h-6 w-6 text-primary" />
          <span className="ml-2 text-lg font-bold">StayLedger</span>
        </Link>
        <nav className="ml-auto flex gap-4 sm:gap-6">
          <Link
            href="/dashboard"
            className="text-sm font-medium hover:underline underline-offset-4"
          >
            Dashboard
          </Link>
          <Button asChild>
            <Link href="/sign-up">Get Started</Link>
          </Button>
        </nav>
      </header>
      <main className="flex-1">
        <section className="w-full py-12 md:py-24 lg:py-32 xl:py-48 bg-gray-50 dark:bg-gray-900">
          <div className="container px-4 md:px-6">
            <div className="grid gap-6 lg:grid-cols-[1fr_400px] lg:gap-12 xl:grid-cols-[1fr_600px]">
              <div className="flex flex-col justify-center space-y-4">
                <div className="space-y-2">
                  <h1 className="text-3xl font-bold tracking-tighter sm:text-5xl xl:text-6xl/none font-headline">
                    Track Your Airbnb Profitability, Effortlessly
                  </h1>
                  <p className="max-w-[600px] text-muted-foreground md:text-xl">
                    StayLedger is the all-in-one platform for Airbnb hosts to manage income, expenses, and understand their true financial performance.
                  </p>
                </div>
                <div className="flex flex-col gap-2 min-[400px]:flex-row">
                  <Button asChild size="lg">
                    <Link href="/sign-up">Sign Up for Free</Link>
                  </Button>
                  <Button asChild variant="outline" size="lg">
                     <Link href="/sign-in">Login</Link>
                  </Button>
                </div>
              </div>
              <Image
                src="https://picsum.photos/seed/stayledger-hero/600/400"
                width="600"
                height="400"
                alt="Hero"
                data-ai-hint="dashboard laptop"
                className="mx-auto aspect-video overflow-hidden rounded-xl object-cover sm:w-full lg:order-last"
              />
            </div>
          </div>
        </section>
        <section id="features" className="w-full py-12 md:py-24 lg:py-32 bg-background">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
              <div className="space-y-2">
                <div className="inline-block rounded-lg bg-muted px-3 py-1 text-sm">Key Features</div>
                <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline">Everything You Need to Succeed</h2>
                <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  From property management to in-depth financial analytics, StayLedger provides the tools to optimize your hosting business.
                </p>
              </div>
            </div>
            <div className="mx-auto grid max-w-5xl items-start gap-8 sm:grid-cols-2 md:gap-12 lg:max-w-none lg:grid-cols-3 pt-12">
              <div className="grid gap-1 text-center">
                 <div className="flex justify-center items-center">
                    <Home className="h-10 w-10 text-primary" />
                </div>
                <h3 className="text-lg font-bold">Property Management</h3>
                <p className="text-sm text-muted-foreground">Easily add and manage all your properties in one place.</p>
              </div>
               <div className="grid gap-1 text-center">
                <div className="flex justify-center items-center">
                    <DollarSign className="h-10 w-10 text-primary" />
                </div>
                <h3 className="text-lg font-bold">Transaction Tracking</h3>
                <p className="text-sm text-muted-foreground">Log every income and expense with our simple interface and AI-powered categorization.</p>
              </div>
               <div className="grid gap-1 text-center">
                <div className="flex justify-center items-center">
                    <BarChart className="h-10 w-10 text-primary" />
                </div>
                <h3 className="text-lg font-bold">Financial Analytics</h3>
                <p className="text-sm text-muted-foreground">Visualize your financial health with powerful charts and reports.</p>
              </div>
            </div>
          </div>
        </section>
      </main>
      <footer className="flex flex-col gap-2 sm:flex-row py-6 w-full shrink-0 items-center px-4 md:px-6 border-t">
        <p className="text-xs text-muted-foreground">&copy; 2024 StayLedger. All rights reserved.</p>
        <nav className="sm:ml-auto flex gap-4 sm:gap-6">
          <Link href="#" className="text-xs hover:underline underline-offset-4">
            Terms of Service
          </Link>
          <Link href="#" className="text-xs hover:underline underline-offset-4">
            Privacy
          </Link>
        </nav>
      </footer>
    </div>
  );
}
