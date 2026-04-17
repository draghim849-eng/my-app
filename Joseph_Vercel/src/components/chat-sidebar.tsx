"use client";

import { useMemo } from "react";
import { useFirestore, useCollection } from "@/firebase";
import { collection, query, orderBy, addDoc, serverTimestamp } from "firebase/firestore";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Plus, MessageSquare, History, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface Session {
  id: string;
  title: string;
  createdAt: any;
}

export function ChatSidebar({ 
  currentId, 
  onSelect 
}: { 
  currentId: string, 
  onSelect: (id: string) => void 
}) {
  const firestore = useFirestore();
  
  const sessionsQuery = useMemo(() => {
    return query(collection(firestore, "sessions"), orderBy("createdAt", "desc"));
  }, [firestore]);

  const { data: sessions, loading } = useCollection<Session>(sessionsQuery);

  async function createNewSession() {
    const docRef = await addDoc(collection(firestore, "sessions"), {
      title: "Nuova Sessione",
      createdAt: serverTimestamp(),
    });
    onSelect(docRef.id);
  }

  return (
    <div className="w-full sm:w-64 border border-foreground/10 flex flex-col h-full bg-secondary/5">
      <div className="p-4 border-b border-foreground/10">
        <Button 
          onClick={createNewSession}
          variant="outline" 
          className="w-full rounded-none border-foreground hover:bg-foreground hover:text-background font-bold tracking-tighter"
        >
          <Plus className="w-4 h-4 mr-2" /> NUOVA CHAT
        </Button>
      </div>
      
      <div className="p-2 px-4 text-[10px] font-bold tracking-widest text-muted-foreground uppercase mt-4 flex items-center">
        <History className="w-3 h-3 mr-2" /> Cronologia Memoria
      </div>

      <ScrollArea className="flex-1 p-2">
        <div className="space-y-1">
          {loading && (
            <div className="p-4 flex justify-center">
              <Loader2 className="w-4 h-4 animate-spin opacity-20" />
            </div>
          )}
          {(sessions || []).map((s) => (
            <button
              key={s.id}
              onClick={() => onSelect(s.id)}
              className={cn(
                "w-full text-left p-3 text-xs font-bold uppercase tracking-tight transition-all flex items-center gap-3 border",
                currentId === s.id 
                  ? "bg-foreground text-background border-foreground" 
                  : "border-transparent hover:border-foreground/20 hover:bg-foreground/5"
              )}
            >
              <MessageSquare className="w-4 h-4 shrink-0" />
              <span className="truncate">{s.title}</span>
            </button>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
