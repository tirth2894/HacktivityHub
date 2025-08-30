'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PlusCircle, Search, Code, Award, ChevronLeft } from 'lucide-react';
import { useRouter, useParams } from 'next/navigation';

const companies = [
  {
    id: '1',
    name: 'Google',
    industry: 'Technology',
    location: 'Mountain View, USA',
    description:
      'A global technology company specializing in internet-related services and products, including online advertising, search engine technology, and cloud computing.',
    programs: [
      { name: 'Google VRP', type: 'VRP' },
      { name: 'Google Cloud Program', type: 'VRP' },
    ],
    scope: ['google.com', 'youtube.com', 'android.com'],
    rewards: 'Up to $150,000',
  },
  {
    id: '2',
    name: 'Microsoft',
    industry: 'Technology',
    location: 'Redmond, USA',
    description:
      'A multinational technology corporation producing computer software, consumer electronics, personal computers, and related services.',
    programs: [
      { name: 'Microsoft Bug Bounty', type: 'VRP' },
      { name: 'Azure Bounty Program', type: 'VRP' },
    ],
    scope: ['microsoft.com', 'azure.com', 'bing.com'],
    rewards: 'Up to $250,000',
  },
];

export default function CompanyPage() {
  const router = useRouter();
  const params = useParams();
  const companyId = params?.companyId as string;
  const company = companies.find((c) => c.id === companyId);

  if (!company) {
    return (
      <div className="container mx-auto p-6 text-center">
        <h1 className="text-4xl font-bold">Company Not Found</h1>
        <p className="mt-2 text-lg text-muted-foreground">
          The company you are looking for does not exist.
        </p>

        <Button onClick={() => router.back()} className=" mt-3 p-0">
          <ChevronLeft className="h-6 w-6" />
          Go to Back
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
              {company.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="text-4xl font-bold">{company.name}</h1>
              <p className="text-md text-muted-foreground">
                {company.industry} • {company.location}
              </p>
            </div>
          </div>

          {/* Redirect to dedicated bug report form page */}
          <Button
            size="lg"
            className="bg-primary text-primary-foreground hover:bg-primary/90"
            onClick={() => router.push(`/hacker/companies/${companyId}/reportform`)}
          >
            <PlusCircle className="mr-2 h-5 w-5" />
            Submit Bug
          </Button>
        </div>
      </div>

      {/* Company Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* About Card */}
        <Card className="bg-card text-card-foreground border-border md:col-span-2">
          <CardHeader>
            <CardTitle>About</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-foreground">{company.description}</p>
          </CardContent>
        </Card>

        {/* Bug Bounty Summary */}
        <Card className="bg-card text-card-foreground border-border">
          <CardHeader>
            <CardTitle>Bug Bounty Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center">
              <Award className="h-5 w-5 mr-3 text-chart-4" />
              <div>
                <p className="text-sm text-muted-foreground">Rewards</p>
                <p className="text-foreground font-semibold">{company.rewards || 'N/A'}</p>
              </div>
            </div>
            <div className="flex items-center">
              <Search className="h-5 w-5 mr-3 text-chart-2" />
              <div>
                <p className="text-sm text-muted-foreground">Programs</p>
                {company.programs.map((prog, index) => (
                  <p key={index} className="text-foreground font-semibold">{prog.name}</p>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Scope Card */}
        <Card className="bg-card text-card-foreground border-border md:col-span-3">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Code className="h-5 w-5 mr-3" />
              Scope & Rules
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-2">In-scope domains:</p>
            <ul className="list-disc list-inside space-y-1 text-foreground">
              {company.scope.map((domain, index) => (
                <li key={index}>{domain}</li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
