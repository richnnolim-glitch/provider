import { UploadForm } from "@/components/upload-form";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function Upload() {
  const { toast } = useToast();

  const handleUpload = async (data: { provider: string; country: string; app: string; numbers: string[]; source: "system" | "user" }) => {
    try {
      const response = await apiRequest("POST", "/api/upload", data);
      const result = await response.json();

      toast({
        description: result.message || "Data uploaded successfully",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        description: "Failed to upload data to server",
      });
      throw error;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container max-w-5xl mx-auto px-4 py-4 flex items-center gap-4">
          <Link href="/">
            <Button variant="ghost" size="sm" data-testid="button-back">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
          </Link>
          <div>
            <h1 className="text-xl md:text-2xl font-semibold">Upload Data</h1>
            <p className="text-sm text-muted-foreground">
              Add phone numbers to your provider database
            </p>
          </div>
        </div>
      </header>
      <main className="container max-w-5xl mx-auto px-4 py-8">
        <UploadForm onUpload={handleUpload} />
      </main>
    </div>
  );
}
