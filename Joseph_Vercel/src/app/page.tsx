
"use client";

import { useState } from "react";
import { ChatInterface } from "@/components/chat-interface";
import { ChatSidebar } from "@/components/chat-sidebar";
import { Terminal, Cpu, Network } from "lucide-react";

export default function Home() {
  const [selectedSession, setSelectedSession] = useState<string>("");

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Header */}
      <header className="border-b border-foreground/10 py-4 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="bg-foreground text-background p-1.5">
              <Network className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold tracking-tighter leading-none">
              Joseph's <br /> Imaginations
            </h1>
          </div>
          <div className="flex items-center gap-4 text-[10px] font-bold tracking-widest uppercase opacity-60">
            <span className="hidden sm:inline">Status: Online</span>
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col sm:flex-row max-w-7xl mx-auto w-full p-4 gap-6 overflow-hidden">
        {/* Memory Sidebar */}
        <ChatSidebar 
          currentId={selectedSession} 
          onSelect={setSelectedSession} 
        />

        {/* Chat Area */}
        <div className="flex-1 flex flex-col gap-6">
          {!selectedSession ? (
            <div className="flex-1 flex flex-col items-center justify-center border border-dashed border-foreground/20 p-12 text-center space-y-6">
              <div className="p-6 border border-foreground/10 bg-secondary/10">
                <Cpu className="w-16 h-16 opacity-20 mx-auto" />
              </div>
              <div className="space-y-2">
                <h2 className="text-2xl font-black uppercase tracking-tighter">Pronto all'Inizializzazione</h2>
                <p className="text-sm text-muted-foreground max-w-md uppercase tracking-tight">
                  Seleziona una sessione dalla memoria o creane una nuova per iniziare il supporto tecnico.
                </p>
              </div>
            </div>
          ) : (
            <>
              <div className="space-y-2">
                <div className="inline-block px-2 py-0.5 border border-foreground text-[10px] font-bold tracking-widest uppercase">
                  Session Node: {selectedSession.substring(0, 8)}
                </div>
                <h2 className="text-3xl font-black tracking-tighter uppercase leading-none">
                  Assistenza <span className="text-muted-foreground">Real-Time</span>
                </h2>
              </div>
              <ChatInterface sessionId={selectedSession} />
            </>
          )}
        </div>
      </main>

      {/* Footer Minimalista */}
      <footer className="border-t border-foreground/10 py-4 px-8 bg-secondary/5 text-[9px] font-bold tracking-[0.3em] uppercase opacity-40 text-center">
        Joseph's Imaginations System Memory v2.0.1 // encrypted-persistence-enabled
      </footer>
    </div>
  );
}
