import { motion } from 'motion/react';
import { ArrowRight, ArrowUpRight, Zap, Target, Globe, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { collection, query, where, limit, getDocs, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Startup } from '../types';

const Hero = () => (
  <section className="relative pt-40 pb-32 px-6 border-b border-syn-dark/5 bg-syn-bg overflow-hidden">
    <div className="absolute top-0 right-0 w-[60%] h-full bg-syn-dark/[0.02] hidden lg:block" />
    <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 relative z-10">
      <div className="space-y-12">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          className="space-y-6"
        >
          <span className="text-[10px] uppercase tracking-[0.4em] text-syn-gold font-bold bg-syn-gold/5 px-4 py-2 rounded-full">
            Inovação Editorial
          </span>
          <h1 className="text-7xl md:text-9xl font-serif leading-[0.9] tracking-tighter">
            Ideias que <br />
            <span className="italic font-light">definem Eras.</span>
          </h1>
        </motion.div>
        
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4, duration: 1 }}
          className="space-y-8 max-w-lg"
        >
          <p className="text-xl text-syn-dark/80 leading-relaxed font-light">
            A Synetrus não apenas acelera startups; nós escrevemos o futuro da tecnologia através de uma curadoria rigorosa e um ecossistema de mentes brilhantes.
          </p>
          <div className="flex items-center gap-8">
            <Link
              to="/startups"
              className="text-xs font-bold uppercase tracking-widest bg-syn-dark text-syn-bg px-10 py-5 rounded-full hover:bg-syn-gold hover:text-syn-dark transition-all"
            >
              Explorar Portfólio
            </Link>
            <Link to="/sobre" className="text-xs font-bold uppercase tracking-widest border-b border-syn-dark pb-1 hover:text-syn-gold hover:border-syn-gold transition-colors">
              Nossa Tese
            </Link>
          </div>
        </motion.div>
      </div>

      <div className="hidden lg:flex items-center justify-center">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.2 }}
          className="relative w-full aspect-square max-w-lg group"
        >
          <div className="absolute inset-0 border border-syn-dark/10 rounded-full animate-[spin_30s_linear_infinite]" />
          <div className="absolute -inset-4 border border-syn-gold/10 rounded-full animate-[spin_40s_linear_infinite_reverse]" />
          <div className="absolute inset-8 rounded-full overflow-hidden border border-syn-dark/5 shadow-2xl">
             <img 
               src="https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?auto=format&fit=crop&q=80&w=1974" 
               alt="Synetrus Hub" 
               className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
             />
             <div className="absolute inset-0 bg-syn-dark/30 backdrop-blur-[1px] flex items-center justify-center">
                <div className="flex flex-col items-center">
                  <span className="text-9xl font-serif font-bold text-syn-gold opacity-90 drop-shadow-2xl italic tracking-tighter leading-none">S</span>
                  <div className="h-px w-12 bg-syn-gold opacity-50 mt-2" />
                </div>
             </div>
          </div>
          <div className="absolute inset-8 rounded-full bg-syn-dark/10 mix-blend-overlay group-hover:bg-transparent transition-colors" />
        </motion.div>
      </div>
    </div>
  </section>
);

const NarrativeSection = () => (
  <section className="py-40 px-6 bg-white">
    <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-16">
      <div className="lg:col-span-5 space-y-8">
        <span className="text-[10px] uppercase tracking-widest text-syn-dark/40 font-bold">O Manifesto</span>
        <h2 className="text-5xl font-serif italic font-light leading-tight">
          "Estamos a construir um ecossistema onde ideias não ficam invisíveis, elas tornam-se inevitáveis."
        </h2>
      </div>
      <div className="lg:col-span-7 space-y-12">
        <div className="space-y-4">
           <h3 className="text-[10px] uppercase tracking-widest font-bold text-syn-gold">Por que Synetrus?</h3>
           <p className="text-2xl font-serif text-syn-dark leading-relaxed">
             O mercado de startups está saturado de automação e ruído. Nós escolhemos o silêncio da qualidade. Cada projeto que abraçamos passa por um escrutínio que mistura intuição humana com análise de dados profunda.
           </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 pt-8 border-t border-syn-dark/5">
           <div className="space-y-4">
             <p className="text-xs uppercase tracking-widest font-bold text-syn-dark/40">Visão Técnica</p>
             <p className="text-sm text-syn-dark/60 leading-relaxed">
               Acreditamos em infraestruturas sólidas. Não investimos apenas em apps, investimos em protocolos que resolvem problemas fundamentais de escala.
             </p>
           </div>
           <div className="space-y-4">
             <p className="text-xs uppercase tracking-widest font-bold text-syn-dark/40">Design Humano</p>
             <p className="text-sm text-syn-dark/60 leading-relaxed">
               A tecnologia deve ser sentida, não apenas usada. Nosso foco em design editorial garante que a interface seja uma extensão natural da mente humana.
             </p>
           </div>
        </div>
      </div>
    </div>
  </section>
);

const DesktopList = ({ startups }: { startups: Startup[] }) => (
  <div className="w-full border-t border-syn-dark/5">
    {startups.map((s, i) => (
      <Link 
        key={s.id} 
        to={`/startups/${s.id}`}
        className="group flex items-center justify-between py-10 border-b border-syn-dark/5 hover:bg-syn-bg transition-colors px-4"
      >
        <div className="flex items-center gap-12">
          <span className="text-[10px] font-bold text-syn-dark/20 uppercase tracking-widest">0{i + 1}</span>
          <div>
            <h4 className="text-3xl font-serif group-hover:text-syn-gold transition-colors">{s.name}</h4>
            <p className="text-[10px] uppercase font-bold text-syn-dark/40 tracking-widest mt-1">{s.category}</p>
          </div>
        </div>
        <div className="hidden md:block max-w-md">
           <p className="text-sm text-syn-dark/60 line-clamp-2 italic">{s.description}</p>
        </div>
        <div className="w-12 h-12 rounded-full border border-syn-dark/10 flex items-center justify-center group-hover:bg-syn-dark group-hover:text-syn-bg transition-all">
          <ChevronRight className="w-5 h-5" />
        </div>
      </Link>
    ))}
  </div>
);

const StartupShowcase = () => {
  const [startups, setStartups] = useState<Startup[]>([]);
  const [featured, setFeatured] = useState<Startup | null>(null);

  useEffect(() => {
    const fetch = async () => {
      const q = query(collection(db, 'startups'), orderBy('createdAt', 'desc'), limit(5));
      const snap = await getDocs(q);
      const list = snap.docs.map(d => ({ id: d.id, ...d.data() } as Startup));
      setFeatured(list[0]);
      setStartups(list.slice(1));
    };
    fetch();
  }, []);

  return (
    <section className="py-40 px-6 bg-syn-bg">
      <div className="max-w-7xl mx-auto space-y-24">
        <header className="flex flex-col md:flex-row justify-between items-end gap-8">
          <div className="space-y-4">
            <span className="text-[10px] uppercase tracking-widest text-syn-gold font-bold">Seleção Synetrus</span>
            <h2 className="text-6xl font-serif tracking-tight">O Portfólio.</h2>
          </div>
          <Link to="/startups" className="text-xs font-bold uppercase tracking-widest border-b border-syn-dark pb-1">Ver Todas as Empresas</Link>
        </header>

        {featured && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
            <div className="lg:col-span-7 bg-syn-dark rounded-[3rem] overflow-hidden group h-[600px] relative">
               <img 
                 src={featured.logoUrl || 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&q=80&w=2070'} 
                 alt={featured.name}
                 className="w-full h-full object-cover opacity-60 transition-transform duration-1000 group-hover:scale-105"
               />
               <div className="absolute inset-0 bg-gradient-to-t from-syn-dark p-12 flex flex-col justify-end">
                  <span className="text-xs uppercase font-bold text-syn-gold tracking-widest mb-4">Destaque Principal</span>
                  <h3 className="text-6xl font-serif text-syn-bg mb-6 tracking-tighter">{featured.name}</h3>
                  <Link to={`/startups/${featured.id}`} className="inline-flex items-center gap-4 text-syn-bg text-xs font-bold uppercase tracking-widest hover:text-syn-gold transition-colors">
                    Ver Case Study <ArrowUpRight className="w-5 h-5" />
                  </Link>
               </div>
            </div>
            <div className="lg:col-span-5 space-y-8">
               <p className="text-xs uppercase tracking-widest text-syn-dark/40 font-bold">Sobre a Startup</p>
               <p className="text-3xl font-serif leading-relaxed italic text-syn-dark/80">
                 "{featured.description}"
               </p>
               <p className="text-sm text-syn-dark/60 leading-relaxed">
                 Esta empresa representa nosso compromisso com a escalabilidade técnica e design centrado no usuário. Descubra como estamos transformando seu setor.
               </p>
            </div>
          </div>
        )}

        <DesktopList startups={startups} />
      </div>
    </section>
  );
};

export default function Home() {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="bg-syn-bg"
    >
      <Hero />
      <NarrativeSection />
      <StartupShowcase />

      {/* Narrative CTA */}
      <section className="py-40 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="bg-syn-dark rounded-[4rem] p-12 md:p-32 text-center space-y-12 relative overflow-hidden">
             <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-syn-gold/5 rounded-full blur-[100px] -mr-48 -mt-48" />
             <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-syn-gold/10 rounded-full blur-[100px] -ml-48 -mb-48" />
             
             <div className="relative z-10 space-y-8">
               <h2 className="text-5xl md:text-7xl font-serif text-syn-bg leading-none tracking-tighter">
                 Sincronize sua visão <br /> com o nosso capital.
               </h2>
               <p className="text-xl text-syn-bg/60 font-light max-w-2xl mx-auto leading-relaxed">
                 Não procuramos apenas números. Procuramos fundadores que queiram desafiar o status quo de como a tecnologia serve à humanidade.
               </p>
               <div className="pt-8 flex flex-col sm:flex-row justify-center gap-6">
                 <Link to="/explorar" className="bg-syn-gold text-syn-dark px-12 py-5 rounded-full font-bold uppercase text-[10px] tracking-widest hover:bg-white transition-all">
                   Submeter Ideia
                 </Link>
                 <Link to="/contato" className="border border-syn-bg/20 text-syn-bg px-12 py-5 rounded-full font-bold uppercase text-[10px] tracking-widest hover:bg-syn-bg/10 transition-all">
                   Contact Strategy
                 </Link>
               </div>
             </div>
          </div>
        </div>
      </section>
    </motion.div>
  );
}
