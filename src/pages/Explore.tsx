import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { collection, query, getDocs, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Idea, Category } from '../types';
import { Lightbulb, Filter, Plus } from 'lucide-react';

export default function Explore() {
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<Category>('Todos');

  const categories: Category[] = ['Todos', 'Tecnologia', 'Finanças', 'Social', 'IA'];

  useEffect(() => {
    const fetchIdeas = async () => {
      setLoading(true);
      try {
        const q = query(collection(db, 'ideas'), orderBy('createdAt', 'desc'));
        const snapshot = await getDocs(q);
        const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Idea));
        setIdeas(list);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchIdeas();
  }, []);

  const filteredIdeas = filter === 'Todos' ? ideas : ideas.filter(i => i.category === filter);

  return (
    <div className="max-w-7xl mx-auto px-6 py-20">
      <header className="mb-20 space-y-4">
        <span className="text-xs uppercase tracking-[0.2em] text-syn-gold font-bold">Inspiration Hub</span>
        <h1 className="text-6xl font-serif">Banco de Ideias</h1>
        <p className="text-xl text-syn-dark/60 max-w-2xl leading-relaxed">
          Uma vitrine de conceitos inovadores e oportunidades de mercado prontas para serem exploradas.
        </p>
      </header>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-12 border-b border-syn-dark/5 pb-8">
        <div className="flex items-center gap-4 mr-6 text-syn-dark/40">
          <Filter className="w-4 h-4" />
          <span className="text-xs font-bold uppercase tracking-widest">Filtrar:</span>
        </div>
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`px-6 py-2 rounded-full text-xs font-semibold uppercase tracking-wider transition-all ${
              filter === cat 
                ? 'bg-syn-dark text-syn-bg' 
                : 'bg-syn-dark/5 text-syn-dark hover:bg-syn-dark/10'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-64 bg-syn-dark/5 animate-pulse rounded-3xl" />
          ))}
        </div>
      ) : filteredIdeas.length === 0 ? (
        <div className="text-center py-40 border-2 border-dashed border-syn-dark/5 rounded-[3rem]">
          <div className="w-16 h-16 bg-syn-dark/5 rounded-full flex items-center justify-center mx-auto mb-6 text-syn-dark/20">
            <Lightbulb className="w-8 h-8" />
          </div>
          <p className="text-xl font-serif text-syn-dark/40 italic">Nenhuma ideia nesta categoria ainda.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <AnimatePresence mode="popLayout">
            {filteredIdeas.map((idea) => (
              <motion.div
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                key={idea.id}
                className="group p-10 bg-white border border-syn-dark/5 rounded-[2.5rem] hover:border-syn-gold/30 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex justify-between items-start mb-8">
                    <div className="p-3 bg-syn-bg rounded-2xl text-syn-gold group-hover:bg-syn-gold group-hover:text-syn-dark transition-colors">
                      <Lightbulb className="w-6 h-6" />
                    </div>
                    <span className="text-[10px] uppercase tracking-widest text-syn-dark/40 font-bold">
                      {idea.category}
                    </span>
                  </div>
                  <h3 className="text-3xl font-serif mb-4 leading-tight">{idea.title}</h3>
                  <p className="text-syn-dark/60 leading-relaxed mb-8">
                    {idea.description}
                  </p>
                </div>
                
                <div className="flex items-center justify-between pt-8 border-t border-syn-dark/5">
                   <span className="text-[10px] text-syn-dark/30 font-bold uppercase tracking-widest leading-none">
                     Divulgado em {idea.createdAt?.toDate ? idea.createdAt.toDate().toLocaleDateString('pt-BR') : 'Nov/2026'}
                   </span>
                   <button className="text-xs uppercase tracking-widest font-bold text-syn-gold hover:text-syn-dark transition-colors flex items-center gap-1">
                     Tenho Interesse <Plus className="w-3 h-3" />
                   </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Suggestion CTA */}
      <section className="mt-32 p-12 bg-syn-dark rounded-[3rem] text-center text-syn-bg">
        <h4 className="text-3xl font-serif mb-4">Tem uma ideia inovadora?</h4>
        <p className="text-syn-bg/60 max-w-lg mx-auto mb-8">
          Submeta sua proposta para nossa rede e receba um feedback especializado de nossos mentores.
        </p>
        <button className="bg-syn-bg text-syn-dark px-10 py-3 rounded-full font-bold uppercase text-xs tracking-widest hover:bg-syn-gold transition-colors">
          Enviar Ideia
        </button>
      </section>
    </div>
  );
}
