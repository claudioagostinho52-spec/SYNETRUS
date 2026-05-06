import { motion } from 'motion/react';
import { Mail, MessageSquare, MapPin, Send } from 'lucide-react';
import { useState } from 'react';

export default function Contact() {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-20">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-20">
        {/* Info Side */}
        <div className="space-y-12">
          <header className="space-y-4">
             <span className="text-xs uppercase tracking-[0.2em] text-syn-gold font-bold">Contato</span>
             <h1 className="text-7xl font-serif leading-tight">Vamos construir <br/><span className="italic font-light text-syn-dark/40">o futuro.</span></h1>
             <p className="text-xl text-syn-dark/60 leading-relaxed font-light">
               Seja você um fundador buscando aceleração ou um investidor procurando impacto, estamos prontos para ouvir sua visão.
             </p>
          </header>

          <div className="space-y-8 pt-8">
            <div className="flex items-start gap-6 group">
              <div className="w-12 h-12 bg-white border border-syn-dark/5 rounded-2xl flex items-center justify-center text-syn-gold group-hover:bg-syn-dark group-hover:text-syn-bg transition-all">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs uppercase tracking-widest text-syn-dark/40 font-bold mb-1">Email</p>
                <a href="mailto:contato@synetrus.com" className="text-xl font-serif hover:text-syn-gold transition-colors">contato@synetrus.com</a>
              </div>
            </div>

            <div className="flex items-start gap-6 group">
              <div className="w-12 h-12 bg-white border border-syn-dark/5 rounded-2xl flex items-center justify-center text-syn-gold group-hover:bg-syn-dark group-hover:text-syn-bg transition-all">
                <MessageSquare className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs uppercase tracking-widest text-syn-dark/40 font-bold mb-1">Social</p>
                <div className="flex gap-4">
                   <a href="https://www.instagram.com/synetrus?igsh=aDB4cjRvNWVlOHJs" target="_blank" rel="noopener noreferrer" className="font-serif hover:text-syn-gold transition-colors underline underline-offset-4">Instagram</a>
                   <a href="#" className="font-serif hover:text-syn-gold transition-colors underline underline-offset-4">LinkedIn</a>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-6 group">
              <div className="w-12 h-12 bg-white border border-syn-dark/5 rounded-2xl flex items-center justify-center text-syn-gold group-hover:bg-syn-dark group-hover:text-syn-bg transition-all">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs uppercase tracking-widest text-syn-dark/40 font-bold mb-1">Localização</p>
                <p className="text-xl font-serif">São Paulo, BR — Remoto Global</p>
              </div>
            </div>

            <div className="pt-12 border-t border-syn-dark/5 space-y-6">
                <h3 className="text-xl font-serif italic">Suporte Estratégico</h3>
                <p className="text-sm text-syn-dark/60 leading-relaxed font-light">
                  Para uma resposta imediata e uma conversa direta com nossos especialistas, utilize o **Chat em Tempo Real** posicionado no canto inferior da página. Estamos online para discutir sua visão sem intermediários.
                </p>
            </div>
          </div>
        </div>

        {/* Form Side */}
        <div className="relative">
          {submitted ? (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-syn-dark text-syn-bg p-12 md:p-20 rounded-[3rem] text-center space-y-6"
            >
              <div className="w-20 h-20 bg-syn-gold/20 rounded-full flex items-center justify-center mx-auto text-syn-gold mb-4">
                <Send className="w-8 h-8" />
              </div>
              <h2 className="text-4xl font-serif">Mensagem Enviada!</h2>
              <p className="text-syn-bg/60 leading-relaxed">
                Obrigado por entrar em contato. Nossa equipe analisará sua mensagem e retornará em até 48 horas úteis.
              </p>
              <button 
                onClick={() => setSubmitted(false)}
                className="text-xs uppercase tracking-widest font-bold text-syn-gold pt-8"
              >
                Enviar outra mensagem
              </button>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} className="bg-white p-12 md:p-16 rounded-[3rem] border border-syn-dark/5 space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-syn-dark/40 ml-4">Nome Completo</label>
                  <input 
                    required 
                    type="text" 
                    placeholder="Seu nome"
                    className="w-full bg-syn-bg/50 border border-syn-dark/10 p-4 rounded-2xl focus:outline-none focus:border-syn-gold transition-colors"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-syn-dark/40 ml-4">Email Corporativo</label>
                  <input 
                    required 
                    type="email" 
                    placeholder="email@empresa.com"
                    className="w-full bg-syn-bg/50 border border-syn-dark/10 p-4 rounded-2xl focus:outline-none focus:border-syn-gold transition-colors"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest font-bold text-syn-dark/40 ml-4">Empresa / Startup</label>
                <input 
                  type="text" 
                  placeholder="Nome da sua organização"
                  className="w-full bg-syn-bg/50 border border-syn-dark/10 p-4 rounded-2xl focus:outline-none focus:border-syn-gold transition-colors"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest font-bold text-syn-dark/40 ml-4">Mensagem</label>
                <textarea 
                  required 
                  rows={4} 
                  placeholder="Como podemos ajudar você hoje?"
                  className="w-full bg-syn-bg/50 border border-syn-dark/10 p-4 rounded-2xl focus:outline-none focus:border-syn-gold transition-colors resize-none"
                />
              </div>

              <button 
                type="submit"
                className="w-full bg-syn-dark text-syn-bg py-5 rounded-2xl font-bold uppercase tracking-widest text-xs hover:bg-syn-gold hover:text-syn-dark transition-all flex items-center justify-center gap-3"
              >
                Enviar Mensagem <Send className="w-4 h-4" />
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
