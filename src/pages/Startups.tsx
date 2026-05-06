import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { collection, query, getDocs, orderBy, where } from 'firebase/firestore';
import { Link } from 'react-router-dom';
import { db } from '../lib/firebase';
import { Startup, Category } from '../types';
import { Search, Filter, ArrowUpRight, ChevronRight } from 'lucide-react';

export default function Startups() {
  const [startups, setStartups] = useState<Startup[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<Category>('Todos');
  const [search, setSearch] = useState('');

  const categories: Category[] = ['Todos', 'Tecnologia', 'Finanças', 'Social', 'IA'];

  useEffect(() => {
    const fetchStartups = async () => {
      setLoading(true);
      try {
        const q = query(collection(db, 'startups'), orderBy('createdAt', 'desc'));
        const snapshot = await getDocs(q);
        const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Startup));
        setStartups(list);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchStartups();
  }, []);

  const filteredStartups = startups.filter(s => {
    const matchesFilter = filter === 'Todos' || s.category === filter;
    const matchesSearch = s.name.toLowerCase().includes(search.toLowerCase()) || 
                         s.description.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto px-6 py-32">
      <div className="mb-24 space-y-12">
        <header className="space-y-6">
          <span className="text-[10px] uppercase tracking-[0.4em] text-syn-gold font-bold bg-white px-4 py-2 rounded-full border border-syn-dark/5 shadow-sm">
            Ecossistema
          </span>
          <h1 className="text-7xl md:text-9xl font-serif tracking-tighter">O Portfólio.</h1>
          <p className="text-2xl text-syn-dark/60 max-w-3xl leading-relaxed font-light italic">
            Uma curadoria rigorosa de empresas que estão redefinindo seus setores através da inovação Synetrus.
          </p>
        </header>

        {/* Filters & Search */}
        <div className="flex flex-col md:flex-row gap-8 items-start md:items-center justify-between pt-12 border-t border-syn-dark/5">
          <div className="flex flex-wrap gap-4">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setFilter(cat)}
                className={`text-[10px] font-bold uppercase tracking-widest transition-all ${
                  filter === cat 
                    ? 'text-syn-dark border-b-2 border-syn-dark' 
                    : 'text-syn-dark/40 hover:text-syn-dark'
                } pb-1`}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="relative w-full md:w-96 group">
            <Search className="absolute left-0 top-1/2 -translate-y-1/2 w-4 h-4 text-syn-dark/40 group-focus-within:text-syn-gold transition-colors" />
            <input
              type="text"
              placeholder="Buscar por nome ou visão..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-8 pr-4 py-4 bg-transparent border-b border-syn-dark/10 text-sm focus:outline-none focus:border-syn-dark transition-colors"
            />
          </div>
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} className="h-24 bg-syn-dark/5 animate-pulse rounded-2xl" />
          ))}
        </div>
      ) : filteredStartups.length === 0 ? (
        <div className="text-center py-40 border border-dashed border-syn-dark/10 rounded-[3rem]">
          <p className="text-2xl font-serif text-syn-dark/40 italic font-light">Nenhuma startup encontrada para os critérios selecionados.</p>
        </div>
      ) : (
        <div className="divide-y divide-syn-dark/5 border-t border-syn-dark/5">
          <AnimatePresence mode="popLayout">
            {filteredStartups.map((startup, i) => (
              <motion.div
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                key={startup.id}
              >
                <Link 
                  to={`/startups/${startup.id}`}
                  className="group grid grid-cols-1 md:grid-cols-12 gap-8 py-12 px-4 hover:bg-white hover:shadow-2xl hover:shadow-syn-dark/5 transition-all rounded-3xl"
                >
                  <div className="md:col-span-1 text-[10px] font-bold text-syn-dark/20 uppercase tracking-widest mt-2">
                    0{i + 1}
                  </div>
                  <div className="md:col-span-4">
                    <h3 className="text-4xl font-serif group-hover:text-syn-gold transition-colors tracking-tight">{startup.name}</h3>
                    <span className="inline-block mt-2 text-[10px] uppercase font-bold text-syn-dark/40 border border-syn-dark/10 px-2 py-0.5 rounded">
                      {startup.category}
                    </span>
                  </div>
                  <div className="md:col-span-6 flex items-center">
                    <p className="text-lg text-syn-dark/60 font-light italic leading-relaxed line-clamp-2">
                      {startup.description}
                    </p>
                  </div>
                  <div className="md:col-span-1 flex items-center justify-end">
                    <div className="w-12 h-12 rounded-full border border-syn-dark/10 flex items-center justify-center group-hover:bg-syn-dark group-hover:text-syn-bg transition-all">
                      <ArrowUpRight className="w-5 h-5" />
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
