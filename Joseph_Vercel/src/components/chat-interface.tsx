"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { generateModemRouterPrompt } from "@/ai/flows/generate-modem-router-prompt";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, Send, Terminal, Cpu, User } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useFirestore, useCollection } from "@/firebase";
import { 
  collection, 
  addDoc, 
  query, 
  orderBy, 
  serverTimestamp,
  doc,
  setDoc
} from "firebase/firestore";
import { cn } from "@/lib/utils";

interface Message {
  id?: string;
  role: 'user' | 'model';
  content: string;
  createdAt: any;
}

export function ChatInterface({ sessionId }: { sessionId: string }) {
  const [input, setInput] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const firestore = useFirestore();
  const scrollRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const messagesQuery = useMemo(() => {
    if (!sessionId) return null;
    return query(
      collection(firestore, "sessions", sessionId, "messages"),
      orderBy("createdAt", "asc")
    );
  }, [firestore, sessionId]);

  const { data: messages, loading: messagesLoading } = useCollection<Message>(messagesQuery);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  async function handleSendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || isGenerating) return;

    const userMessage = input;
    const currentMessages = messages || [];
    setInput("");
    setIsGenerating(true);

    try {
      // Salva messaggio utente
      await addDoc(collection(firestore, "sessions", sessionId, "messages"), {
        role: 'user',
        content: userMessage,
        createdAt: serverTimestamp(),
      });

      // Prepara history per AI
      const history = currentMessages.map(m => ({ role: m.role, content: m.content }));

      const { generatedResponse } = await generateModemRouterPrompt({
        newNeed: userMessage,
        history: history.slice(-10) // Ultime 10 battute per contesto
      });

      // Salva risposta AI
      await addDoc(collection(firestore, "sessions", sessionId, "messages"), {
        role: 'model',
        content: generatedResponse,
        createdAt: serverTimestamp(),
      });

      // Aggiorna titolo sessione se è il primo messaggio
      if (currentMessages.length === 0) {
        setDoc(doc(firestore, "sessions", sessionId), {
          title: userMessage.substring(0, 30) + (userMessage.length > 30 ? "..." : ""),
          updatedAt: serverTimestamp()
        }, { merge: true });
      }

    } catch (error) {
      toast({
        variant: "destructive",
        title: "Errore di Sistema",
        description: "Protocollo di comunicazione interrotto. Riprova.",
      });
    } finally {
      setIsGenerating(false);
    }
  }

  const allMessages = messages || [];

  return (
    <div className="flex flex-col h-[70vh] border border-foreground/20 bg-background overflow-hidden">
      <div className="flex-1 p-4 overflow-y-auto space-y-6">
        {messagesLoading && allMessages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center opacity-30 text-center space-y-4">
            <Loader2 className="w-8 h-8 animate-spin" />
            <p className="text-xs font-bold tracking-widest uppercase">Sincronizzazione messaggi...</p>
          </div>
        )}
        {!messagesLoading && allMessages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center opacity-30 text-center space-y-4">
            <Terminal className="w-12 h-12" />
            <p className="text-xs font-bold tracking-widest uppercase">Pronto per l'input tecnico...</p>
          </div>
        )}
        {allMessages.map((m, idx) => (
          <div key={m.id || idx} className={cn(
            "flex gap-4 max-w-[85%]",
            m.role === 'user' ? "ml-auto flex-row-reverse" : "mr-auto"
          )}>
            <div className={cn(
              "w-8 h-8 shrink-0 flex items-center justify-center border",
              m.role === 'user' ? "border-foreground bg-foreground text-background" : "border-foreground/20"
            )}>
              {m.role === 'user' ? <User className="w-4 h-4" /> : <Cpu className="w-4 h-4" />}
            </div>
            <div className={cn(
              "p-4 text-sm font-mono whitespace-pre-wrap leading-relaxed",
              m.role === 'user' ? "bg-foreground/5 border-r-2 border-foreground" : "bg-secondary/30 border-l-2 border-foreground"
            )}>
              {m.content}
            </div>
          </div>
        ))}
        {isGenerating && (
          <div className="flex gap-4 animate-pulse">
            <div className="w-8 h-8 border border-foreground/20 flex items-center justify-center">
              <Loader2 className="w-4 h-4 animate-spin" />
            </div>
            <div className="p-4 bg-secondary/30 border-l-2 border-foreground text-xs font-bold uppercase tracking-widest">
              Elaborazione in corso...
            </div>
          </div>
        )}
        <div ref={scrollRef} />
      </div>

      <form onSubmit={handleSendMessage} className="p-4 border-t border-foreground/10 bg-secondary/10 flex gap-2">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Digita comando o richiesta di supporto..."
          className="rounded-none border-foreground/20 focus-visible:ring-0 focus-visible:border-foreground"
          disabled={isGenerating}
        />
        <Button 
          type="submit" 
          disabled={isGenerating || !input.trim()}
          className="rounded-none bg-foreground text-background hover:bg-foreground/90 font-bold"
        >
          <Send className="w-4 h-4" />
        </Button>
      </form>
    </div>
  );
}
