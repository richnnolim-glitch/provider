import { Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

interface NumbersListProps {
  provider: string;
  country: string;
  app: string;
  numbers: string[];
}

export function NumbersList({ provider, country, app, numbers }: NumbersListProps) {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const { toast } = useToast();

  const copyToClipboard = async (number: string, index: number) => {
    try {
      await navigator.clipboard.writeText(number);
      setCopiedIndex(index);
      toast({
        description: "Number copied to clipboard",
      });
      setTimeout(() => setCopiedIndex(null), 2000);
    } catch (err) {
      toast({
        variant: "destructive",
        description: "Failed to copy number",
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl md:text-3xl font-semibold" data-testid="text-page-title">
            {app}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {provider} • {country}
          </p>
        </div>
        <Badge variant="secondary" data-testid="badge-count">
          {numbers.length} {numbers.length === 1 ? "number" : "numbers"}
        </Badge>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Phone Numbers</CardTitle>
          <CardDescription>
            Click the copy button to copy a number to your clipboard
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {numbers.map((number, index) => (
              <div
                key={index}
                className="flex items-center justify-between gap-4 p-3 rounded-md bg-muted/50 hover-elevate"
                data-testid={`row-number-${index}`}
              >
                <span className="font-mono text-sm md:text-base" data-testid={`text-number-${index}`}>
                  {number}
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => copyToClipboard(number, index)}
                  data-testid={`button-copy-${index}`}
                >
                  {copiedIndex === index ? (
                    <Check className="h-4 w-4 text-chart-2" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                  <span className="sr-only">Copy number</span>
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
