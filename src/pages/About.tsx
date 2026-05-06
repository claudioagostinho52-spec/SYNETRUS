import { motion } from 'motion/react';
import { Target, Shield, Cpu, Users } from 'lucide-react';

export default function About() {
  const values = [
    { icon: Target, title: 'Missão', text: 'Impulsionar o ecossistema empreendedor global através de conexões inteligentes e tecnologia disruptiva.' },
    { icon: Shield, title: 'Excelência', text: 'Buscamos o mais alto padrão em cada startup que mentoramos e em cada parceria que firmamos.' },
    { icon: Cpu, title: 'Inovação', text: 'Não apenas acompanhamos as tendências, nós as antecipamos e as moldamos em negócios viáveis.' },
    { icon: Users, title: 'Comunidade', text: 'Acreditamos no poder da colaboração entre mentes brilhantes para resolver desafios complexos.' }
  ];

  return (
    <div className="pb-32">
      {/* Editorial Header */}
      <section className="pt-32 pb-24 px-6 border-b border-syn-dark/5">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-end">
            <div className="space-y-12">
              <span className="text-xs uppercase tracking-[0.3em] text-syn-gold font-bold">Nossa Herança</span>
              <h1 className="text-7xl md:text-9xl font-serif tracking-tight leading-[0.9]">
                Pioneirismo <br />
                <span className="italic font-light">Digital.</span>
              </h1>
            </div>
            <div className="max-w-md">
              <p className="text-xl text-syn-dark/60 leading-relaxed font-light">
                A Synetrus nasceu da necessidade de um hub que falasse a língua da inovação real, sem burocracia, com foco total no impacto.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Story Section */}
      <section className="py-32 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
            <div className="lg:col-span-5">
              <div className="sticky top-32 space-y-8">
                <h2 className="text-5xl font-serif">A História da Synetrus</h2>
                <div className="w-20 h-1 bg-syn-gold" />
                <p className="text-syn-dark/60 leading-relaxed italic">
                  "Inovação não é apenas sobre tecnologia, é sobre como as pessoas interagem com o futuro."
                </p>
              </div>
            </div>
            <div className="lg:col-span-7 space-y-12 text-lg text-syn-dark/80 leading-relaxed">
              <p>
                Fundada por um grupo de empreendedores seriais e entusiastas de tecnologia, a Synetrus começou como um pequeno grupo de mentoria em 2021. Percebemos que muitas ideias geniais morriam não por falta de qualidade, mas por falta do ecossistema correto.
              </p>
              <p>
                Hoje, somos um porto seguro para mentes brilhantes. Nosso diferencial reside na curadoria rigorosa e na aplicação de inteligência artificial para otimizar processos de go-to-market.
              </p>
              <p>
                Não somos apenas investidores; somos co-construtores de sonhos digitais. Combinamos o rigor do design editorial com a velocidade do desenvolvimento ágil.
              </p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 pt-12">
                {values.map((v, i) => (
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    viewport={{ once: true }}
                    key={v.title} 
                    className="p-8 bg-white border border-syn-dark/5 rounded-3xl"
                  >
                    <v.icon className="w-8 h-8 text-syn-gold mb-4" />
                    <h4 className="text-xl font-serif mb-2">{v.title}</h4>
                    <p className="text-sm text-syn-dark/60">{v.text}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Large Visual Section */}
      <section className="px-6">
        <div className="max-w-7xl mx-auto h-[70vh] rounded-[4rem] overflow-hidden relative group">
          <img 
            src="https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=2069" 
            alt="Office" 
            className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-syn-dark/20" />
          <div className="absolute bottom-12 left-12">
             <div className="bg-syn-bg p-8 md:p-12 rounded-[2rem] max-w-sm">
                <h3 className="text-3xl font-serif mb-4">Nosso Workspace</h3>
                <p className="text-syn-dark/60 text-sm">Um ambiente projetado para fomentar a criatividade e a colaboração técnica.</p>
             </div>
          </div>
        </div>
      </section>
    </div>
  );
}
