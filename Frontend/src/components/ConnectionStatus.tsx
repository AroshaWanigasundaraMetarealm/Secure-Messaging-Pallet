import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Activity, Wifi, WifiOff, Database, Radio, Settings2 } from "lucide-react";
import { useBlockchain } from "@/contexts/BlockchainContext";
import { usePubnub } from "@/contexts/PubnubContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export function ConnectionStatus() {
  const { blockchainState, rpcEndpoint, setRpcEndpoint } = useBlockchain();
  const { isConnected: isPubNubConnected } = usePubnub();
  const [endpointDialogOpen, setEndpointDialogOpen] = useState(false);
  const [endpointValue, setEndpointValue] = useState(rpcEndpoint);

  useEffect(() => {
    if (endpointDialogOpen) {
      setEndpointValue(rpcEndpoint);
    }
  }, [endpointDialogOpen, rpcEndpoint]);

  const saveEndpoint = () => {
    const value = endpointValue.trim();
    if (value) {
      setRpcEndpoint(value);
    }
    setEndpointDialogOpen(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col gap-2 text-xs text-muted-foreground sm:flex-row sm:items-center sm:gap-4"
    >
      {/* Blockchain Connection Status */}
      <div className="flex items-center gap-1.5">
        {blockchainState.connecting ? (
          <>
            <div className="h-2 w-2 rounded-full bg-warning animate-pulse" />
            <span>Connecting...</span>
          </>
        ) : blockchainState.connected ? (
          <>
            <Wifi className="h-3 w-3 text-success" />
            <span className="text-success">Chain</span>
          </>
        ) : (
          <>
            <WifiOff className="h-3 w-3 text-destructive" />
            <span className="text-destructive">Disconnected</span>
          </>
        )}
      </div>

      {/* P2P Status */}
      <div className="flex items-center gap-1.5">
        <Radio className={`h-3 w-3 ${isPubNubConnected ? 'text-success' : 'text-muted-foreground'}`} />
        <span className={isPubNubConnected ? 'text-success' : ''}>
          {isPubNubConnected ? 'P2P' : 'Offline'}
        </span>
      </div>

      {/* Block Number */}
      {blockchainState.connected && (
        <div className="hidden sm:flex items-center gap-1.5">
          <Database className="h-3 w-3" />
          <span>#{blockchainState.blockNumber.toLocaleString()}</span>
        </div>
      )}

      {/* RPC Endpoint */}
      <div className="flex items-center gap-2">
        <Activity className="h-3 w-3" />
        <span className="hidden sm:inline font-mono truncate max-w-[180px]">
          {rpcEndpoint}
        </span>
        <Dialog open={endpointDialogOpen} onOpenChange={setEndpointDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <Settings2 className="h-4 w-4" />
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Node endpoint</DialogTitle>
              <DialogDescription>
                Enter the new node endpoint and save to reconnect.
              </DialogDescription>
            </DialogHeader>
            <Input
              value={endpointValue}
              onChange={(event) => setEndpointValue(event.target.value)}
              placeholder="ws:// or wss://"
              className="font-mono text-sm"
            />
            <DialogFooter>
              <Button variant="ghost" onClick={() => setEndpointDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={saveEndpoint}>Save & Reconnect</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </motion.div>
  );
}
