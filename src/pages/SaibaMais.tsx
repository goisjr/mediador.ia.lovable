import { Link } from 'react-router-dom';
import { ArrowLeft, Scale } from 'lucide-react';

const Secao = ({ titulo, children }: { titulo: string; children: React.ReactNode }) => (
  <section className="mb-10">
    <h2 className="text-2xl font-bold text-foreground mb-3">{titulo}</h2>
    <div className="text-xl leading-relaxed text-foreground/90 space-y-3">{children}</div>
  </section>
);

const SaibaMais = () => (
  <div className="min-h-screen bg-background">
    <header className="border-b border-border bg-card px-6 py-4 flex items-center gap-3 shadow-sm">
      <div className="bg-primary rounded-xl p-2"><Scale className="w-5 h-5 text-primary-foreground" /></div>
      <h1 className="text-lg font-semibold text-foreground">Entenda a mediação e o mediador.ia.br</h1>
    </header>
    <main className="max-w-3xl mx-auto px-6 py-10">
      <Link to="/" className="inline-flex items-center gap-2 text-lg font-semibold text-primary mb-8 px-3 py-2 rounded-lg bg-primary/10 hover:bg-primary/20">
        <ArrowLeft className="w-6 h-6" /> Voltar ao chat
      </Link>
      <Secao titulo="O que é mediação?">
        <p>A mediação é uma forma de resolver conflitos pelo diálogo, sem precisar entrar com um processo na Justiça. Uma terceira pessoa, imparcial, ajuda as partes a conversar e a encontrar juntas uma solução boa para todos.</p>
        <p>Ela é prevista na Lei nº 13.140/2015 e no Código de Processo Civil. O acordo feito na mediação pode ter força de título executivo.</p>
      </Secao>
      <Secao titulo="Quais são os princípios?">
        <p>Imparcialidade, autonomia da vontade das partes, confidencialidade, boa-fé, informalidade e busca do consenso. Ninguém é obrigado a fazer acordo.</p>
      </Secao>
      <Secao titulo="O que é o mediador.ia.br?">
        <p>É um assistente de pré-mediação online, com inteligência artificial. Ele ouve o seu relato, ajuda a organizar os fatos e os interesses envolvidos e sugere caminhos de diálogo.</p>
        <p>Quando há dados suficientes, ele pode gerar uma Ata de Sessão ou um Termo de Acordo para você revisar.</p>
      </Secao>
      <Secao titulo="Acessibilidade">
        <p>Você pode falar com o chat pelo microfone e ouvir as respostas no botão "Ouvir", com as palavras destacadas enquanto são lidas.</p>
      </Secao>
      <Secao titulo="Limites importantes">
        <p>O sistema não substitui um advogado nem dá aconselhamento jurídico. Por enquanto atende apenas maiores de 18 anos e conflitos que envolvam direitos disponíveis ou que admitam acordo.</p>
      </Secao>
      <p className="text-sm text-muted-foreground border-t border-border pt-6">
        Protótipo de tese de doutorado perante a FADISP. Modelo de Licenciamento Dual (Dual-licensing), MIT para o sistema open code.
      </p>
    </main>
  </div>
);

export default SaibaMais;
