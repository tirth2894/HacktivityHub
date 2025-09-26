'use client';

import { useState } from 'react';
import { useRouter, useParams, useSearchParams  } from 'next/navigation';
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
}

// Error type
interface FormErrors {
  title: string;
  severity: string;
  bugType: string;
  description: string;
  reproSteps: string;
  affectedUrls: string;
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
  });

  const [errors, setErrors] = useState<FormErrors>({
    title: '',
    severity: '',
    bugType: '',
    description: '',
    reproSteps: '',
    affectedUrls: '',
  });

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

  const validate = () => {
    const newErrors: FormErrors = {
      title: '',
      severity: '',
      bugType: '',
      description: '',
      reproSteps: '',
      affectedUrls: '',
    };
    let isValid = true;

    if (!formData.title) {
      newErrors.title = 'Bug title is required.';
      isValid = false;
    }
    if (!formData.severity) {
      newErrors.severity = 'Please select a severity level.';
      isValid = false;
    }
    if (!formData.bugType) {
      newErrors.bugType = 'Please select a bug type.';
      isValid = false;
    }
    if (formData.description.length < 10) {
      newErrors.description = 'Description must be at least 10 characters.';
      isValid = false;
    }
    if (formData.reproSteps.length < 10) {
      newErrors.reproSteps = 'Steps to reproduce are required.';
      isValid = false;
    }
    if (!formData.affectedUrls || !isValidUrl(formData.affectedUrls)) {
      newErrors.affectedUrls = 'A valid URL is required.';
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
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

  if (!validate()) {
    console.log('Form has validation errors.');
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
      const errorData = await response.json();
      alert('Error submitting bug report: ' + (errorData.message || 'Unknown error'));
      return;
    }

    router.push(`/hacker/program/${programId}`);

  } catch (error) {
    console.error('Submission error:', error);
    alert('An error occurred while submitting the bug report.');
  }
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
              {errors.title && <p className="text-red-500 text-sm">{errors.title}</p>}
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
                {errors.severity && <p className="text-red-500 text-sm">{errors.severity}</p>}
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
                {errors.bugType && <p className="text-red-500 text-sm">{errors.bugType}</p>}
              </div>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description">Detailed Description</Label>
              <Textarea id="description" rows={5} placeholder="Description" value={formData.description} onChange={handleChange} required />
              {errors.description && <p className="text-red-500 text-sm">{errors.description}</p>}
            </div>

            {/* Steps to Reproduce */}
            <div className="space-y-2">
              <Label htmlFor="reproSteps">Steps to Reproduce</Label>
              <Textarea id="reproSteps" rows={4} placeholder='Steps to Reproduce' value={formData.reproSteps} onChange={handleChange} required />
              {errors.reproSteps && <p className="text-red-500 text-sm">{errors.reproSteps}</p>}
            </div>

            {/* Affected URLs */}
            <div className="space-y-2">
              <Label htmlFor="affectedUrls">Affected URLs or Endpoints</Label>
              <Textarea id="affectedUrls" rows={2} placeholder='https://google.com' value={formData.affectedUrls} onChange={handleChange} required />
              {errors.affectedUrls && <p className="text-red-500 text-sm">{errors.affectedUrls}</p>}
            </div>

            {/* Evidence */}
            <div className="space-y-2">
              <Label htmlFor="evidence">Evidence (Screenshots or Videos)</Label>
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

            {/* Buttons */}
            <div className="flex justify-end space-x-2">
              <Button variant="outline" type="button" onClick={() => router.back()}>Cancel</Button>
              <Button type="submit">Submit</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
