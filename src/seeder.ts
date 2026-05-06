import { collection, addDoc, serverTimestamp, getDocs, doc, setDoc, getDoc } from 'firebase/firestore';
import { db } from './lib/firebase';

const sampleStartups = [
  {
    name: "Aether IA",
    category: "IA",
    description: "Plataforma de processamento de linguagem natural voltada para o setor jurídico de alta complexidade.",
    content: "## Aether IA\n\nA Aether IA está revolucionando como escritórios de advocacia gerenciam grandes volumes de documentos. Utilizando uma arquitetura proprietária de LLM, conseguimos extrair insights críticos que ferramentas genéricas ignoram.\n\n### Impacto\n- Redução de 70% no tempo de revisão contratual.\n- Precisão de 99.4% em detecção de riscos regulatórios.\n\n### Visão\nSer o cérebro assistente padrão para todos os grandes litígios globais até 2028.",
    tags: ["legaltech", "AI", "SaaS"],
    featured: true,
    logoUrl: "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&q=80&w=800",
    websiteUrl: "https://aether-ia.example"
  },
  {
    name: "FlowBank",
    category: "Finanças",
    description: "O banco digital focado inteiramente na economia criativa e em criadores de conteúdo global.",
    content: "## FlowBank\n\nNascemos para servir aqueles que os bancos tradicionais não entendem. Rendimentos variáveis, contratos de licenciamento e royalties são nossa especialidade.\n\n### Diferenciais\n- Antecipação de royalties em 24h.\n- Cartão metálico exclusivo.\n- Consultoria Tributária Integrada.",
    tags: ["fintech", "creatoreconomy", "banking"],
    featured: true,
    logoUrl: "https://images.unsplash.com/photo-1550565118-3d1428df4a78?auto=format&fit=crop&q=80&w=800",
    websiteUrl: "https://flowbank.example"
  },
  {
    name: "Verda Energy",
    category: "Tecnologia",
    description: "Soluções de armazenamento de energia em escala industrial para grids de cidades inteligentes.",
    content: "## Verda Energy\n\nA Verda resolve o gargalo da intermitência em energias renováveis. Nossas baterias de estado sólido são 4x mais eficientes que o padrão de mercado.\n\n### Tecnologia\nUtilizamos materiais sustentáveis e um sistema de resfriamento passivo inovador.",
    tags: ["greentech", "energy", "hardware"],
    featured: true,
    logoUrl: "https://images.unsplash.com/photo-1509391366360-fe5bb58583bb?auto=format&fit=crop&q=80&w=800",
    websiteUrl: "https://verda.example"
  }
];

const sampleIdeas = [
  { title: "Marketplace de Créditos de Carbono para PMEs", category: "Social", description: "Uma plataforma simplificada para que pequenas e médias empresas possam compensar sua pegada de carbono de forma transparente." },
  { title: "IA para Otimização de Logística Reversa", category: "IA", description: "Algoritmo que reduz o custo de devoluções no e-commerce através de redistribuição inteligente." },
  { title: "Protocolo DeFi para Micro-empréstimos Agrícolas", category: "Finanças", description: "Conectando investidores urbanos a produtores rurais através de smart contracts." }
];

export const seedDatabase = async () => {
  const sSnap = await getDocs(collection(db, 'startups'));
  if (sSnap.empty) {
    console.log('Seeding startups...');
    for (const s of sampleStartups) {
      await addDoc(collection(db, 'startups'), { ...s, createdAt: serverTimestamp() });
    }
  }

  const iSnap = await getDocs(collection(db, 'ideas'));
  if (iSnap.empty) {
    console.log('Seeding ideas...');
    for (const i of sampleIdeas) {
      await addDoc(collection(db, 'ideas'), { ...i, createdAt: serverTimestamp() });
    }
  }

  const statRef = doc(db, 'stats', 'global');
  const statSnap = await getDoc(statRef);
  if (!statSnap.exists()) {
    await setDoc(statRef, { views: 1240, lastUpdated: serverTimestamp() });
  }

  console.log('Database seeded successfully.');
};
