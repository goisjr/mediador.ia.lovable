import React, { useState, useRef, useEffect } from 'react';
import { Scale, Info, Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Link } from 'react-router-dom';
import ChatBubble, { ChatMessage } from '@/components/chat/ChatBubble';
import ChatInput from '@/components/chat/ChatInput';
import TermoDialog from '@/components/chat/TermoDialog';
import { API_BASE, authHeaders, lerSessao, salvarSessao, limparSessao, type Sessao } from '@/lib/auth';
import { anoValido, ehMaiorDeIdade } from '@/lib/idade';

const msg = (role: ChatMessage['role'], content: string): ChatMessage => ({
  id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
  role,
  content,
});

const INITIAL_MESSAGE: ChatMessage = msg(
  'assistant',
  'Olá! Sou o Mediador.ia, seu assistente para pré-mediação e resolução de conflitos online. Para começarmos, digite o seu email cadastrado ou o que pretende cadastrar.',
);

const MSG_MENOR =
  'Ola, verificamos que você é menor de 18 anos, como o sistema se destina a mediação de direitos disponíveis por enquanto limitamos os acesso a maiores de idade, obrigado por usar';

type Etapa = 'email' | 'nome' | 'nascimento' | 'telefone' | 'aguardando' | 'bloqueado' | 'chat';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const Index = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [loading, setLoading] = useState(false);
  const [etapa, setEtapa] = useState<Etapa>('email');
  const [sessao, setSessao] = useState<Sessao | null>(null);
  const cadastro = useRef({ email: '', nome: '', nascimento: 0, telefone: '' });
  const bottomRef = useRef<HTMLDivElement>(null);
  const sessionId = sessao?.email ?? '';

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const add = (...m: ChatMessage[]) => setMessages((prev) => [...prev, ...m]);

  const abrirChat = async (s: Sessao) => {
    const res = await fetch(`${API_BASE}/api/chat/${encodeURIComponent(s.email)}`, { headers: authHeaders(s.token) });
    if (res.status === 401) throw new Error('nao-autorizado');
    const data = await res.json();
    setSessao(s);
    setEtapa('chat');
    if (data.mensagens && data.mensagens.length > 0) {
      setMessages(data.mensagens);
    } else {
      setMessages([msg('assistant', `Bem-vindo(a)${data.nome ? ', ' + data.nome : ''}! Seu acesso foi confirmado. Por favor, descreva com detalhes o conflito que você gostaria de mediar hoje.`)]);
    }
  };

  // Ao abrir: confirma o link do email (?token=) ou retoma a sessão salva
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const linkToken = params.get('token');
    (async () => {
      setLoading(true);
      try {
        if (linkToken) {
          window.history.replaceState({}, '', window.location.pathname);
          const res = await fetch(`${API_BASE}/api/auth/verificar`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ token: linkToken }),
          });
          const data = await res.json();
          if (!res.ok) {
            add(msg('assistant', data.error || 'Este link de acesso é inválido ou expirou. Digite seu email para receber um novo link.'));
            return;
          }
          const s = { email: data.email, token: data.sessaoToken };
          salvarSessao(s);
          await abrirChat(s);
          return;
        }
        const salva = lerSessao();
        if (salva) await abrirChat(salva);
      } catch {
        limparSessao();
      } finally {
        setLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const enviarLink = async (email: string) => {
    const res = await fetch(`${API_BASE}/api/auth/enviar-link`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Não foi possível enviar o email.');
    setEtapa('aguardando');
    add(msg('assistant', `Enviamos um link de acesso para ${email}. Abra o seu email e clique no link para continuar o atendimento. Se não encontrar, olhe também na caixa de spam. Você já pode fechar esta janela.`));
  };

  const finalizarCadastro = async () => {
    const c = cadastro.current;
    const res = await fetch(`${API_BASE}/api/auth/cadastro`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(c),
    });
    const data = await res.json().catch(() => ({}));
    if (res.status === 403) { setEtapa('bloqueado'); add(msg('assistant', MSG_MENOR)); return; }
    if (!res.ok) throw new Error(data.error || 'Não foi possível concluir o cadastro.');
    await enviarLink(c.email);
  };

  const handleSend = async (text: string) => {
    const t = text.trim();
    if (etapa === 'aguardando' || etapa === 'bloqueado') return;

    if (etapa !== 'chat') {
      add(msg('user', t));
      setLoading(true);
      try {
        if (etapa === 'email') {
          const email = t.toLowerCase();
          if (!EMAIL_RE.test(email)) { add(msg('assistant', 'Esse email não parece válido. Digite novamente, por exemplo: maria@gmail.com')); return; }
          cadastro.current.email = email;
          const res = await fetch(`${API_BASE}/api/auth/verificar-email`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email }),
          });
          const data = await res.json();
          if (data.cadastrado) await enviarLink(email);
          else {
            setEtapa('nome');
            add(msg('assistant', 'Obrigado por usar o mediador.ia.br, para continuar o seu atendimento precisamos de mais alguns dados.'), msg('assistant', 'Qual o seu nome completo?'));
          }
        } else if (etapa === 'nome') {
          if (t.length < 3) { add(msg('assistant', 'Por favor, digite o seu nome completo.')); return; }
          cadastro.current.nome = t;
          setEtapa('nascimento');
          add(msg('assistant', 'Qual o ano do seu nascimento? (exemplo: 1985)'));
        } else if (etapa === 'nascimento') {
          const ano = parseInt(t.replace(/\D/g, ''), 10);
          if (!anoValido(ano)) { add(msg('assistant', 'Não entendi o ano. Digite apenas os 4 números do ano em que você nasceu, por exemplo: 1985')); return; }
          cadastro.current.nascimento = ano;
          if (!ehMaiorDeIdade(ano)) { setEtapa('bloqueado'); add(msg('assistant', MSG_MENOR)); return; }
          setEtapa('telefone');
          add(msg('assistant', 'Qual o seu telefone ou WhatsApp? Este dado é opcional: se não quiser informar, digite "pular".'));
        } else if (etapa === 'telefone') {
          cadastro.current.telefone = /^(pular|não|nao|n)$/i.test(t) ? '' : t;
          await finalizarCadastro();
        }
      } catch (e) {
        add(msg('assistant', e instanceof Error && e.message ? e.message : 'Ops! Tive um problema ao me conectar com o servidor. Por favor, tente novamente.'));
      } finally {
        setLoading(false);
      }
      return;
    }

    // Conversa de mediação (já autenticado)
    const userMsg = msg('user', t);
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders(sessao!.token) },
        body: JSON.stringify({ sessionId, mensagens: updatedMessages }),
      });
      if (response.status === 401) {
        limparSessao(); setSessao(null); setEtapa('email');
        add(msg('assistant', 'Seu acesso expirou. Digite seu email para receber um novo link de acesso.'));
        return;
      }
      if (!response.ok) throw new Error('Erro na resposta do servidor');
      const data = await response.json();
      add(msg('assistant', data.reply));
    } catch (error) {
      console.error('Erro ao conectar com o Mediador.ia:', error);
      add(msg('assistant', 'Ops! Tive um problema ao me conectar com o servidor. Por favor, tente novamente.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-background">
      <header className="border-b border-border bg-card px-4 sm:px-6 py-4 flex items-center gap-3 shadow-sm">
        <div className="bg-primary rounded-xl p-2">
          <Scale className="w-5 h-5 text-primary-foreground" />
        </div>
        <div className="min-w-0">
          <h1 className="text-base font-semibold text-foreground leading-tight">
            Mediador IA
          </h1>
          <p className="text-xs text-muted-foreground">
            Assistente de mediação e composição de litígios
          </p>
        </div>
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline" size="icon" className="ml-auto h-12 w-12 shrink-0" aria-label="Abrir menu">
              <Menu className="w-7 h-7" />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-[85vw] max-w-sm">
            <SheetHeader>
              <SheetTitle className="text-2xl">Menu</SheetTitle>
            </SheetHeader>
            <div className="mt-6 flex flex-col gap-4">
              <Button asChild size="lg" className="w-full justify-start h-14 text-lg font-semibold gap-3">
                <Link to="/saiba-mais" title="Entenda a mediação e o sistema mediador.ia.br">
                  <Info className="w-6 h-6" /> Saiba mais
                </Link>
              </Button>
              <p className="text-sm text-muted-foreground -mt-2">Entenda a mediação e o sistema mediador.ia.br</p>
              <TermoDialog sessionId={sessionId} token={sessao?.token ?? ''} checkKey={messages.length} />
            </div>
          </SheetContent>
        </Sheet>
      </header>

      <main className="flex-1 overflow-y-auto px-4 py-6">
        <div className="max-w-3xl mx-auto">
          {messages.map((msg) => (
            <ChatBubble key={msg.id} message={msg} />
          ))}
          {loading && (
            <div className="flex justify-start mb-4">
              <div className="bg-card border border-border rounded-2xl rounded-bl-md px-4 py-3 shadow-sm">
                <div className="flex gap-1.5">
                  <span className="w-2 h-2 bg-muted-foreground/40 rounded-full animate-bounce [animation-delay:0ms]" />
                  <span className="w-2 h-2 bg-muted-foreground/40 rounded-full animate-bounce [animation-delay:150ms]" />
                  <span className="w-2 h-2 bg-muted-foreground/40 rounded-full animate-bounce [animation-delay:300ms]" />
                </div>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>
      </main>

      <ChatInput onSend={handleSend} disabled={loading || etapa === 'aguardando' || etapa === 'bloqueado'} />
     
      <footer className="border-t border-border bg-card px-4 py-2">
        <p className="text-[10px] text-muted-foreground text-center leading-tight">
          Desenvolvido pelo doutorando José Caldas Gois Júnior sob orientação do Prof. Pós Doutor Guilherme Amorim Campos da Silva como protótipo em tese de doutorado perante a FADISP. Direitos reservados. Modelo de Licenciamento Dual (Dual-licensing), MIT para o sistema open code.
        </p>
      </footer>
    </div>
  );
};

export default Index;
