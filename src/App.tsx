import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Menu, X, ArrowUpRight, Github, Twitter, Linkedin, Instagram, ExternalLink, LogIn, User as UserIcon } from 'lucide-react';
import { useState, useEffect } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth, loginWithGoogle } from './lib/firebase';
import Home from './pages/Home';
import Startups from './pages/Startups';
import StartupDetail from './pages/StartupDetail';
import About from './pages/About';
import Explore from './pages/Explore';
import Contact from './pages/Contact';
import Admin from './pages/Admin';
import Chat from './components/Chat';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const location = useLocation();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => setUser(u));
    return () => unsubscribe();
  }, []);

  const ADMIN_EMAILS = ['laerciowalter0@gmail.com', 'claudioagostinho52@gmail.com'];

  const links = [
    { name: 'Startups', path: '/startups' },
    { name: 'Sobre', path: '/sobre' },
    { name: 'Explorar', path: '/explorar' },
    { name: 'Contato', path: '/contato' },
  ];

  const isAdmin = user && ADMIN_EMAILS.includes(user.email || '');

  return (
    <nav className="fixed top-0 left-0 w-full z-50 bg-syn-bg/80 backdrop-blur-md border-b border-syn-dark/5">
      <div className="max-w-7xl mx-auto px-6 h-24 flex items-center justify-between">
        <Link to="/" className="text-3xl font-serif tracking-tighter font-bold">
          SYNETRUS
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center space-x-12">
          {links.map((link) => (
            <Link
              key={link.name}
              to={link.path}
              className={`text-[10px] font-bold uppercase tracking-[0.2em] transition-colors hover:text-syn-gold ${
                location.pathname === link.path ? 'text-syn-gold' : 'text-syn-dark/60'
              }`}
            >
              {link.name}
            </Link>
          ))}
          
          {isAdmin && (
            <Link 
              to="/admin-secret-portal" 
              className="text-[10px] font-bold uppercase tracking-[0.2em] text-syn-gold hover:text-syn-dark transition-colors"
            >
              Admin Panel
            </Link>
          )}

          <div className="h-4 w-px bg-syn-dark/10" />

          {user ? (
            <div className="flex items-center gap-4">
               <img src={user.photoURL || ''} alt={user.displayName || ''} className="w-8 h-8 rounded-full border border-syn-dark/5" />
               <button onClick={() => auth.signOut()} className="text-[10px] font-bold uppercase tracking-widest text-syn-dark/40 hover:text-syn-dark transition-colors">Sair</button>
            </div>
          ) : (
            <button 
              onClick={loginWithGoogle}
              className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-syn-dark hover:text-syn-gold transition-colors"
            >
              Entrar <LogIn className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Mobile Toggle */}
        <button onClick={() => setIsOpen(!isOpen)} className="md:hidden">
          {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-20 left-0 w-full bg-syn-bg border-b border-syn-dark/5 md:hidden"
          >
            <div className="flex flex-col p-8 space-y-6">
              {links.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  onClick={() => setIsOpen(false)}
                  className="text-xl font-serif font-medium"
                >
                  {link.name}
                </Link>
              ))}
              {isAdmin && (
                <Link
                  to="/admin-secret-portal"
                  onClick={() => setIsOpen(false)}
                  className="text-xl font-serif font-medium text-syn-gold"
                >
                  Admin Panel
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

const Footer = () => (
  <footer className="bg-syn-dark text-syn-bg py-24 px-6">
    <div className="max-w-7xl mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-16">
        <div>
          <h2 className="text-3xl font-serif mb-6">SYNETRUS</h2>
          <p className="text-syn-bg/60 leading-relaxed max-w-sm">
            Conectando inovação, tecnologia e empreendedorismo para transformar ideias em realidades disruptivas.
          </p>
        </div>
        <div className="space-y-4">
          <p className="text-xs uppercase tracking-widest text-syn-bg/40 font-semibold">Explorar</p>
          <div className="flex flex-col space-y-2">
            <Link to="/startups" className="hover:text-syn-gold transition-colors">Startups</Link>
            <Link to="/sobre" className="hover:text-syn-gold transition-colors">Sobre Nós</Link>
            <Link to="/explorar" className="hover:text-syn-gold transition-colors">Ideias</Link>
          </div>
        </div>
        <div className="space-y-4">
          <p className="text-xs uppercase tracking-widest text-syn-bg/40 font-semibold">Social</p>
          <div className="flex space-x-6">
            <a href="https://www.instagram.com/synetrus?igsh=aDB4cjRvNWVlOHJs" target="_blank" rel="noopener noreferrer" className="hover:text-syn-gold transition-colors"><Instagram className="w-5 h-5" /></a>
            <a href="#" className="hover:text-syn-gold transition-colors"><Twitter className="w-5 h-5" /></a>
            <a href="#" className="hover:text-syn-gold transition-colors"><Linkedin className="w-5 h-5" /></a>
            <a href="#" className="hover:text-syn-gold transition-colors"><Github className="w-5 h-5" /></a>
          </div>
        </div>
      </div>
      <div className="mt-24 pt-8 border-t border-syn-bg/10 flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0 text-sm text-syn-bg/40">
        <p>© 2026 Synetrus. Todos os direitos reservados.</p>
        <p className="font-serif italic italic-small tracking-tight">Onde startups ganham vida.</p>
      </div>
    </div>
  </footer>
);

export default function App() {
  return (
    <Router>
      <div className="min-h-screen flex flex-col pt-20">
        <Navbar />
        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/startups" element={<Startups />} />
            <Route path="/startups/:id" element={<StartupDetail />} />
            <Route path="/sobre" element={<About />} />
            <Route path="/explorar" element={<Explore />} />
            <Route path="/contato" element={<Contact />} />
            <Route path="/admin-secret-portal" element={<Admin />} />
          </Routes>
        </main>
        <Chat />
        <Footer />
      </div>
    </Router>
  );
}
