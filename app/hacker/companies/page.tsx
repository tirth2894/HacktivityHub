'use client';

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';

// Sample data for companies
const companies = [
  { id: '1', name: 'Google', industry: 'Technology', location: 'Mountain View, USA', description: 'A global technology company specializing in internet-related services and products, including online advertising, search engine technology, and cloud computing.' },
  { id: '2', name: 'Microsoft', industry: 'Technology', location: 'Redmond, USA', description: 'A multinational technology corporation producing computer software, consumer electronics, personal computers, and related services.' },
  { id: '3', name: 'Netflix', industry: 'Media & Entertainment', location: 'Los Gatos, USA', description: 'A global streaming entertainment service offering a wide variety of TV shows, movies, documentaries, and more across many genres and languages.' },
  { id: '4', name: 'Apple', industry: 'Technology', location: 'Cupertino, USA', description: 'An American multinational technology company that designs, manufactures, and markets consumer electronics, software, and online services.' },
  { id: '5', name: 'Amazon', industry: 'E-commerce', location: 'Seattle, USA', description: 'An American multinational technology company focusing on e-commerce, cloud computing, digital streaming, and artificial intelligence.' },
  { id: '6', name: 'Meta', industry: 'Social Media', location: 'Menlo Park, USA', description: 'An American multinational technology conglomerate based in California. It is the parent organization of Facebook, Instagram, and WhatsApp.' },
  { id: '7', name: 'Tesla', industry: 'Automotive', location: 'Palo Alto, USA', description: 'An American electric vehicle and clean energy company based in California.' },
  { id: '8', name: 'Spotify', industry: 'Media & Entertainment', location: 'Stockholm, Sweden', description: 'A Swedish audio streaming and media services provider founded in 2006.' },
  { id: '9', name: 'Intel', industry: 'Technology', location: 'Santa Clara, USA', description: 'An American multinational corporation and technology company headquartered in Santa Clara, California.' },
  { id: '10', name: 'IBM', industry: 'Technology', location: 'Armonk, USA', description: 'An American multinational technology corporation headquartered in Armonk, New York, with operations in over 170 countries.' },
  { id: '11', name: 'Adobe', industry: 'Technology', location: 'San Jose, USA', description: 'An American multinational computer software company incorporated in Delaware and headquartered in San Jose, California.' },
  { id: '12', name: 'Uber', industry: 'Transportation', location: 'San Francisco, USA', description: 'An American mobility service provider that offers services including ride-hailing, food delivery, package delivery, and freight transportation.' },
  { id: '13', name: 'Airbnb', industry: 'Hospitality', location: 'San Francisco, USA', description: 'An American company that operates an online marketplace for lodging, primarily homestays for vacation rentals, and tourism activities.' },
  { id: '14', name: 'Slack', industry: 'Technology', location: 'San Francisco, USA', description: 'An American international software company and the creator of the business communication platform Slack.' },
  { id: '15', name: 'Nvidia', industry: 'Technology', location: 'Santa Clara, USA', description: 'An American multinational technology company incorporated in Delaware and based in Santa Clara, California.' },
];

// Number of companies to display per page
const ITEMS_PER_PAGE = 9;

export default function CompaniesPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);

  // Filter companies based on search term
  const filteredCompanies = companies.filter((company) =>
    company.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Calculate total pages and the slice of data for the current page
  const totalPages = Math.ceil(filteredCompanies.length / ITEMS_PER_PAGE);
  const startIndex = (page - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const currentCompanies = filteredCompanies.slice(startIndex, endIndex);

  return (
    <div className="container mx-auto max-w-7xl p-6">
      {/* Header and Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 space-y-4 sm:space-y-0">
        <h1 className="text-3xl text-primary font-bold">Companies</h1>
        <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
          <Input
            placeholder="Search for a company..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setPage(1); // Reset to page 1 on new search
            }}
            className="h-9 w-64"
          />
        </div>
      </div>

      {/* Companies Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {currentCompanies.length > 0 ? (
          currentCompanies.map((company) => (
            <Link href={`companies/${company.id}`} key={company.id}>
              <Card className="bg-card hover:text-primary text-card-foreground border-border transition-all cursor-pointer">
                <CardHeader className="flex flex-row items-center space-x-4 pb-2">
                  {/* Company Initial Placeholder */}
                  <div className="w-12 h-12 rounded-full bg-primary/30 border-2 border-primary flex items-center justify-center text-xl font-bold text-primary">
                    {company.name.charAt(0).toUpperCase()}
                  </div>
                  <CardTitle className="text-xl font-semibold">{company.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-sm text-muted-foreground mb-2">{company.industry} • {company.location}</div>
                  <p className="text-foreground mb-4 line-clamp-3">
                    {company.description}
                  </p>
                </CardContent>
              </Card>
            </Link>
          ))
        ) : (
          <div className="col-span-full text-center py-10 text-muted-foreground">
            No companies found matching your search.
          </div>
        )}
      </div>

      {/* Simple Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-4 pt-4">
          <Button
            variant="ghost"
            size="icon"
            disabled={page === 1}
            onClick={() => setPage((p) => p - 1)}
            className="h-8 w-8"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-sm text-muted-foreground">
            Page {page} of {totalPages}
          </span>
          <Button
            variant="ghost"
            size="icon"
            disabled={page === totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="h-8 w-8"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  );
}