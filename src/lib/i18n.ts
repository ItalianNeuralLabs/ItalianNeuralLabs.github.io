import type { Lang } from './blog';

export const UI = {
  it: {
    siteTitle: 'Italian Neural Labs',
    tagline: 'Appunti e articoli su intelligenza artificiale, reti neurali e ricerca aperta.',
    nav: { home: 'Home', blog: 'Blog', tags: 'Tag', about: 'Chi siamo' },
    latestPosts: 'Ultimi articoli',
    allPosts: 'Tutti gli articoli',
    readMore: 'Leggi',
    searchPlaceholder: 'Cerca tra gli articoli…',
    searchEmpty: 'Nessun articolo trovato.',
    publishedOn: 'Pubblicato il',
    updatedOn: 'Aggiornato il',
    by: 'di',
    onThisPage: 'In questa pagina',
    tags: 'Tag',
    otherLanguage: 'English version',
    rss: 'Feed RSS',
    footerNote: '© Italian Neural Labs — blog per pensieri sull\'intelligenza artificiale.',
    notFoundTitle: 'Pagina non trovata',
    notFoundBody: 'La pagina che stai cercando non esiste (o è stata spostata).',
    backHome: 'Torna alla home',
    aboutTitle: 'Chi siamo',
    aboutBody: [
      'Italian Neural Labs è un progetto editoriale aperto dedicato alle reti neurali e all’intelligenza artificiale: tutorial, spiegazioni tecniche e note di ricerca, in italiano e in inglese.',
    ],
    home: {
      badge: 'Laboratorio aperto su IA e tecnologia',
      heroPrefix: 'Esploriamo',
      words: ['cutting-edge AI', 'news dal mondo AI', 'reti neurali', 'LLM e agenti', 'IT e sviluppo'],
      ctaPrimary: 'Leggi gli articoli',
      ctaSecondary: 'Chi siamo',
      hint: 'Muovi il cursore sulla rete. Clicca per inviare un segnale.',
      marquee: ['LLM', 'Agenti', 'Multimodale', 'Open source', 'Reasoning', 'RAG', 'MLOps', 'Diffusion', 'Edge AI', 'Sicurezza', 'Benchmark', 'Infrastruttura'],
      playground: {
        title: 'Chiedi al laboratorio',
        subtitle: 'Scegli un argomento: ti raccontiamo di cosa parleremo.',
        window: 'neural-lab ~ prompt',
        choose: 'Scegli un argomento',
        idle: 'Seleziona un argomento per iniziare.',
        thinking: 'Sto elaborando…',
        tokens: 'token',
        cta: 'Vai agli articoli',
        disclaimer: 'Demo simulata: nessun modello reale, solo risposte scritte da noi.',
        topics: [
          {
            id: 'news',
            label: 'AI News',
            prompt: 'Quali novità dal mondo AI seguirete?',
            answer:
              'Seguiremo le novità dal mondo AI: nuovi modelli, rilasci, annunci di aziende e laboratori. Senza rumore: cosa è successo, perché conta e cosa cambia davvero per chi sviluppa.',
          },
          {
            id: 'frontier',
            label: 'Cutting-edge AI',
            prompt: 'Cosa c’è di nuovo nei modelli di frontiera?',
            answer:
              'Esploreremo i modelli di nuova generazione: architetture, ragionamento, agenti e capacità multimodali. Con esempi pratici e spiegazioni tecniche leggibili.',
          },
          {
            id: 'research',
            label: 'Ricerca e paper',
            prompt: 'Parlate anche di ricerca e paper?',
            answer:
              'Sì: note di lettura sui paper più interessanti, algoritmi spiegati passo per passo e riflessioni su cosa funziona (e cosa no) nella ricerca aperta.',
          },
          {
            id: 'dev',
            label: 'IT e sviluppo',
            prompt: 'E per chi sviluppa software?',
            answer:
              'Tutorial e guide pratiche: integrare l’IA nel software, strumenti per sviluppatori, infrastruttura e MLOps. Codice che puoi eseguire davvero.',
          },
        ],
      },
      topicsSection: {
        title: 'Di cosa scriviamo',
        items: [
          { n: '01', title: 'Cutting-edge AI', body: 'Modelli di nuova generazione, agenti e architetture, spiegati con rigore e con esempi.' },
          { n: '02', title: 'AI News', body: 'Le notizie che contano dal mondo dell’IA, filtrate e contestualizzate.' },
          { n: '03', title: 'Ricerca', body: 'Paper, algoritmi e note di ricerca aperta, dalla teoria alla pratica.' },
          { n: '04', title: 'IT e sviluppo', body: 'Tutorial, strumenti e infrastruttura per portare l’IA nei tuoi progetti.' },
        ],
      },
    },
  },
  en: {
    siteTitle: 'Italian Neural Labs',
    tagline: 'Notes and articles on artificial intelligence, neural networks, and open research.',
    nav: { home: 'Home', blog: 'Blog', tags: 'Tags', about: 'About' },
    latestPosts: 'Latest posts',
    allPosts: 'All posts',
    readMore: 'Read',
    searchPlaceholder: 'Search posts…',
    searchEmpty: 'No posts found.',
    publishedOn: 'Published on',
    updatedOn: 'Updated on',
    by: 'by',
    onThisPage: 'On this page',
    tags: 'Tags',
    otherLanguage: 'Versione italiana',
    rss: 'RSS feed',
    footerNote: '© Italian Neural Labs — blog for AI thoughts.',
    notFoundTitle: 'Page not found',
    notFoundBody: 'The page you are looking for does not exist (or has moved).',
    backHome: 'Back to home',
    aboutTitle: 'About',
    aboutBody: [
      'Italian Neural Labs is an open editorial project about neural networks and artificial intelligence: tutorials, technical explainers, and research notes, in Italian and in English.',
    ],
    home: {
      badge: 'An open lab on AI and technology',
      heroPrefix: 'We explore',
      words: ['cutting-edge AI', 'AI news', 'neural networks', 'LLMs and agents', 'IT and dev'],
      ctaPrimary: 'Read the posts',
      ctaSecondary: 'About us',
      hint: 'Move the cursor over the network. Click to send a signal.',
      marquee: ['LLM', 'Agents', 'Multimodal', 'Open source', 'Reasoning', 'RAG', 'MLOps', 'Diffusion', 'Edge AI', 'Safety', 'Benchmarks', 'Infrastructure'],
      playground: {
        title: 'Ask the lab',
        subtitle: 'Pick a topic and we will tell you what to expect.',
        window: 'neural-lab ~ prompt',
        choose: 'Pick a topic',
        idle: 'Pick a topic to get started.',
        thinking: 'Thinking…',
        tokens: 'tokens',
        cta: 'Go to the posts',
        disclaimer: 'Simulated demo: no real model, just answers written by us.',
        topics: [
          {
            id: 'news',
            label: 'AI News',
            prompt: 'What AI news will you cover?',
            answer:
              'We follow the news from the AI world: new models, releases, announcements from companies and labs. No noise: what happened, why it matters, and what really changes for builders.',
          },
          {
            id: 'frontier',
            label: 'Cutting-edge AI',
            prompt: 'What is new in frontier models?',
            answer:
              'We dig into next-generation models: architectures, reasoning, agents and multimodal capabilities. With practical examples and technical explanations that stay readable.',
          },
          {
            id: 'research',
            label: 'Research & papers',
            prompt: 'Do you cover research and papers?',
            answer:
              'Yes: reading notes on the most interesting papers, algorithms explained step by step, and thoughts on what works (and what does not) in open research.',
          },
          {
            id: 'dev',
            label: 'IT & dev',
            prompt: 'What about software developers?',
            answer:
              'Hands-on tutorials and guides: integrating AI into software, developer tooling, infrastructure and MLOps. Code you can actually run.',
          },
        ],
      },
      topicsSection: {
        title: 'What we write about',
        items: [
          { n: '01', title: 'Cutting-edge AI', body: 'Next-generation models, agents and architectures, explained rigorously with examples.' },
          { n: '02', title: 'AI News', body: 'The news that matters from the AI world, filtered and put in context.' },
          { n: '03', title: 'Research', body: 'Papers, algorithms and open research notes, from theory to practice.' },
          { n: '04', title: 'IT & dev', body: 'Tutorials, tooling and infrastructure to bring AI into your projects.' },
        ],
      },
    },
  },
} as const;

export type UIStrings = (typeof UI)[Lang];

export function ui(lang: Lang): UIStrings {
  return UI[lang];
}
