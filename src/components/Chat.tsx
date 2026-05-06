import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageCircle, X, Send, User, ShieldCheck } from 'lucide-react';
import { 
  collection, query, where, orderBy, onSnapshot, addDoc, serverTimestamp 
} from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { Message } from '../types';

export default function Chat() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const user = auth.currentUser;

  useEffect(() => {
    if (!user || !isOpen) return;

    const q = query(
      collection(db, 'messages'),
      where('userId', '==', user.uid),
      orderBy('timestamp', 'asc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setMessages(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Message)));
      setTimeout(() => scrollRef.current?.scrollTo(0, scrollRef.current.scrollHeight), 100);
    });

    return () => unsubscribe();
  }, [user, isOpen]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || !user) return;

    setLoading(true);
    try {
      await addDoc(collection(db, 'messages'), {
        userId: user.uid,
        userName: user.displayName || 'Usuário',
        text,
        fromAdmin: false,
        timestamp: serverTimestamp()
      });
      setText('');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className="fixed bottom-8 right-8 w-16 h-16 bg-syn-dark text-syn-gold rounded-full flex items-center justify-center shadow-2xl z-[100] transition-transform hover:scale-110"
      >
        <MessageCircle className="w-8 h-8" />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 100, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 100, scale: 0.9 }}
            className="fixed bottom-32 right-8 w-[400px] h-[600px] bg-white rounded-[2rem] shadow-2xl z-[100] flex flex-col border border-syn-dark/5 overflow-hidden"
          >
            {/* Header */}
            <div className="bg-syn-dark p-6 text-syn-bg flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-syn-gold/20 rounded-full flex items-center justify-center text-syn-gold">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-serif text-lg font-medium">Suporte Synetrus</h3>
                  <p className="text-[10px] uppercase font-bold text-syn-gold">Fale com o Fundador</p>
                </div>
              </div>
              <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-white/10 rounded-full">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="flex-grow p-6 overflow-y-auto space-y-4 bg-syn-bg/20">
              {messages.length === 0 && (
                <div className="text-center py-20 space-y-4">
                  <div className="w-12 h-12 bg-syn-dark/5 rounded-full flex items-center justify-center mx-auto text-syn-dark/20">
                    <MessageCircle className="w-6 h-6" />
                  </div>
                  <p className="text-sm text-syn-dark/40 font-serif italic">Inicie uma conversa diretamente com nossa equipe estratégica.</p>
                </div>
              )}
              {messages.map((m) => (
                <div key={m.id} className={`flex ${m.fromAdmin ? 'justify-start' : 'justify-end'}`}>
                  <div className={`max-w-[80%] p-4 rounded-2xl text-sm ${
                    m.fromAdmin 
                      ? 'bg-white border border-syn-dark/5 text-syn-dark' 
                      : 'bg-syn-dark text-syn-bg'
                  }`}>
                    {m.text}
                  </div>
                </div>
              ))}
            </div>

            {/* Input */}
            <form onSubmit={handleSend} className="p-6 bg-white border-t border-syn-dark/5 flex gap-3">
              <input 
                type="text" 
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Escreva sua mensagem..."
                className="flex-grow bg-syn-bg/50 p-4 rounded-xl text-sm focus:outline-none focus:border-syn-gold border border-transparent"
              />
              <button 
                type="submit"
                disabled={loading}
                className="w-12 h-12 bg-syn-dark text-syn-gold rounded-xl flex items-center justify-center disabled:opacity-50"
              >
                <Send className="w-5 h-5" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
