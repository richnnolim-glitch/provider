import { ConnectionStatus } from "../connection-status";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export default function ConnectionStatusExample() {
  const [isConnected, setIsConnected] = useState(true);

  return (
    <div className="p-8 flex flex-col items-center gap-4">
      <ConnectionStatus isConnected={isConnected} />
      <Button onClick={() => setIsConnected(!isConnected)} size="sm">
        Toggle Connection
      </Button>
    </div>
  );
}
