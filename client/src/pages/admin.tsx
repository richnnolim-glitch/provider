
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, Trash2, Database } from "lucide-react";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function Admin() {
  const { toast } = useToast();
  const [provider, setProvider] = useState("");
  const [country, setCountry] = useState("");
  const [app, setApp] = useState("");
  const [mergeTime, setMergeTime] = useState("24");

  useEffect(() => {
    fetchConfig();
  }, []);

  const fetchConfig = async () => {
    try {
      const response = await fetch("/api/admin/config");
      const data = await response.json();
      setMergeTime(String(data.mergeTimeHours || 24));
    } catch (error) {
      console.error("Failed to fetch config:", error);
    }
  };

  const handleAddCombo = async (e: React.FormEvent) => {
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
        body: JSON.stringify({ provider, country, app, source: "system" }),
      });

      const result = await response.json();

      if (response.ok) {
        toast({
          description: result.message || "System combo added successfully",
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

  const handleUpdateMergeTime = async () => {
    try {
      const response = await fetch("/api/admin/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mergeTimeHours: parseInt(mergeTime) }),
      });

      const result = await response.json();

      if (response.ok) {
        toast({
          description: "Merge time updated successfully",
        });
      } else {
        toast({
          variant: "destructive",
          description: result.error || "Failed to update merge time",
        });
      }
    } catch (error) {
      toast({
        variant: "destructive",
        description: "Failed to update merge time",
      });
    }
  };

  const handleMergeAll = async () => {
    try {
      const response = await fetch("/api/admin/merge-all", {
        method: "POST",
      });

      const result = await response.json();

      if (response.ok) {
        toast({
          description: result.message || "All temporary data merged successfully",
        });
      } else {
        toast({
          variant: "destructive",
          description: result.error || "Failed to merge data",
        });
      }
    } catch (error) {
      toast({
        variant: "destructive",
        description: "Failed to merge data",
      });
    }
  };

  const handleDeleteAll = async () => {
    try {
      const response = await fetch("/api/admin/delete-all", {
        method: "DELETE",
      });

      const result = await response.json();

      if (response.ok) {
        toast({
          description: "All databases deleted successfully",
        });
      } else {
        toast({
          variant: "destructive",
          description: result.error || "Failed to delete databases",
        });
      }
    } catch (error) {
      toast({
        variant: "destructive",
        description: "Failed to delete databases",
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
            <h1 className="text-xl md:text-2xl font-semibold">Admin Panel</h1>
            <p className="text-sm text-muted-foreground">
              System configuration and management
            </p>
          </div>
        </div>
      </header>
      <main className="container max-w-5xl mx-auto px-4 py-8 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Add System Combo</CardTitle>
            <CardDescription>
              Add provider/country/app combo to system database
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAddCombo} className="space-y-4">
              <div className="grid gap-4 md:grid-cols-3">
                <div className="space-y-2">
                  <Label htmlFor="admin-provider">Provider</Label>
                  <Input
                    id="admin-provider"
                    value={provider}
                    onChange={(e) => setProvider(e.target.value)}
                    placeholder="e.g., Walkdrove"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="admin-country">Country</Label>
                  <Input
                    id="admin-country"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    placeholder="e.g., Nigeria"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="admin-app">App</Label>
                  <Input
                    id="admin-app"
                    value={app}
                    onChange={(e) => setApp(e.target.value)}
                    placeholder="e.g., WhatsApp"
                  />
                </div>
              </div>
              <Button type="submit" className="w-full">Add System Combo</Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>System Settings</CardTitle>
            <CardDescription>
              Configure merge time and system operations
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="merge-time">Merge Time (hours)</Label>
              <div className="flex gap-2">
                <Input
                  id="merge-time"
                  type="number"
                  value={mergeTime}
                  onChange={(e) => setMergeTime(e.target.value)}
                  placeholder="24"
                  min="1"
                />
                <Button onClick={handleUpdateMergeTime}>Update</Button>
              </div>
            </div>

            <div className="pt-4 space-y-2">
              <Button onClick={handleMergeAll} className="w-full" variant="secondary">
                <Database className="h-4 w-4 mr-2" />
                Merge All Temporary Data Now
              </Button>

              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" className="w-full">
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete All Databases (Killswitch)
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This action cannot be undone. This will permanently delete all databases
                      including main and temporary data.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDeleteAll} className="bg-destructive text-destructive-foreground">
                      Delete Everything
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
