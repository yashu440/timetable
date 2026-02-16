import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle, BrainCircuit, CalendarCheck, Users } from 'lucide-react';
import placeholderData from '@/lib/placeholder-images.json';

const heroImage = placeholderData.placeholderImages.find((img) => img.id === 'hero');

const features = [
  {
    icon: <BrainCircuit className="h-8 w-8 text-primary" />,
    title: 'AI-Powered Optimization',
    description: 'Leverage generative AI to create multiple balanced and efficient timetable options in minutes.',
  },
  {
    icon: <CalendarCheck className="h-8 w-8 text-primary" />,
    title: 'Constraint Handling',
    description: 'Intelligently handles complex constraints and suggests relaxations when a perfect fit isn\'t possible.',
  },
  {
    icon: <Users className="h-8 w-8 text-primary" />,
    title: 'Collaborative Workflow',
    description: 'Streamline the review and approval process with built-in workflows for department heads and authorities.',
  },
];

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <header className="container mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        <h1 className="text-2xl font-bold font-headline text-foreground">EduSchedule AI</h1>
        <nav>
          <Button asChild>
            <Link href="/dashboard">Get Started</Link>
          </Button>
        </nav>
      </header>

      <main className="flex-grow">
        <section className="relative py-20 md:py-32 bg-background">
           <div className="absolute inset-0 bg-grid-slate-900/[0.04] bg-[10px_10px] [mask-image:linear-gradient(0deg,#fff,rgba(255,255,255,0))]"></div>
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center relative">
            <h2 className="text-4xl md:text-6xl font-bold font-headline text-foreground">
              Intelligent Scheduling for Modern Education
            </h2>
            <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
              Say goodbye to scheduling conflicts and manual errors. EduSchedule AI automates and optimizes class timetables for your entire institution.
            </p>
            <div className="mt-8 flex justify-center gap-4">
              <Button size="lg" asChild>
                <Link href="/dashboard">Generate Your Timetable</Link>
              </Button>
              <Button size="lg" variant="outline">
                Learn More
              </Button>
            </div>
          </div>
        </section>

        {heroImage && (
          <section className="container mx-auto px-4 sm:px-6 lg:px-8 -mt-16">
            <div className="relative rounded-xl shadow-2xl overflow-hidden">
                <Image
                  src={heroImage.imageUrl}
                  alt={heroImage.description}
                  width={1200}
                  height={600}
                  className="w-full"
                  data-ai-hint={heroImage.imageHint}
                  priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
            </div>
          </section>
        )}

        <section className="py-20 md:py-24">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <h3 className="text-3xl md:text-4xl font-bold font-headline text-foreground">
                Why Choose EduSchedule AI?
              </h3>
              <p className="mt-3 max-w-xl mx-auto text-muted-foreground">
                Our platform is designed to tackle the most complex scheduling challenges faced by higher education.
              </p>
            </div>
            <div className="mt-12 grid gap-8 md:grid-cols-3">
              {features.map((feature) => (
                <Card key={feature.title} className="text-center">
                  <CardHeader>
                    <div className="mx-auto bg-primary/10 p-3 rounded-full w-fit">
                      {feature.icon}
                    </div>
                    <CardTitle className="mt-4 font-headline">{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">{feature.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="py-8 bg-secondary border-t">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} EduSchedule AI. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
