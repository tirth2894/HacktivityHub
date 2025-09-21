'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PlusCircle, Search, Award, ChevronLeft, Link } from 'lucide-react';
import { useRouter, useParams } from 'next/navigation';

const programs = [
  {
    programId: '1',
    title: 'Google VRP',
    companyName: 'Google',
    description: 'Google\'s Vulnerability Reward Program focuses on web applications, mobile apps, and infrastructure security. We welcome security researchers to help us keep Google\'s users safe by reporting vulnerabilities in our services.',
    minRewardPoints: 100,
    maxRewardPoints: 31337,
    status: 'active',
    focusAreas: ['Web', 'Mobile', 'API'],
    avgResponseTime: 24,
    scope: ['google.com', 'youtube.com', 'android.com', 'gmail.com', 'drive.google.com'],
    rules: '1. Only test on in-scope domains\n2. Do not access or modify user data\n3. Do not perform social engineering attacks\n4. Report vulnerabilities within 90 days of discovery\n5. Follow responsible disclosure practices',
    website: 'https://bughunters.google.com',
    visibility: 'public'
  },
  {
    programId: '2',
    title: 'Microsoft Bug Bounty',
    companyName: 'Microsoft',
    description: 'Microsoft\'s comprehensive bug bounty program covering Azure, Office 365, and Windows security. Help us protect millions of users worldwide by identifying security vulnerabilities.',
    minRewardPoints: 500,
    maxRewardPoints: 250000,
    status: 'active',
    focusAreas: ['Web', 'API', 'Cloud'],
    avgResponseTime: 48,
    scope: ['microsoft.com', 'azure.com', 'bing.com', 'office.com', 'outlook.com'],
    rules: '1. Test only on authorized domains\n2. Do not impact production systems\n3. No social engineering or phishing\n4. Report within 30 days of discovery\n5. Follow coordinated disclosure',
    website: 'https://msrc.microsoft.com',
    visibility: 'public'
  },
  {
    programId: '3',
    title: 'Netflix Security Program',
    companyName: 'Netflix',
    description: 'Netflix\'s security program focuses on streaming platform vulnerabilities and content protection. Help us secure the world\'s leading entertainment service.',
    minRewardPoints: 200,
    maxRewardPoints: 15000,
    status: 'active',
    focusAreas: ['Web', 'Mobile', 'API'],
    avgResponseTime: 72,
    scope: ['netflix.com', 'api.netflix.com', 'help.netflix.com'],
    rules: '1. Only test on netflix.com domains\n2. Do not attempt to access user accounts\n3. No denial of service attacks\n4. Report vulnerabilities promptly\n5. Respect user privacy',
    website: 'https://help.netflix.com',
    visibility: 'public'
  },
  {
    programId: '4',
    title: 'Apple Security Research',
    companyName: 'Apple',
    description: 'Apple\'s security research program covering iOS, macOS, and iCloud security vulnerabilities. Help us maintain the highest security standards.',
    minRewardPoints: 1000,
    maxRewardPoints: 1000000,
    status: 'active',
    focusAreas: ['Mobile', 'Network', 'Cloud'],
    avgResponseTime: 96,
    scope: ['apple.com', 'icloud.com', 'developer.apple.com'],
    rules: '1. Test only on authorized Apple domains\n2. Do not access user data\n3. No social engineering\n4. Report within 60 days\n5. Follow responsible disclosure',
    website: 'https://support.apple.com',
    visibility: 'public'
  },
  {
    programId: '5',
    title: 'Amazon Bug Bounty',
    companyName: 'Amazon',
    description: 'Amazon\'s bug bounty program covering AWS, retail platform, and Prime services security. Help us protect our customers and infrastructure.',
    minRewardPoints: 100,
    maxRewardPoints: 40000,
    status: 'active',
    focusAreas: ['Web', 'API', 'Cloud'],
    avgResponseTime: 36,
    scope: ['amazon.com', 'aws.amazon.com', 'prime.amazon.com'],
    rules: '1. Only test on in-scope domains\n2. Do not impact customer data\n3. No social engineering\n4. Report within 45 days\n5. Follow coordinated disclosure',
    website: 'https://aws.amazon.com',
    visibility: 'public'
  },
  {
    programId: '6',
    title: 'Meta Security Program',
    companyName: 'Meta',
    description: 'Meta\'s security program covering Facebook, Instagram, WhatsApp, and Oculus platforms. Help us protect billions of users worldwide.',
    minRewardPoints: 500,
    maxRewardPoints: 50000,
    status: 'active',
    focusAreas: ['Web', 'Mobile', 'API'],
    avgResponseTime: 24,
    scope: ['facebook.com', 'instagram.com', 'whatsapp.com', 'oculus.com'],
    rules: '1. Test only on authorized Meta domains\n2. Do not access user accounts\n3. No social engineering\n4. Report within 30 days\n5. Follow responsible disclosure',
    website: 'https://www.facebook.com',
    visibility: 'public'
  },
  {
    programId: '7',
    title: 'Tesla Security Research',
    companyName: 'Tesla',
    description: 'Tesla\'s security research program focusing on vehicle systems and energy infrastructure. Help us secure the future of transportation.',
    minRewardPoints: 1000,
    maxRewardPoints: 15000,
    status: 'active',
    focusAreas: ['Network', 'Mobile', 'API'],
    avgResponseTime: 120,
    scope: ['tesla.com', 'teslamotors.com', 'teslaenergy.com'],
    rules: '1. Only test on authorized Tesla domains\n2. Do not impact vehicle systems\n3. No social engineering\n4. Report within 90 days\n5. Follow coordinated disclosure',
    website: 'https://www.tesla.com',
    visibility: 'public'
  },
  {
    programId: '8',
    title: 'Spotify Security Program',
    companyName: 'Spotify',
    description: 'Spotify\'s security program covering music streaming platform and user data protection. Help us secure the world\'s music.',
    minRewardPoints: 200,
    maxRewardPoints: 10000,
    status: 'active',
    focusAreas: ['Web', 'Mobile', 'API'],
    avgResponseTime: 48,
    scope: ['spotify.com', 'open.spotify.com', 'developer.spotify.com'],
    rules: '1. Test only on Spotify domains\n2. Do not access user accounts\n3. No social engineering\n4. Report within 60 days\n5. Follow responsible disclosure',
    website: 'https://www.spotify.com',
    visibility: 'public'
  },
  {
    programId: '9',
    title: 'Intel Security Research',
    companyName: 'Intel',
    description: 'Intel\'s security research program focusing on hardware and firmware vulnerabilities. Help us secure the foundation of computing.',
    minRewardPoints: 500,
    maxRewardPoints: 100000,
    status: 'active',
    focusAreas: ['Network', 'Cloud'],
    avgResponseTime: 72,
    scope: ['intel.com', 'ark.intel.com', 'software.intel.com'],
    rules: '1. Test only on authorized Intel domains\n2. Do not impact production systems\n3. No social engineering\n4. Report within 90 days\n5. Follow coordinated disclosure',
    website: 'https://www.intel.com',
    visibility: 'public'
  }
];

export default function ProgramPage() {
  const router = useRouter();
  const params = useParams();
  const programId = params?.programId as string;
  const program = programs.find((p) => p.programId === programId);

  if (!program) {
    return (
      <div className="container mx-auto p-6 text-center">
        <h1 className="text-4xl font-bold">Program Not Found</h1>
        <p className="mt-2 text-lg text-muted-foreground">
          The program you are looking for does not exist.
        </p>

        <Button onClick={() => router.back()} className=" mt-3 p-0">
          <ChevronLeft className="h-6 w-6" /> Go to Back
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">
      <div className="flex items-center space-x-4 mb-8">
        <Button variant="ghost" onClick={() => router.back()} className="h-10 w-10 p-0">
          <ChevronLeft className="h-6 w-6" />
        </Button>

        <div className="flex w-full items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 rounded-full bg-primary/30 border-2 border-primary flex items-center justify-center text-2xl font-bold text-primary">
              {program.title.charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="text-4xl font-bold">{program.title}</h1>
              <p className="text-md text-muted-foreground">
                by {program.companyName}
              </p>
            </div>
          </div>

          {/* Redirect to dedicated bug report form page */}
          <Button
            size="lg"
            className="bg-primary text-primary-foreground hover:bg-primary/90"
            onClick={() => router.push(`/hacker/program/${programId}/reportform`)}
          >
            <PlusCircle className="mr-2 h-5 w-5" />
            Submit Bug
          </Button>
        </div>
      </div>

      {/* Program Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* About Card */}
        <Card className="bg-card text-card-foreground border-border md:col-span-2">
          <CardHeader>
            <CardTitle className='text-xl'>About Program</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-foreground mb-4">{program.description}</p>
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Focus Areas:</p>
              <div className="flex flex-wrap gap-2">
                {program.focusAreas.map((area, index) => (
                  <span key={index} className="text-xs bg-primary/10 text-primary px-2 py-1 rounded">
                    {area}
                  </span>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Bug Bounty Summary */}
        <Card className="bg-card text-card-foreground border-border">
          <CardHeader>
            <CardTitle className='text-xl'>Bug Bounty Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center">
              <Link className="h-5 w-5 mr-3 text-chart-3" />
              <div>
                <p className="text-sm text-muted-foreground">Website</p>
                <a href={program.website} className="text-foreground hover:text-primary hover:underline font-semibold capitalize">{program.website}</a>
              </div>
            </div>
            <div className="flex items-center">
              <Award className="h-5 w-5 mr-3 text-chart-4" />
              <div>
                <p className="text-sm text-muted-foreground">Reward Range </p>
                <p className="text-foreground font-semibold">
                  {program.minRewardPoints.toLocaleString()} - {program.maxRewardPoints.toLocaleString()} Points
                </p>
              </div>
            </div>
            <div className="flex items-center">
              <Search className="h-5 w-5 mr-3 text-chart-2" />
              <div>
                <p className="text-sm text-muted-foreground">Avg Response Time</p>
                <p className="text-foreground font-semibold">{program.avgResponseTime} hours</p>
              </div>
            </div>

          </CardContent>
        </Card>

        {/* Scope Card */}
        <Card className="bg-card text-card-foreground border-border md:col-span-3">
          <CardHeader>
            <CardTitle className="flex text-xl items-center">
              Scope
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="list-disc list-inside space-y-1 text-foreground">
              {program.scope.map((domain, index) => (
                <li key={index}>{domain}</li>
              ))}
            </ul>
          </CardContent>
        </Card>

        {/* Rules Card */}
        <Card className="bg-card text-card-foreground border-border md:col-span-3">
          <CardHeader>
            <CardTitle className="flex text-xl items-center">
              Rules
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-foreground whitespace-pre-line text-sm">
              {program.rules}
            </div>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}
