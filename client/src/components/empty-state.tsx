import { Database } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface EmptyStateProps {
  title?: string;
  description?: string;
}

export function EmptyState({
  title = "No Selection",
  description = "Select a provider, country, and app from the sidebar to view phone numbers",
}: EmptyStateProps) {
  return (
    <Card className="border-dashed">
      <CardContent className="flex flex-col items-center justify-center py-16 px-4">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted mb-4">
          <Database className="h-10 w-10 text-muted-foreground" />
        </div>
        <h2 className="text-xl font-semibold mb-2" data-testid="text-empty-title">
          {title}
        </h2>
        <p className="text-sm text-muted-foreground text-center max-w-sm" data-testid="text-empty-description">
          {description}
        </p>
      </CardContent>
    </Card>
  );
}
