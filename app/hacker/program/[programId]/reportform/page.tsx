'use client';

import { useState } from 'react';
import { useRouter, useParams, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ChevronLeft } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

// Sample companies


// Form data type
interface FormData {
  title: string;
  severity: string;
  bugType: string;
  description: string;
  reproSteps: string;
  affectedUrls: string;
  evidence: File[]; // Multiple files
  collaborators: string[];
}



export default function ReportBugPage() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const programId = params?.programId as string;
  const companyId = searchParams.get("companyId");
  const companyName = searchParams.get("companyName");
  const [formData, setFormData] = useState<FormData>({
    title: '',
    severity: '',
    bugType: '',
    description: '',
    reproSteps: '1. \n2. \n3. ',
    affectedUrls: '',
    evidence: [],
    collaborators: [],
  });

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [collaboratorInput, setCollaboratorInput] = useState('');


  if (!companyId) {
    return (
      <div className="container mx-auto p-6 text-center">
        <h1 className="text-4xl font-bold">Company Not Found</h1>
        <p className="mt-2 text-lg text-muted-foreground">
          The company you are looking for does not exist.
        </p>
      </div>
    );
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target;
    setFormData(prev => ({ ...prev, [id]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    setFormData(prev => ({ ...prev, evidence: files }));
  };

  const handleSelectChange = (field: 'severity' | 'bugType', value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };


  const isValidUrl = (url: string) => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError(null);
    setSubmitting(true);
    // if (!validate()) {
    //    setSubmitting(false);
    //   console.log('Form has validation errors.');
    //   return;
    // }
    if (!isValidUrl(formData.affectedUrls)) {
      setSubmitError('Please enter a valid URL.');
      setSubmitting(false);
      return;
    }
    try {
      const formPayload = new FormData();

      // 👇 Add all your text fields as a single JSON string
      const reportJson = JSON.stringify({
        programId,
        companyId,
        companyName,
        title: formData.title,
        severity: formData.severity,
        bugType: formData.bugType,
        description: formData.description,
        stepsToReproduce: formData.reproSteps,
        affectedEndpoints: formData.affectedUrls,
        collaborators: formData.collaborators,
        isPublic: false,
      });

      formPayload.append('report', reportJson); // 👈 JSON inside form

      // 👇 Add evidence files
      formData.evidence.forEach((file) => {
        formPayload.append('evidence', file);
      });

      const response = await fetch('/api/report/createReport/', {
        method: 'POST',
        body: formPayload, // ✅ use FormData, don't stringify
      });

      if (!response.ok) {
        let errorMessage = 'Failed to submit report. Please try again.';

        try {
          const errorData = await response.json();
          if (errorData?.message) {
            errorMessage = errorData.message;
          }
        } catch (err) {
          console.log("Error parsing error response:", err);
        }

        setSubmitError(errorMessage);
        return;
      }

      setFormData({
        title: '',
        severity: '',
        bugType: '',
        description: '',
        reproSteps: '1. \n2. \n3. ',
        affectedUrls: '',
        evidence: [],
        collaborators: [],
      });


      router.push(`/hacker/activity`);

    } catch (error) {
      console.log('Submission error:', error);
      setSubmitError('An unexpected error occurred. Please try again.');
    } finally {
      setSubmitting(false); // 🔓 re-enable button
    }
  };
  const handleAddCollaborator = () => {
    const username = collaboratorInput.trim().toLowerCase();

    if (!username) return;

    if (formData.collaborators.includes(username)) {
      setCollaboratorInput('');
      return;
    }

    setFormData(prev => ({
      ...prev,
      collaborators: [...prev.collaborators, username],
    }));

    setCollaboratorInput('');
  };

  const handleRemoveCollaborator = (username: string) => {
    setFormData(prev => ({
      ...prev,
      collaborators: prev.collaborators.filter(u => u !== username),
    }));
  };



  return (
    <div className="container mx-auto p-6 max-w-5xl">
      <div className="flex items-center space-x-4 mb-8">
        <Button variant="ghost" onClick={() => router.back()}>
          <ChevronLeft className="h-10 w-10" />
        </Button>
        <h1 className="text-4xl font-bold ">Submit a Bug Report for <span className='text-primary'>{companyName}</span></h1>
      </div>

      <Card className="bg-card text-card-foreground border-border">
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Bug Title */}
            <div className="space-y-2">
              <Label htmlFor="title">Bug Title</Label>
              <Input id="title" placeholder="Bug title" value={formData.title} onChange={handleChange} required />
            </div>

            {/* Severity & Bug Type */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="severity">Severity</Label>
                <Select onValueChange={v => handleSelectChange('severity', v)} value={formData.severity} required>
                  <SelectTrigger><SelectValue placeholder="Select severity" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="critical">Critical</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="bugType">Bug Type</Label>
                <Select onValueChange={v => handleSelectChange('bugType', v)} value={formData.bugType} required>
                  <SelectTrigger><SelectValue placeholder="Select bug type" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="XSS">XSS</SelectItem>
                    <SelectItem value="SQLi">SQL Injection</SelectItem>
                    <SelectItem value="CSRF">CSRF</SelectItem>
                    <SelectItem value="Info Disclosure">Information Disclosure</SelectItem>
                    <SelectItem value="IDOR">IDOR</SelectItem>
                    <SelectItem value="SSRF">SSRF</SelectItem>
                    <SelectItem value="Open Redirect">Open Redirect</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description">Detailed Description</Label>
              <Textarea id="description" rows={5} placeholder="Description" value={formData.description} onChange={handleChange} required />
            </div>

            {/* Steps to Reproduce */}
            <div className="space-y-2">
              <Label htmlFor="reproSteps">Steps to Reproduce</Label>
              <Textarea id="reproSteps" rows={4} placeholder='Steps to Reproduce' value={formData.reproSteps} onChange={handleChange} required />
            </div>

            {/* Affected URLs */}
            <div className="space-y-2">
              <Label htmlFor="affectedUrls">Affected URLs or Endpoints</Label>
              <Textarea id="affectedUrls" rows={2} placeholder='https://google.com' value={formData.affectedUrls} onChange={handleChange} required />
            </div>

            {/* Collaborators */}
            <div className="space-y-2">
              <Label>Add Collaborator (by Username)</Label>

              <div className="flex gap-2">
                <Input
                  placeholder="Enter username"
                  value={collaboratorInput}
                  onChange={(e) => setCollaboratorInput(e.target.value)}
                />
                <Button
                  type="button"
                  variant="secondary"
                  onClick={handleAddCollaborator}
                >
                  Add
                </Button>
              </div>

              {/* Display Added Collaborators */}
              {formData.collaborators.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {formData.collaborators.map((user) => (
                    <div
                      key={user}
                      className="flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm"
                    >
                      {user}
                      <button
                        type="button"
                        onClick={() => handleRemoveCollaborator(user)}
                        className="text-xs hover:text-destructive"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            {/* Evidence */}
            <div className="space-y-2">
              <Label htmlFor="evidence">Evidence (Screenshots or Videos less than 10MB)</Label>
              <Input
                id="evidence"
                type="file"
                accept="image/*,video/*"
                multiple
                onChange={handleFileChange}
              />
              {formData.evidence.length > 0 && (
                <p className="text-sm text-muted-foreground">{formData.evidence.length} file(s) selected</p>
              )}
            </div>
            {submitError && (
              <p className="text-red-600 text-sm font-medium">
                {submitError}
              </p>
            )}

            {/* Buttons */}
            <div className="flex justify-end space-x-2">
              <Button variant="outline" type="button" onClick={() => router.back()}>Cancel</Button>
              <Button type="submit" disabled={submitting}>  {submitting ? 'Submitting...' : 'Submit'}</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
