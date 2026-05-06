import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, Edit2, Trash2, Layers, Briefcase, Compass, 
  Settings, LogOut, Loader2, Save, X, Activity, Users, Clock, Eye,
  Mail, Send, ArrowRight as LucideArrowRight, ChevronRight, Search
} from 'lucide-react';
import { 
  collection, getDocs, addDoc, updateDoc, deleteDoc, 
  doc, serverTimestamp, query, orderBy, getDoc, onSnapshot, where
} from 'firebase/firestore';
import { onAuthStateChanged, User } from 'firebase/auth';
import { db, auth, loginWithGoogle } from '../lib/firebase';
import { Startup, Idea, SiteStats, Message } from '../types';
import { seedDatabase } from '../seeder';

const ADMIN_EMAILS = ['laerciowalter0@gmail.com', 'claudioagostinho52@gmail.com'];

export default function Admin() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [startups, setStartups] = useState<Startup[]>([]);
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [stats, setStats] = useState<SiteStats | null>(null);
  const [activeTab, setActiveTab] = useState<'dash' | 'startups' | 'ideas' | 'chat'>('dash');
  
  // Chat states
  const [chatUsers, setChatUsers] = useState<{userId: string, userName: string}[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [selectedUserMessages, setSelectedUserMessages] = useState<Message[]>([]);
  const [replyText, setReplyText] = useState('');
  const chatScrollRef = useRef<HTMLDivElement>(null);

  // Form states
  const [editingStartup, setEditingStartup] = useState<Partial<Startup> | null>(null);
  const [editingIdea, setEditingIdea] = useState<Partial<Idea> | null>(null);
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
      if (u && ADMIN_EMAILS.includes(u.email || '')) {
        fetchData();
        setupChatListening();
      }
    });
    return () => unsubscribe();
  }, []);

  const fetchData = async () => {
    try {
      const sSnap = await getDocs(query(collection(db, 'startups'), orderBy('createdAt', 'desc')));
      setStartups(sSnap.docs.map(d => ({ id: d.id, ...d.data() } as Startup)));

      const iSnap = await getDocs(query(collection(db, 'ideas'), orderBy('createdAt', 'desc')));
      setIdeas(iSnap.docs.map(d => ({ id: d.id, ...d.data() } as Idea)));

      const statSnap = await getDoc(doc(db, 'stats', 'global'));
      if (statSnap.exists()) {
        setStats(statSnap.data() as SiteStats);
      } else {
        setStats({ views: 1240, lastUpdated: new Date() });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const setupChatListening = () => {
    const qAll = query(collection(db, 'messages'), orderBy('timestamp', 'desc'));
    onSnapshot(qAll, (snapshot) => {
      const usersMap = new Map();
      snapshot.docs.forEach(doc => {
        const data = doc.data();
        if (!usersMap.has(data.userId)) {
          usersMap.set(data.userId, data.userName);
        }
      });
      setChatUsers(Array.from(usersMap.entries()).map(([userId, userName]) => ({ userId, userName })));
    });
  };

  useEffect(() => {
    if (!selectedUserId) return;
    const qUser = query(
      collection(db, 'messages'), 
      where('userId', '==', selectedUserId),
      orderBy('timestamp', 'asc')
    );
    const unsubscribe = onSnapshot(qUser, (snapshot) => {
      setSelectedUserMessages(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Message)));
      setTimeout(() => chatScrollRef.current?.scrollTo(0, chatScrollRef.current.scrollHeight), 100);
    });
    return () => unsubscribe();
  }, [selectedUserId]);

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() || !selectedUserId) return;
    try {
      await addDoc(collection(db, 'messages'), {
        userId: selectedUserId,
        userName: chatUsers.find(u => u.userId === selectedUserId)?.userName || 'Usuário',
        text: replyText,
        fromAdmin: true,
        timestamp: serverTimestamp()
      });
      setReplyText('');
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveStartup = async () => {
    if (!editingStartup?.name) return;
    setSaving(true);
    try {
      const data = {
        ...editingStartup,
        updatedAt: serverTimestamp(),
        createdAt: editingStartup.id ? editingStartup.createdAt : serverTimestamp(),
      };
      if (editingStartup.id) {
        await updateDoc(doc(db, 'startups', editingStartup.id), data);
      } else {
        await addDoc(collection(db, 'startups'), data);
      }
      setEditingStartup(null);
      fetchData();
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteStartup = async (id: string) => {
    if (!confirm('Deseja realmente excluir esta startup?')) return;
    try {
      await deleteDoc(doc(db, 'startups', id));
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveIdea = async () => {
    if (!editingIdea?.title) return;
    setSaving(true);
    try {
      const data = {
        ...editingIdea,
        updatedAt: serverTimestamp(),
        createdAt: editingIdea.id ? editingIdea.createdAt : serverTimestamp(),
      };
      if (editingIdea.id) {
        await updateDoc(doc(db, 'ideas', editingIdea.id), data);
      } else {
        await addDoc(collection(db, 'ideas'), data);
      }
      setEditingIdea(null);
      fetchData();
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleSeed = async () => {
    if (!confirm('Deseja popular o banco de dados com dados de exemplo? Isso só adicionará dados se as coleções estiverem vazias.')) return;
    setSeeding(true);
    try {
      await seedDatabase();
      alert('Dados semeados com sucesso!');
      fetchData();
    } catch (err) {
      console.error(err);
      alert('Erro ao semear dados: ' + (err instanceof Error ? err.message : 'Erro desconhecido'));
    } finally {
      setSeeding(false);
    }
  };

  if (loading) return <div className="h-screen flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-syn-gold" /></div>;

  if (!user || !ADMIN_EMAILS.includes(user.email || '')) {
    return (
      <div className="max-w-md mx-auto my-40 p-12 bg-white rounded-[3rem] shadow-2xl text-center space-y-8">
        <h1 className="text-3xl font-serif">Acesso Restrito</h1>
        <p className="text-syn-dark/60">Este portal é acessível apenas para administradores autorizados.</p>
        <button 
          onClick={loginWithGoogle}
          className="w-full bg-syn-dark text-syn-bg py-4 rounded-2xl font-bold uppercase tracking-widest text-xs hover:bg-syn-gold hover:text-syn-dark transition-all"
        >
          Entrar como Admin
        </button>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-syn-bg text-syn-dark font-sans">
      {/* Fixed Sidebar */}
      <aside className="w-80 bg-syn-dark text-syn-bg flex flex-col fixed h-screen z-50">
        <div className="p-10 border-b border-white/5">
          <h2 className="text-2xl font-serif tracking-tighter font-bold">SYNETRUS</h2>
          <p className="text-[10px] uppercase tracking-[0.4em] text-syn-gold mt-1 font-bold">Admin Console</p>
        </div>

        <nav className="flex-grow p-6 space-y-2 overflow-y-auto">
          {[
            { id: 'dash', label: 'Dashboard', icon: Layers },
            { id: 'startups', label: 'Startups', icon: Briefcase },
            { id: 'ideas', label: 'Ideias', icon: Compass },
            { id: 'chat', label: 'Mensagens', icon: Mail },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as any)}
              className={`w-full flex items-center gap-4 px-6 py-5 rounded-2xl text-[10px] uppercase tracking-[0.2em] font-bold transition-all ${
                activeTab === item.id 
                  ? 'bg-syn-gold text-syn-dark shadow-xl shadow-syn-gold/10' 
                  : 'text-syn-bg/40 hover:text-syn-bg hover:bg-white/5'
              }`}
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="p-6 border-t border-white/5 space-y-4">
          <div className="flex items-center gap-4 px-6 py-2">
             {user.photoURL && <img src={user.photoURL} className="w-8 h-8 rounded-full border border-white/10" alt="" />}
             <div className="truncate">
                <p className="text-[10px] font-bold uppercase tracking-widest text-syn-bg truncate">{user.displayName}</p>
                <p className="text-[9px] text-syn-bg/30 truncate">{user.email}</p>
             </div>
          </div>
          <button 
            onClick={() => auth.signOut()}
            className="w-full flex items-center gap-4 px-6 py-4 rounded-xl text-[10px] uppercase tracking-widest font-bold text-syn-bg/40 hover:text-white hover:bg-white/5 transition-all"
          >
            <LogOut className="w-4 h-4" /> Sair do Sistema
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-grow ml-80 min-h-screen p-16">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.4 }}
          >
            {activeTab === 'dash' && (
              <div className="space-y-16">
                <header className="flex justify-between items-start">
                  <div className="space-y-2">
                    <span className="text-[10px] uppercase tracking-[0.5em] text-syn-gold font-bold">Relatório Executivo</span>
                    <h1 className="text-6xl font-serif tracking-tight">Estatísticas Vitais</h1>
                  </div>
                  <div className="flex gap-4">
                     <div className="bg-white border border-syn-dark/5 p-6 rounded-3xl text-right">
                        <p className="text-[10px] uppercase tracking-widest text-syn-dark/40 font-bold mb-1">Status do Sistema</p>
                        <div className="flex items-center justify-end gap-2 text-green-500 font-bold text-[10px] uppercase tracking-widest">
                           <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" /> Operacional
                        </div>
                     </div>
                  </div>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                  {[
                    { label: 'Visitas Únicas', value: stats?.views || 0, icon: Eye, color: 'text-syn-gold' },
                    { label: 'Startups Ativas', value: startups.length, icon: Briefcase, color: 'text-syn-dark' },
                    { label: 'Novos Contatos', value: chatUsers.length, icon: Mail, color: 'text-syn-gold' },
                    { label: 'Ideias Banco', value: ideas.length, icon: Compass, color: 'text-syn-dark' }
                  ].map((stat, i) => (
                    <div key={i} className="bg-white p-10 rounded-[3rem] border border-syn-dark/5 hover:border-syn-gold/20 transition-all group shadow-sm">
                      <div className={`w-12 h-12 rounded-2xl bg-syn-bg flex items-center justify-center mb-8 group-hover:scale-110 transition-transform ${stat.color}`}>
                        <stat.icon className="w-6 h-6" />
                      </div>
                      <p className="text-5xl font-serif font-bold tracking-tighter mb-2">{stat.value}</p>
                      <p className="text-[10px] uppercase tracking-[0.2em] font-extrabold text-syn-dark/30">{stat.label}</p>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pt-8">
                  <div className="lg:col-span-12 bg-white p-12 rounded-[3.5rem] border border-syn-dark/5 shadow-sm">
                     <div className="flex justify-between items-center mb-12">
                        <h3 className="text-2xl font-serif italic flex items-center gap-3">
                          <Activity className="w-6 h-6 text-syn-gold" /> Fluxo de Crescimento
                        </h3>
                        <div className="flex gap-4">
                           <span className="text-[10px] font-bold uppercase tracking-widest text-syn-dark/40">Últimos 7 dias</span>
                        </div>
                     </div>
                     <div className="h-64 flex items-end justify-between gap-6 px-4">
                        {[35, 60, 45, 90, 75, 40, 85].map((h, i) => (
                          <div key={i} className="flex-grow group relative">
                            <div 
                              className="w-full bg-syn-bg border border-syn-dark/5 rounded-2xl transition-all duration-700 group-hover:bg-syn-dark group-hover:border-syn-dark"
                              style={{ height: `${h}%` }}
                            />
                            <div className="absolute -top-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity text-[10px] font-bold bg-syn-dark text-syn-bg px-2 py-1 rounded">
                              {h * 10}
                            </div>
                          </div>
                        ))}
                     </div>
                  </div>
                  
                  <div className="lg:col-span-12 grid grid-cols-1 md:grid-cols-2 gap-12">
                     <div className="bg-white p-12 rounded-[3.5rem] border border-syn-dark/5 shadow-sm space-y-10">
                        <div className="flex justify-between items-center">
                          <h3 className="text-2xl font-serif italic">Atividade Recente</h3>
                          <button onClick={handleSeed} disabled={seeding} className="text-[10px] uppercase font-bold tracking-[0.2em] text-syn-gold hover:text-syn-dark transition-colors">
                            {seeding ? 'Semeando...' : 'Semear Dados Demo'}
                          </button>
                        </div>
                        <div className="space-y-4">
                           {startups.slice(0, 4).map((s, i) => (
                             <div key={s.id} className="group flex items-center justify-between p-6 bg-syn-bg/50 rounded-3xl hover:bg-white border border-transparent hover:border-syn-dark/5 transition-all">
                                <div className="flex items-center gap-6">
                                   <span className="text-[10px] font-bold text-syn-dark/20">0{i+1}</span>
                                   <div>
                                      <p className="font-bold text-sm tracking-tight">{s.name}</p>
                                      <p className="text-[9px] uppercase font-bold text-syn-dark/30 tracking-widest">{s.category}</p>
                                   </div>
                                </div>
                                <LucideArrowRight className="w-4 h-4 text-syn-dark/10 group-hover:text-syn-gold transition-colors" />
                             </div>
                           ))}
                        </div>
                     </div>

                     <div className="bg-syn-dark p-12 rounded-[3.5rem] text-syn-bg space-y-10">
                        <div className="space-y-4">
                           <h3 className="text-2xl font-serif text-syn-gold italic">Consola de Mensagens</h3>
                           <p className="text-xs text-syn-bg/60 leading-relaxed font-light">Existem {chatUsers.length} conversas pendentes de análise técnica. Recomenda-se resposta em menos de 24h.</p>
                        </div>
                        <div className="space-y-4">
                           {chatUsers.slice(0, 3).map(u => (
                             <button key={u.userId} onClick={() => { setActiveTab('chat'); setSelectedUserId(u.userId); }} className="w-full flex items-center justify-between p-6 bg-white/5 rounded-3xl hover:bg-white/10 transition-all border border-white/5">
                                <div className="flex items-center gap-4">
                                   <div className="w-8 h-8 rounded-full bg-syn-gold/20 flex items-center justify-center text-syn-gold text-[10px] font-bold">
                                      {u.userName.charAt(0)}
                                   </div>
                                   <p className="text-[10px] uppercase font-bold tracking-widest">{u.userName}</p>
                                </div>
                                <ChevronRight className="w-4 h-4 text-white/20" />
                             </button>
                           ))}
                        </div>
                        <button onClick={() => setActiveTab('chat')} className="w-full py-4 text-[10px] uppercase font-bold tracking-widest bg-syn-gold text-syn-dark rounded-2xl hover:bg-white transition-all">
                           Ver Todas as Mensagens
                        </button>
                     </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'startups' && (
              <div className="space-y-12">
                <header className="flex justify-between items-end">
                  <div className="space-y-2">
                    <span className="text-[10px] uppercase tracking-[0.5em] text-syn-gold font-bold">Gestão de Ativos</span>
                    <h1 className="text-6xl font-serif tracking-tight">Startups</h1>
                  </div>
                  <button 
                    onClick={() => setEditingStartup({ featured: false, tags: [], createdAt: serverTimestamp() })}
                    className="bg-syn-dark text-syn-bg px-10 py-5 rounded-full flex items-center gap-3 text-[10px] uppercase tracking-widest font-bold hover:bg-syn-gold hover:text-syn-dark transition-all shadow-xl"
                  >
                    <Plus className="w-4 h-4" /> Registar Nova Startup
                  </button>
                </header>

                <div className="bg-white rounded-[3.5rem] border border-syn-dark/5 shadow-sm overflow-hidden">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-syn-bg/50 text-[10px] uppercase tracking-[0.3em] font-extrabold text-syn-dark/40 border-b border-syn-dark/5">
                        <th className="px-12 py-8">Entidade</th>
                        <th className="px-12 py-8">Classificação</th>
                        <th className="px-12 py-8">Status Site</th>
                        <th className="px-12 py-8 text-right">Controle</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-syn-dark/5">
                      {startups.map((s) => (
                        <tr key={s.id} className="group hover:bg-syn-bg/30 transition-colors">
                          <td className="px-12 py-10">
                            <div className="flex items-center gap-6">
                               <div className="w-12 h-12 bg-syn-bg rounded-2xl overflow-hidden border border-syn-dark/5">
                                  {s.logoUrl && <img src={s.logoUrl} className="w-full h-full object-cover" alt="" />}
                               </div>
                               <div>
                                  <p className="font-serif text-2xl tracking-tighter">{s.name}</p>
                                  <p className="text-[10px] text-syn-dark/40 uppercase tracking-widest mt-1">ID: {s.id.slice(0,8)}</p>
                               </div>
                            </div>
                          </td>
                          <td className="px-12 py-10">
                            <span className="text-[10px] bg-syn-dark text-syn-bg px-3 py-1.5 rounded-full uppercase font-bold tracking-widest">
                               {s.category}
                            </span>
                          </td>
                          <td className="px-12 py-10">
                            {s.featured ? (
                              <span className="flex items-center gap-2 text-[10px] font-bold text-syn-gold uppercase tracking-widest">
                                 <div className="w-1.5 h-1.5 rounded-full bg-syn-gold" /> Em Destaque
                              </span>
                            ) : (
                              <span className="text-[10px] font-bold text-syn-dark/20 uppercase tracking-widest">Padrão</span>
                            )}
                          </td>
                          <td className="px-12 py-10 text-right">
                            <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button onClick={() => setEditingStartup(s)} className="p-3 hover:bg-syn-dark hover:text-syn-bg rounded-xl transition-colors border border-syn-dark/5">
                                 <Edit2 className="w-4 h-4" />
                              </button>
                              <button onClick={() => handleDeleteStartup(s.id)} className="p-3 hover:bg-red-500 hover:text-white rounded-xl transition-colors border border-syn-dark/5">
                                 <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {startups.length === 0 && (
                    <div className="py-40 text-center space-y-6">
                       <div className="w-20 h-20 bg-syn-bg rounded-full flex items-center justify-center mx-auto text-syn-dark/10">
                          <Briefcase className="w-10 h-10" />
                       </div>
                       <p className="text-xl font-serif italic text-syn-dark/30">Nenhum registro encontrado no sistema.</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'ideas' && (
              <div className="space-y-12">
                <header className="flex justify-between items-end">
                  <div className="space-y-2">
                    <span className="text-[10px] uppercase tracking-[0.5em] text-syn-gold font-bold">Horizonte de Ideias</span>
                    <h1 className="text-6xl font-serif tracking-tight">Banco de Investimento</h1>
                  </div>
                  <button 
                    onClick={() => setEditingIdea({ createdAt: serverTimestamp() })}
                    className="bg-syn-dark text-syn-bg px-10 py-5 rounded-full flex items-center gap-3 text-[10px] uppercase tracking-widest font-bold hover:bg-syn-gold hover:text-syn-dark transition-all shadow-xl"
                  >
                    <Plus className="w-4 h-4" /> Nova Tese de Ideia
                  </button>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                   {ideas.map((idea, i) => (
                     <div key={idea.id} className="bg-white p-12 rounded-[4rem] border border-syn-dark/5 flex flex-col justify-between group hover:border-syn-gold/20 transition-all shadow-sm">
                        <div>
                          <div className="flex justify-between items-start mb-10">
                             <div className="flex items-center gap-4">
                                <span className="text-[10px] font-bold text-syn-dark/20">CASE 0{i+1}</span>
                                <span className="text-[10px] uppercase font-bold text-syn-gold tracking-[0.2em] border border-syn-gold/20 px-3 py-1 rounded-full">{idea.category}</span>
                             </div>
                             <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                               <button onClick={() => setEditingIdea(idea)} className="p-3 hover:bg-syn-bg rounded-xl border border-syn-dark/5 transition-all"><Edit2 className="w-4 h-4" /></button>
                               <button onClick={async () => { if(confirm('Excluir esta ideia?')) await deleteDoc(doc(db, 'ideas', idea.id)); fetchData(); }} className="p-3 hover:bg-red-50 text-red-500 rounded-xl border border-red-100 transition-all"><Trash2 className="w-4 h-4" /></button>
                             </div>
                          </div>
                          <h4 className="text-4xl font-serif mb-6 leading-tight tracking-tighter">{idea.title}</h4>
                          <p className="text-lg text-syn-dark/60 font-light italic leading-relaxed line-clamp-4">{idea.description}</p>
                        </div>
                        <div className="mt-12 flex justify-end">
                           <div className="w-12 h-12 rounded-full bg-syn-bg flex items-center justify-center group-hover:bg-syn-dark group-hover:text-syn-bg transition-all">
                              <Compass className="w-5 h-5" />
                           </div>
                        </div>
                     </div>
                   ))}
                   {ideas.length === 0 && (
                     <div className="col-span-full py-40 border border-dashed border-syn-dark/10 rounded-[4rem] text-center space-y-6">
                        <div className="w-20 h-20 bg-syn-bg rounded-full flex items-center justify-center mx-auto text-syn-dark/10">
                           <Compass className="w-10 h-10" />
                        </div>
                        <p className="text-xl font-serif italic text-syn-dark/30">Nenhuma tese de ideia arquivada ainda.</p>
                     </div>
                   )}
                </div>
              </div>
            )}

            {activeTab === 'chat' && (
              <div className="space-y-12 h-[calc(100vh-140px)]">
                 <header className="flex justify-between items-end flex-shrink-0">
                  <div className="space-y-2">
                    <span className="text-[10px] uppercase tracking-[0.5em] text-syn-gold font-bold">Comunicações Diretas</span>
                    <h1 className="text-6xl font-serif tracking-tight">Suporte Admin</h1>
                  </div>
                </header>

                <div className="flex-grow flex gap-12 h-full overflow-hidden">
                  {/* Thread List */}
                  <div className="w-96 bg-white rounded-[3.5rem] border border-syn-dark/5 flex flex-col overflow-hidden shadow-sm">
                    <div className="p-10 border-b border-syn-dark/5 bg-syn-bg/30">
                      <div className="relative">
                        <Search className="absolute left-0 top-1/2 -translate-y-1/2 w-4 h-4 text-syn-dark/20" />
                        <input type="text" placeholder="Buscar utilizador..." className="w-full pl-8 bg-transparent text-[10px] uppercase tracking-widest font-bold focus:outline-none" />
                      </div>
                    </div>
                    <div className="flex-grow overflow-y-auto divide-y divide-syn-dark/5">
                      {chatUsers.map((u) => (
                        <button
                          key={u.userId}
                          onClick={() => setSelectedUserId(u.userId)}
                          className={`w-full p-10 text-left transition-all hover:bg-syn-bg ${
                            selectedUserId === u.userId ? 'bg-syn-bg' : ''
                          }`}
                        >
                          <div className="flex items-center gap-4 mb-2">
                             <div className="w-8 h-8 rounded-full bg-syn-dark text-syn-gold flex items-center justify-center text-[10px] font-bold">
                                {u.userName.charAt(0)}
                             </div>
                             <p className="font-bold text-sm tracking-tight">{u.userName}</p>
                          </div>
                          <p className="text-[9px] text-syn-dark/30 uppercase tracking-[0.2em] font-bold">Ref: {u.userId.slice(0, 12)}</p>
                        </button>
                      ))}
                      {chatUsers.length === 0 && (
                        <div className="p-16 text-center text-syn-dark/30 italic text-sm font-serif">Aguardando contatos...</div>
                      )}
                    </div>
                  </div>

                  {/* Thread View */}
                  <div className="flex-grow bg-white rounded-[3.5rem] border border-syn-dark/5 flex flex-col overflow-hidden shadow-sm relative">
                    {selectedUserId ? (
                      <>
                        <div className="p-10 border-b border-syn-dark/5 flex justify-between items-center bg-syn-dark text-syn-bg">
                           <div className="flex items-center gap-6">
                              <div className="w-12 h-12 rounded-2xl bg-syn-gold/20 flex items-center justify-center text-syn-gold">
                                 <Mail className="w-6 h-6" />
                              </div>
                              <div>
                                 <p className="font-serif text-2xl tracking-tighter">Conversa com {chatUsers.find(u => u.userId === selectedUserId)?.userName}</p>
                                 <p className="text-[10px] uppercase font-bold text-syn-gold tracking-[0.4em] mt-1">Sessão Segura Ativa</p>
                              </div>
                           </div>
                           <button onClick={() => setSelectedUserId(null)} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                              <X className="w-6 h-6" />
                           </button>
                        </div>
                        <div ref={chatScrollRef} className="flex-grow p-12 overflow-y-auto space-y-8 bg-syn-bg/10">
                          {selectedUserMessages.map((m) => (
                            <div key={m.id} className={`flex ${m.fromAdmin ? 'justify-end' : 'justify-start'}`}>
                              <div className={`max-w-[65%] space-y-2 ${m.fromAdmin ? 'text-right' : ''}`}>
                                 <div className={`p-6 rounded-3xl text-sm leading-relaxed ${
                                   m.fromAdmin 
                                     ? 'bg-syn-dark text-syn-bg shadow-xl' 
                                     : 'bg-white border border-syn-dark/5 text-syn-dark'
                                 }`}>
                                   {m.text}
                                 </div>
                                 <p className="text-[8px] uppercase font-bold text-syn-dark/20 tracking-widest px-2">
                                    {m.fromAdmin ? 'Admin Respondeu' : 'Utilizador Enviou'}
                                 </p>
                              </div>
                            </div>
                          ))}
                        </div>
                        <form onSubmit={handleSendReply} className="p-10 bg-white border-t border-syn-dark/5 flex gap-6">
                          <input 
                            type="text" 
                            value={replyText}
                            onChange={(e) => setReplyText(e.target.value)}
                            placeholder="Inserir resposta técnica..."
                            className="flex-grow bg-syn-bg p-5 rounded-2xl text-sm focus:outline-none border border-transparent focus:border-syn-gold transition-all"
                          />
                          <button 
                            type="submit"
                            className="bg-syn-dark text-syn-gold w-16 h-16 rounded-2xl flex items-center justify-center hover:bg-syn-gold hover:text-syn-dark transition-all shadow-lg"
                          >
                            <Send className="w-5 h-5" />
                          </button>
                        </form>
                      </>
                    ) : (
                      <div className="flex-grow flex flex-col items-center justify-center p-20 text-center space-y-10">
                         <div className="w-32 h-32 bg-syn-bg rounded-[2.5rem] flex items-center justify-center text-syn-dark/5">
                            <Mail className="w-16 h-16" />
                         </div>
                         <div className="space-y-4">
                          <h3 className="font-serif text-4xl tracking-tighter">Central de Atendimento</h3>
                          <p className="text-syn-dark/40 max-w-md mx-auto text-lg font-light leading-relaxed">
                            Selecione uma conversa pendente para iniciar o diálogo estratégico com os utilizadores.
                          </p>
                         </div>
                         <div className="pt-8 grid grid-cols-2 gap-4 w-full max-w-md">
                            <div className="p-6 bg-syn-bg/50 rounded-3xl border border-syn-dark/5">
                               <p className="text-2xl font-serif">{chatUsers.length}</p>
                               <p className="text-[9px] uppercase font-bold text-syn-dark/30 tracking-widest">Total Threads</p>
                            </div>
                            <div className="p-6 bg-syn-bg/50 rounded-3xl border border-syn-dark/5">
                               <p className="text-2xl font-serif">--</p>
                               <p className="text-[9px] uppercase font-bold text-syn-dark/30 tracking-widest">Resolução Média</p>
                            </div>
                         </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Modals */}
        {editingStartup && (
           <StartupEditor editingStartup={editingStartup} setEditingStartup={setEditingStartup} handleSaveStartup={handleSaveStartup} saving={saving} />
        )}
        {editingIdea && (
           <IdeaEditor editingIdea={editingIdea} setEditingIdea={setEditingIdea} handleSaveIdea={handleSaveIdea} saving={saving} />
        )}
      </main>
    </div>
  );
}

// Sub-components for cleaner codebase
const StartupEditor = ({ editingStartup, setEditingStartup, handleSaveStartup, saving }: any) => (
  <div className="fixed inset-0 z-[100] flex items-center justify-center p-8 bg-syn-dark/90 backdrop-blur-md">
    <motion.div 
      initial={{ scale: 0.95, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className="bg-white w-full max-w-4xl rounded-[4rem] p-16 overflow-y-auto max-h-[90vh] space-y-12 relative shadow-2xl"
    >
      <div className="flex justify-between items-start mb-4">
        <div>
           <span className="text-[10px] uppercase tracking-[0.5em] text-syn-gold font-bold">Módulo de Edição</span>
           <h2 className="text-5xl font-serif tracking-tighter mt-2">{editingStartup.id ? 'Refinar' : 'Arquivar'} Startup</h2>
        </div>
        <button onClick={() => setEditingStartup(null)} className="p-3 bg-syn-bg hover:bg-syn-dark hover:text-syn-bg rounded-full transition-all">
          <X className="w-6 h-6" />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-12">
        <Input label="Denominação da Startup" value={editingStartup.name || ''} onChange={(v:any) => setEditingStartup({...editingStartup, name: v})} />
        <Select 
          label="Tese / Categoria" 
          value={editingStartup.category || 'Tecnologia'} 
          options={['Tecnologia', 'Finanças', 'Social', 'IA']} 
          onChange={(v:any) => setEditingStartup({...editingStartup, category: v})} 
        />
      </div>
      <Input label="Visão Curta (Tagline)" value={editingStartup.description || ''} onChange={(v:any) => setEditingStartup({...editingStartup, description: v})} />
      <div className="grid grid-cols-2 gap-12">
        <Input label="Ponto de Acesso (Website URL)" value={editingStartup.websiteUrl || ''} onChange={(v:any) => setEditingStartup({...editingStartup, websiteUrl: v})} />
        <Input label="Identidade Visual (Logo URL)" value={editingStartup.logoUrl || ''} onChange={(v:any) => setEditingStartup({...editingStartup, logoUrl: v})} />
      </div>
      
      <div className="space-y-4">
        <label className="text-[10px] uppercase font-bold tracking-[0.4em] text-syn-dark/30 ml-2">Manuscrito do Case Study (Markdown)</label>
        <textarea 
          className="w-full bg-syn-bg p-8 rounded-[2rem] text-sm font-light min-h-[300px] focus:outline-none border border-transparent focus:border-syn-gold transition-all"
          value={editingStartup.content || ''}
          onChange={e => setEditingStartup({...editingStartup, content: e.target.value})}
          placeholder="Descreva a jornada técnica e estratégica..."
        />
      </div>

      <div className="flex items-center gap-6 p-8 bg-syn-bg/50 rounded-3xl border border-syn-dark/5">
         <div className="relative inline-flex items-center cursor-pointer">
            <input 
              type="checkbox" 
              checked={editingStartup.featured} 
              onChange={e => setEditingStartup({...editingStartup, featured: e.target.checked})} 
              className="sr-only peer"
            />
            <div className="w-14 h-8 bg-syn-dark/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-syn-gold"></div>
         </div>
         <div>
            <p className="text-sm font-bold uppercase tracking-widest">Exposição Premium</p>
            <p className="text-[10px] text-syn-dark/40 font-bold uppercase tracking-widest mt-0.5">Destacar este ativo na página inicial do ecossistema</p>
         </div>
      </div>

      <button 
        onClick={handleSaveStartup}
        disabled={saving}
        className="w-full bg-syn-dark text-syn-gold py-6 rounded-[2rem] font-bold uppercase tracking-[0.5em] text-[10px] hover:bg-syn-gold hover:text-syn-dark transition-all flex items-center justify-center gap-3 shadow-2xl"
      >
        {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />} Sincronizar Startup com Banco de Dados
      </button>
    </motion.div>
  </div>
);

const IdeaEditor = ({ editingIdea, setEditingIdea, handleSaveIdea, saving }: any) => (
  <div className="fixed inset-0 z-[100] flex items-center justify-center p-8 bg-syn-dark/90 backdrop-blur-md">
    <motion.div 
      initial={{ scale: 0.95, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className="bg-white w-full max-w-2xl rounded-[4rem] p-16 space-y-12 relative shadow-2xl"
    >
      <div className="flex justify-between items-start">
        <div className="space-y-1">
           <span className="text-[10px] uppercase tracking-[0.5em] text-syn-gold font-bold">Módulo de Tese</span>
           <h2 className="text-5xl font-serif tracking-tighter">{editingIdea.id ? 'Editar' : 'Formalizar'} Ideia</h2>
        </div>
        <button onClick={() => setEditingIdea(null)} className="p-3 bg-syn-bg hover:bg-syn-dark hover:text-syn-bg rounded-full transition-all">
           <X className="w-6 h-6" />
        </button>
      </div>

      <div className="space-y-10">
        <Input label="Título da Tese" value={editingIdea.title || ''} onChange={(v:any) => setEditingIdea({...editingIdea, title: v})} />
        <Select 
            label="Enquadramento do Setor" 
            value={editingIdea.category || 'Tecnologia'} 
            options={['Tecnologia', 'Finanças', 'Social', 'IA']} 
            onChange={(v:any) => setEditingIdea({...editingIdea, category: v})} 
          />
        <div className="space-y-4">
        <label className="text-[10px] uppercase font-bold tracking-[0.4em] text-syn-dark/30 ml-2">Manuscrito Descritivo</label>
        <textarea 
          className="w-full bg-syn-bg p-8 rounded-[2.5rem] text-sm font-light min-h-[200px] focus:outline-none border border-transparent focus:border-syn-gold transition-all"
          value={editingIdea.description || ''}
          onChange={e => setEditingIdea({...editingIdea, description: e.target.value})}
          placeholder="Argumentos que validam esta oportunidade de mercado..."
        />
      </div>
      <button 
        onClick={handleSaveIdea}
        disabled={saving}
        className="w-full bg-syn-dark text-syn-gold py-6 rounded-[2rem] font-bold uppercase tracking-[0.4em] text-[10px] hover:bg-syn-gold hover:text-syn-dark transition-all flex items-center justify-center gap-3 shadow-xl"
      >
        {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />} Arrumar Tese no Acervo
      </button>
    </div>
    </motion.div>
  </div>
);

const Input = ({ label, value, onChange, type = 'text' }: any) => (
  <div className="space-y-4 w-full group">
    <label className="text-[10px] uppercase font-bold tracking-[0.4em] text-syn-dark/30 ml-2 group-focus-within:text-syn-gold transition-colors">{label}</label>
    <input 
      type={type} 
      value={value} 
      onChange={e => onChange(e.target.value)} 
      className="w-full bg-syn-bg p-6 rounded-2xl text-sm font-medium focus:outline-none border border-transparent focus:border-syn-gold transition-all"
    />
  </div>
);

const Select = ({ label, value, options, onChange }: any) => (
  <div className="space-y-4 w-full group">
    <label className="text-[10px] uppercase font-bold tracking-[0.4em] text-syn-dark/30 ml-2 group-focus-within:text-syn-gold transition-colors">{label}</label>
    <div className="relative">
      <select 
        value={value} 
        onChange={e => onChange(e.target.value)} 
        className="w-full bg-syn-bg p-6 rounded-2xl text-sm font-bold uppercase tracking-[0.3em] focus:outline-none border border-transparent focus:border-syn-gold transition-all appearance-none bg-no-repeat bg-[right_1.5rem_center]"
        style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%23C5B358' %3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`, backgroundSize: '1.4em' }}
      >
        {options.map((o: any) => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  </div>
);
