
"use client";

import { useState } from "react";
import { generateModemRouterPrompt } from "@/ai/flows/generate-modem-router-prompt";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Loader2, Copy, Check, Terminal, Wifi, ShieldAlert, Key, Globe } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const SUGGESTIONS = [
  { label: "Ottimizzazione WiFi Gaming", value: "ottimizzare il WiFi per il gaming competitivo", icon: Wifi },
  { label: "Rete Ospiti", value: "configurare una rete WiFi ospite sicura", icon: Globe },
  { label: "Port Forwarding", value: "aprire le porte per un server web (80, 443)", icon: Terminal },
  { label: "Sicurezza Firewall", value: "migliorare la sicurezza del firewall contro attacchi esterni", icon: ShieldAlert },
  { label: "Reset Password", value: "procedura di reset password amministratore", icon: Key },
];

export function ModemConfigForm() {
  const [need, setNeed] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  async function handleSubmit(e?: React.FormEvent) {
    if (e) e.preventDefault();
    if (!need.trim()) return;

    setLoading(true);
    setResult(null);
    try {
      const { generatedPrompt } = await generateModemRouterPrompt({ configurationNeed: need });
      setResult(generatedPrompt);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Errore",
        description: "Impossibile generare il prompt. Riprova più tardi.",
      });
    } finally {
      setLoading(false);
    }
  }

  const copyToClipboard = () => {
    if (!result) return;
    navigator.clipboard.writeText(result);
    setCopied(true);
    toast({
      title: "Copiato",
      description: "Il prompt è stato copiato negli appunti.",
    });
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-12">
      <section className="space-y-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="need" className="text-xs font-bold tracking-widest uppercase text-muted-foreground">
              Di cosa hai bisogno?
            </Label>
            <div className="flex gap-2">
              <Input
                id="need"
                placeholder="Es: Ottimizzazione WiFi per gaming, blocco porta 80..."
                value={need}
                onChange={(e) => setNeed(e.target.value)}
                className="rounded-none border-foreground focus-visible:ring-offset-0 focus-visible:ring-1 focus-visible:ring-foreground h-12 text-lg"
              />
              <Button 
                type="submit" 
                disabled={loading || !need.trim()}
                className="rounded-none px-8 h-12 bg-foreground text-background hover:bg-foreground/90 transition-all font-bold"
              >
                {loading ? <Loader2 className="animate-spin" /> : "GENERA"}
              </Button>
            </div>
          </div>
        </form>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2">
          {SUGGESTIONS.map((s) => (
            <button
              key={s.label}
              onClick={() => {
                setNeed(s.value);
                // Trigger generation if desired, or just set value
              }}
              className="flex flex-col items-center justify-center p-4 border border-foreground/10 hover:border-foreground hover:bg-foreground hover:text-background transition-all group"
            >
              <s.icon className="w-5 h-5 mb-2 opacity-50 group-hover:opacity-100" />
              <span className="text-[10px] font-bold uppercase tracking-tighter text-center">{s.label}</span>
            </button>
          ))}
        </div>
      </section>

      {loading && (
        <div className="flex flex-col items-center justify-center py-20 animate-pulse space-y-4">
          <Terminal className="w-12 h-12" />
          <p className="font-bold text-sm tracking-widest uppercase">Elaborazione parametri tecnici...</p>
        </div>
      )}

      {result && (
        <Card className="rounded-none border-foreground shadow-none bg-background animate-in fade-in slide-in-from-bottom-4 duration-500">
          <CardHeader className="border-b border-foreground/10 pb-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm tracking-widest">PROMPT GENERATO</CardTitle>
              <Button
                variant="outline"
                size="sm"
                className="rounded-none border-foreground hover:bg-foreground hover:text-background transition-all"
                onClick={copyToClipboard}
              >
                {copied ? <Check className="w-4 h-4 mr-2" /> : <Copy className="w-4 h-4 mr-2" />}
                {copied ? "COPIATO" : "COPIA"}
              </Button>
            </div>
            <CardDescription className="text-xs uppercase tracking-tight">
              Istruzioni dettagliate per la configurazione del tuo dispositivo.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="bg-secondary/50 p-6 font-mono text-sm leading-relaxed border-l-2 border-foreground whitespace-pre-wrap">
              {result}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
