
import { useState, useEffect } from "react";
import { Upload, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { queryClient } from "@/lib/queryClient";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useQuery } from "@tanstack/react-query";
import { type ProviderStructure } from "@shared/schema";

interface UploadFormProps {
  onUpload?: (data: { provider: string; country: string; app: string; numbers: string[]; source: "system" | "user" }) => void;
}

export function UploadForm({ onUpload }: UploadFormProps) {
  const [source, setSource] = useState<"system" | "user">("user");
  const [provider, setProvider] = useState("");
  const [country, setCountry] = useState("");
  const [app, setApp] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [numbers, setNumbers] = useState<string[]>([]);
  const [manualNumber, setManualNumber] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const { toast } = useToast();

  // Fetch structure by source from API
  const { data: structureBySource } = useQuery<{ system: ProviderStructure; user: ProviderStructure }>({
    queryKey: ["/api/structure/by-source"],
  });

  // Get the structure based on selected source
  const structure = source === "system" ? (structureBySource?.system || {}) : (structureBySource?.user || {});

  // Get available countries based on selected provider
  const availableCountries = provider && structure[provider] ? Object.keys(structure[provider]) : [];
  
  // Get available apps based on selected provider and country
  const availableApps = provider && country && structure[provider]?.[country] ? structure[provider][country] : [];

  // Reset dependent fields when source changes
  useEffect(() => {
    setProvider("");
    setCountry("");
    setApp("");
  }, [source]);

  // Reset dependent fields when provider changes
  useEffect(() => {
    setCountry("");
    setApp("");
  }, [provider]);

  // Reset app when country changes
  useEffect(() => {
    setApp("");
  }, [country]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    if (!selectedFile.name.endsWith('.txt')) {
      toast({
        variant: "destructive",
        description: "Please upload a TXT file",
      });
      return;
    }

    setFile(selectedFile);

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;
        const lines = content.split('\n').map(line => line.trim()).filter(line => line.length > 0);
        
        if (lines.length > 0) {
          setNumbers(lines);
          toast({
            description: `Loaded ${lines.length} numbers from file`,
          });
        } else {
          throw new Error("File is empty");
        }
      } catch (error) {
        toast({
          variant: "destructive",
          description: "Invalid TXT file. Each line should contain one phone number.",
        });
        setFile(null);
      }
    };
    reader.readAsText(selectedFile);
  };

  const handleAddNumber = () => {
    if (!manualNumber.trim()) return;
    
    setNumbers([...numbers, manualNumber.trim()]);
    setManualNumber("");
    toast({
      description: "Number added",
    });
  };

  const handleRemoveNumber = (index: number) => {
    setNumbers(numbers.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!provider.trim() || !country.trim() || !app.trim()) {
      toast({
        variant: "destructive",
        description: "Please fill in all fields",
      });
      return;
    }

    if (numbers.length === 0) {
      toast({
        variant: "destructive",
        description: "Please add at least one number",
      });
      return;
    }

    setIsUploading(true);

    try {
      const response = await fetch("/api/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider: provider.trim(),
          country: country.trim(),
          app: app.trim(),
          numbers,
          source,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Upload failed");
      }

      await onUpload?.({
        provider: provider.trim(),
        country: country.trim(),
        app: app.trim(),
        numbers,
        source,
      });

      // Invalidate queries to refresh data
      queryClient.invalidateQueries({ queryKey: ["/api/structure"] });
      queryClient.invalidateQueries({ queryKey: ["/api/structure/by-source"] });
      queryClient.invalidateQueries({ queryKey: ["/api/data"] });

      toast({
        description: `Added ${result.newCount} new numbers to ${source} provider. ${result.duplicateCount} duplicates ignored.`,
      });

      setProvider("");
      setCountry("");
      setApp("");
      setFile(null);
      setNumbers([]);
    } catch (error) {
      toast({
        variant: "destructive",
        description: error instanceof Error ? error.message : "Failed to upload data",
      });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Provider Information</CardTitle>
          <CardDescription>
            Specify where this data should be stored
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="source">Source Type</Label>
            <Select value={source} onValueChange={(value: "system" | "user") => setSource(value)}>
              <SelectTrigger id="source" data-testid="select-source">
                <SelectValue placeholder="Select source" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="system">System</SelectItem>
                <SelectItem value="user">User</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              System providers are managed centrally, User providers are custom additions
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="provider">Provider</Label>
              <Select value={provider} onValueChange={setProvider}>
                <SelectTrigger id="provider" data-testid="select-provider">
                  <SelectValue placeholder="Select provider" />
                </SelectTrigger>
                <SelectContent>
                  {Object.keys(structure).map((prov) => (
                    <SelectItem key={prov} value={prov}>
                      {prov}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="country">Country</Label>
              <Select value={country} onValueChange={setCountry} disabled={!provider}>
                <SelectTrigger id="country" data-testid="select-country">
                  <SelectValue placeholder="Select country" />
                </SelectTrigger>
                <SelectContent>
                  {availableCountries.map((ctry) => (
                    <SelectItem key={ctry} value={ctry}>
                      {ctry}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="app">Application</Label>
              <Select value={app} onValueChange={setApp} disabled={!country}>
                <SelectTrigger id="app" data-testid="select-app">
                  <SelectValue placeholder="Select app" />
                </SelectTrigger>
                <SelectContent>
                  {availableApps.map((application) => (
                    <SelectItem key={application} value={application}>
                      {application}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Phone Numbers</CardTitle>
          <CardDescription>
            Upload a TXT file or add numbers manually
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="file-upload">Upload TXT File</Label>
            <div className="flex items-center gap-2">
              <Input
                id="file-upload"
                type="file"
                accept=".txt"
                onChange={handleFileChange}
                data-testid="input-file-upload"
              />
              {file && (
                <Badge variant="secondary" data-testid="badge-file-name">
                  {file.name}
                </Badge>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              Expected format: One phone number per line
            </p>
          </div>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-2 text-muted-foreground">Or add manually</span>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="manual-number">Add Number</Label>
            <div className="flex gap-2">
              <Input
                id="manual-number"
                placeholder="e.g. 08012345678"
                value={manualNumber}
                onChange={(e) => setManualNumber(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddNumber();
                  }
                }}
                data-testid="input-manual-number"
              />
              <Button
                type="button"
                variant="secondary"
                onClick={handleAddNumber}
                data-testid="button-add-number"
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {numbers.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Numbers ({numbers.length})</Label>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setNumbers([])}
                  data-testid="button-clear-all"
                >
                  Clear All
                </Button>
              </div>
              <div className="max-h-60 overflow-y-auto space-y-1 p-3 rounded-md bg-muted/50">
                {numbers.map((number, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between gap-2 p-2 rounded-md bg-background"
                    data-testid={`row-number-${index}`}
                  >
                    <span className="font-mono text-sm" data-testid={`text-number-${index}`}>
                      {number}
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveNumber(index)}
                      data-testid={`button-remove-${index}`}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Button
        type="submit"
        className="w-full"
        disabled={isUploading}
        data-testid="button-submit-upload"
      >
        {isUploading ? (
          <>Uploading...</>
        ) : (
          <>
            <Upload className="h-4 w-4 mr-2" />
            Upload Data
          </>
        )}
      </Button>
    </form>
  );
}
