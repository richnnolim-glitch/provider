
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowLeft } from "lucide-react";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";

export default function ManageProviders() {
  const { toast } = useToast();
  const [provider, setProvider] = useState("");
  const [country, setCountry] = useState("");
  const [app, setApp] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!provider || !country || !app) {
      toast({
        variant: "destructive",
        description: "Please fill in all fields",
      });
      return;
    }

    try {
      const response = await fetch("/api/manage/add-combo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ provider, country, app, source: "user" }),
      });

      const result = await response.json();

      if (response.ok) {
        toast({
          description: result.message || "Combo added successfully",
        });
        setProvider("");
        setCountry("");
        setApp("");
      } else {
        toast({
          variant: "destructive",
          description: result.error || "Failed to add combo",
        });
      }
    } catch (error) {
      toast({
        variant: "destructive",
        description: "Failed to add combo",
      });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container max-w-5xl mx-auto px-4 py-4 flex items-center gap-4">
          <Link href="/">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
          </Link>
          <div>
            <h1 className="text-xl md:text-2xl font-semibold">Manage Providers</h1>
            <p className="text-sm text-muted-foreground">
              Add new provider, country, and app combinations
            </p>
          </div>
        </div>
      </header>
      <main className="container max-w-5xl mx-auto px-4 py-8">
        <Card>
          <CardHeader>
            <CardTitle>Add New Combo</CardTitle>
            <CardDescription>
              Create a new provider/country/app combination
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="provider">Provider</Label>
                <Input
                  id="provider"
                  value={provider}
                  onChange={(e) => setProvider(e.target.value)}
                  placeholder="e.g., Walkdrove"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="country">Country</Label>
                <Input
                  id="country"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  placeholder="e.g., Nigeria"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="app">App</Label>
                <Input
                  id="app"
                  value={app}
                  onChange={(e) => setApp(e.target.value)}
                  placeholder="e.g., WhatsApp"
                />
              </div>
              <Button type="submit" className="w-full">Add Combo</Button>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
