import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Startup } from '../types';
import { ArrowLeft, Globe, Linkedin, Calendar, Tag, ChevronRight } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

export default function StartupDetail() {
  const { id } = useParams<{ id: string }>();
  const [startup, setStartup] = useState<Startup | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStartup = async () => {
      if (!id) return;
      try {
        const docRef = doc(db, 'startups', id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setStartup({ id: docSnap.id, ...docSnap.data() } as Startup);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchStartup();
    window.scrollTo(0, 0);
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-syn-gold border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!startup) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-40 text-center space-y-8">
        <h1 className="text-4xl font-serif">Startup não encontrada.</h1>
        <Link to="/startups" className="text-syn-gold uppercase text-sm font-bold tracking-widest flex items-center justify-center gap-2">
          <ArrowLeft className="w-4 h-4" /> Voltar para Startups
        </Link>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="pb-32"
    >
      {/* Hero Section */}
      <section className="relative h-[60vh] min-h-[500px] bg-syn-dark flex items-center overflow-hidden">
        {startup.logoUrl && (
          <img 
            src={startup.logoUrl} 
            alt={startup.name} 
            className="absolute inset-0 w-full h-full object-cover opacity-40 blur-sm scale-110"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-syn-bg via-transparent to-transparent" />
        <div className="absolute inset-0 bg-syn-dark/60" />
        
        <div className="relative z-10 max-w-7xl mx-auto px-6 pt-20">
          <Link to="/startups" className="text-syn-bg/60 hover:text-syn-bg flex items-center gap-2 text-xs uppercase tracking-widest font-bold mb-12 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Portfólio
          </Link>
          <div className="space-y-6 max-w-4xl">
            <span className="inline-block px-4 py-1 bg-syn-gold text-syn-dark text-[10px] uppercase tracking-widest font-bold rounded-full">
              {startup.category}
            </span>
            <h1 className="text-6xl md:text-8xl font-serif text-syn-bg tracking-tight">{startup.name}</h1>
            <p className="text-xl md:text-2xl text-syn-bg/80 font-light leading-relaxed">
              {startup.description}
            </p>
          </div>
        </div>
      </section>

      {/* Content Section */}
      <section className="max-w-7xl mx-auto px-6 -mt-32 relative z-20">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-12">
            <div className="bg-white p-12 md:p-16 rounded-[2.5rem] shadow-2xl shadow-syn-dark/5">
              <div className="markdown-body prose prose-lg max-w-none">
                <ReactMarkdown>{startup.content || 'Nenhuma descrição detalhada disponível.'}</ReactMarkdown>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            <div className="bg-white p-8 rounded-[2rem] border border-syn-dark/5 space-y-8">
              <h3 className="text-xs uppercase tracking-[0.2em] font-bold text-syn-dark/40 border-b border-syn-dark/5 pb-4">Detalhes do Projeto</h3>
              
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="p-2 bg-syn-bg rounded-lg text-syn-gold">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-syn-dark/40 font-bold">Fundada em</p>
                    <p className="text-sm font-medium">
                      {startup.createdAt?.toDate ? startup.createdAt.toDate().toLocaleDateString('pt-BR') : 'Recentemente'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="p-2 bg-syn-bg rounded-lg text-syn-gold">
                    <Tag className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-syn-dark/40 font-bold">Tags</p>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {startup.tags?.map(tag => (
                        <span key={tag} className="text-xs text-syn-dark/60">#{tag}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-4 space-y-3">
                {startup.websiteUrl && (
                  <a 
                    href={startup.websiteUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center justify-between w-full p-4 bg-syn-dark text-syn-bg rounded-2xl text-xs uppercase tracking-widest font-bold group"
                  >
                    Visitar Website <Globe className="w-4 h-4 group-hover:rotate-12 transition-transform" />
                  </a>
                )}
                <button className="flex items-center justify-between w-full p-4 border border-syn-dark/10 rounded-2xl text-xs uppercase tracking-widest font-bold hover:bg-syn-bg transition-colors">
                  LinkedIn <Linkedin className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* CTA Sidebar */}
            <div className="bg-syn-gold p-8 rounded-[2rem] text-syn-dark">
              <h4 className="text-2xl font-serif mb-4">Interessado nesta Startup?</h4>
              <p className="text-sm mb-8 opacity-80 leading-relaxed">
                A Synetrus facilita conexões estratégicas entre investidores e nosso portfólio.
              </p>
              <Link to="/contato" className="inline-flex items-center gap-2 text-xs uppercase tracking-widest font-bold">
                Solicitar Introdução <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </motion.div>
  );
}
