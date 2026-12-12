import { useEffect, useState } from 'react';
import { FileText, Printer, Copy, Loader2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { toast } from '@/hooks/use-toast';

import { API_BASE, authHeaders } from '@/lib/auth';

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const TermoDialog = ({ sessionId, token, checkKey }: { sessionId: string; token: string; checkKey: number }) => {
  const [pronto, setPronto] = useState(false);
  const [faltando, setFaltando] = useState<string[]>([]);

  useEffect(() => {
    if (!sessionId) { setPronto(false); return; }
    let ativo = true;
    fetch(`${API_BASE}/api/chat/${encodeURIComponent(sessionId)}/prontidao`, { headers: authHeaders(token) })
      .then((r) => r.json())
      .then((d) => { if (ativo) { setPronto(!!d.pronto); setFaltando(d.faltando || []); } })
      .catch(() => { if (ativo) setPronto(false); });
    return () => { ativo = false; };
  }, [sessionId, token, checkKey]);

  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [termo, setTermo] = useState('');
  const [erro, setErro] = useState('');

  const gerar = async () => {
    setOpen(true);
    setLoading(true);
    setErro('');
    setTermo('');
    try {
      const res = await fetch(`${API_BASE}/api/chat/${encodeURIComponent(sessionId)}/termo`, { headers: authHeaders(token) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (Array.isArray(data.faltando)) setFaltando(data.faltando);
        throw new Error([data.error || 'Não foi possível gerar o documento.', ...(data.faltando || []).map((f: string) => `• ${f}`)].join('\n'));
      }
      setTermo(data.termo || '');
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não foi possível gerar o documento.');
    } finally {
      setLoading(false);
    }
  };

  const imprimir = () => {
    const w = window.open('', '_blank');
    if (!w) return;
    w.document.write(`<html><head><title>Termo de Mediação</title><style>
      body{font-family:Georgia,serif;font-size:16pt;line-height:1.7;max-width:780px;margin:40px auto;padding:0 24px;color:#111;white-space:pre-wrap}
      footer{margin-top:40px;font-size:9pt;color:#666}</style></head><body>${escapeHtml(termo)}
      <footer>Sessão: ${escapeHtml(sessionId)} — Gerado em ${new Date().toLocaleString('pt-BR')} pelo Mediador IA</footer>
      </body></html>`);
    w.document.close();
    w.focus();
    w.print();
  };

  const copiar = async () => {
    await navigator.clipboard.writeText(termo);
    toast({ title: 'Texto copiado' });
  };

  return (
    <>
      <div className="flex flex-col w-full">
        <Button
          onClick={gerar}
          disabled={!sessionId || !pronto}
          size="lg"
          className="w-full justify-start h-14 text-lg font-semibold gap-3"
          title={pronto ? 'Gerar o documento' : faltando.join(' • ') || 'Disponível após a coleta dos dados'}
        >
          <FileText className="w-6 h-6" /> Gerar proposta
        </Button>
        {!pronto && (
          <span className="text-sm text-muted-foreground mt-1">Disponível após a coleta dos dados</span>
        )}
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] flex flex-col">
          <DialogHeader>
            <DialogTitle className="text-2xl">Termo de Acordo / Ata de Mediação</DialogTitle>
            <DialogDescription className="text-base">Revise o documento antes de imprimir ou salvar em PDF.</DialogDescription>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto border border-border rounded-lg p-5 bg-background">
            {loading && (
              <div className="flex items-center gap-3 text-xl text-muted-foreground">
                <Loader2 className="w-6 h-6 animate-spin" /> Gerando documento...
              </div>
            )}
            {erro && <p className="text-xl text-destructive whitespace-pre-wrap">{erro}</p>}
            {termo && <div className="text-xl leading-relaxed whitespace-pre-wrap text-foreground">{termo}</div>}
          </div>
          <div className="flex flex-wrap gap-3 justify-end">
            <Button variant="outline" size="lg" onClick={copiar} disabled={!termo} className="text-lg gap-2">
              <Copy className="w-6 h-6" /> Copiar texto
            </Button>
            <Button size="lg" onClick={imprimir} disabled={!termo} className="text-lg gap-2">
              <Printer className="w-6 h-6" /> Imprimir / Salvar PDF
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default TermoDialog;
