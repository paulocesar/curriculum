// Curriculum content in Brazilian Portuguese and English.
// Entries marked with `placeholder: true` still need the real details from
// LinkedIn (https://www.linkedin.com/in/paulo-césar-gonçalves-20880478);
// they render with a dashed outline until the flag is removed.
import type { LotUnit } from './forex.ts';
import type { Impact } from './forexNews.ts';
import type { ProjectId } from './projects.ts';

export type Lang = 'pt' | 'en';

export interface Experience {
  company: string;
  role: string;
  period: string;
  location?: string;
  workMode?: string;
  highlights: string[];
  placeholder?: boolean;
}

export interface Education {
  institution: string;
  degree: string;
  period: string;
  placeholder?: boolean;
}

export interface Project {
  name: string;
  url: string;
  tech: string;
  description: string;
}

export interface SkillLevel {
  level: string;
  items: string[];
}

export interface SkillGroup {
  group: string;
  levels: SkillLevel[];
}

export interface Resume {
  ui: {
    title: string;
    summary: string;
    experience: string;
    skills: string;
    projects: string;
    education: string;
    languages: string;
    print: string;
    switchTo: string;
    darkTheme: string;
    placeholderNote: string;
    studies: string;
    resume: string;
    studiesTitle: string;
    studiesNav: string;
    studiesIntro: string;
    subject: string;
    topic: string;
    loading: string;
    loadError: string;
    retry: string;
    staleNote: string;
    noStudies: string;
    viewSource: string;
    projectsMenu: string;
    projectNames: Record<ProjectId, string>;
    forexTitle: string;
    forexHeading: string;
    pair: string;
    accountCurrency: string;
    accountSize: string;
    riskRatio: string;
    stopLoss: string;
    lotSize: string;
    lotUnits: Record<LotUnit, string>;
    calculate: string;
    keysHint: string;
    reset: string;
    saveTemplate: string;
    selectTemplate: string;
    templateName: string;
    save: string;
    cancel: string;
    deleteTemplate: string;
    // `{name}` is replaced by the template's name.
    deleteTemplateConfirm: string;
    delete: string;
    amountAtRisk: string;
    positionUnits: string;
    lots: string;
    miniLots: string;
    microLots: string;
    copy: string;
    copied: string;
    copyFailed: string;
    invalidInput: string;
    ratesLoading: string;
    ratesError: string;
    ratesStale: string;
    // `{date}` is replaced by the date of the rates.
    ratesSource: string;
    disclaimer: string;
    newsHeading: string;
    newsTime: string;
    newsCurrency: string;
    newsImpact: string;
    newsEvent: string;
    newsForecast: string;
    newsPrevious: string;
    impacts: Record<Impact, string>;
    allDay: string;
    nextEvent: string;
    today: string;
    previousDay: string;
    nextDay: string;
    timeZone: string;
    // Shown after the time zone when it is the browser's.
    browserShort: string;
    newsLoading: string;
    newsError: string;
    newsPending: string;
    newsStale: string;
    noNewsWeek: string;
    // `{source}` is replaced by a link to Forex Factory.
    newsSource: string;
    marketsHeading: string;
    marketsOpeningSoon: string;
    marketsOpen: string;
    marketsClosingSoon: string;
    // `{time}` and `{minutes}` are replaced.
    marketOpensIn: string;
    marketCloses: string;
    noMarkets: string;
    marketClockLabel: string;
    marketsNote: string;
  };
  headline: string;
  location: string;
  summary: string[];
  experience: Experience[];
  skills: SkillGroup[];
  // Glossary shown under the skills section: what each level means.
  skillLevels: { level: string; note: string }[];
  projects: Project[];
  education: Education[];
  languages: { name: string; level: string }[];
}

export const contact = {
  name: 'Paulo César Gonçalves',
  email: 'metasoft.brasil@gmail.com',
  site: 'paulocesar.github.io',
  github: 'github.com/paulocesar',
  linkedin: 'linkedin.com/in/paulo-césar-gonçalves-20880478',
  avatar: 'https://github.com/paulocesar.png',
};

const projectUrl = (name: string) => `https://github.com/paulocesar/${name}`;

export const resume: Record<Lang, Resume> = {
  pt: {
    ui: {
      title: 'Currículo — Paulo César Gonçalves',
      summary: 'Sobre mim',
      experience: 'Experiência profissional',
      skills: 'Competências técnicas',
      projects: 'Projetos open source',
      education: 'Formação acadêmica',
      languages: 'Idiomas',
      print: 'Imprimir / PDF',
      switchTo: 'Idioma',
      darkTheme: 'Tema escuro',
      placeholderNote: 'Detalhes a completar a partir do LinkedIn',
      studies: 'Estudos',
      resume: 'Currículo',
      studiesTitle: 'Estudos — Paulo César Gonçalves',
      studiesNav: 'Índice dos estudos',
      studiesIntro:
        'Esta página reúne minhas anotações de estudo, que são publicadas gradualmente à medida que os estudos avançam. Por esse motivo, alguns conteúdos podem estar incompletos ou em revisão. Agradeço a compreensão.',
      subject: 'Assunto',
      topic: 'Tópico',
      loading: 'Carregando estudos…',
      loadError: 'Não foi possível carregar os estudos do GitHub.',
      retry: 'Tentar de novo',
      staleNote: 'Não foi possível atualizar; mostrando a última versão salva.',
      noStudies: 'Nenhum estudo encontrado.',
      viewSource: 'Gist',
      projectsMenu: 'Projetos',
      projectNames: { forex: 'Forex' },
      forexTitle: 'Forex — Paulo César Gonçalves',
      forexHeading: 'Calculadora de Tamanho da Posição',
      pair: 'Par de moedas',
      accountCurrency: 'Moeda da conta',
      accountSize: 'Tamanho da conta',
      riskRatio: 'Risco (%)',
      stopLoss: 'Stop loss (pips)',
      lotSize: 'Tamanho do lote',
      lotUnits: { lots: 'Lotes', units: 'Unidades' },
      calculate: 'Calcular',
      keysHint: 'Dica: Enter calcula; ↑ ↓ trocam o modelo',
      reset: 'Reiniciar',
      saveTemplate: 'Salvar modelo',
      selectTemplate: 'Selecionar modelo',
      templateName: 'Nome do modelo',
      save: 'Salvar',
      cancel: 'Cancelar',
      deleteTemplate: 'Remover modelo',
      deleteTemplateConfirm: 'Remover o modelo “{name}”?',
      delete: 'Remover',
      amountAtRisk: 'Valor em risco',
      positionUnits: 'Tamanho da posição (unidades)',
      lots: 'Lotes',
      miniLots: 'Minilotes',
      microLots: 'Microlotes',
      copy: 'Copiar',
      copied: 'Copiado!',
      copyFailed: 'Não foi possível copiar',
      invalidInput: 'Preencha todos os campos com valores maiores que zero.',
      ratesLoading: 'Carregando cotações…',
      ratesError: 'Não foi possível carregar as cotações.',
      ratesStale: 'Não foi possível atualizar as cotações; usando as últimas salvas.',
      ratesSource: 'Cotações de referência do Banco Central Europeu de {date}, via Frankfurter.',
      disclaimer: 'Ferramenta apenas para cálculo; não é recomendação de investimento.',
      newsHeading: 'Calendário econômico',
      newsTime: 'Hora',
      newsCurrency: 'Moeda',
      newsImpact: 'Impacto',
      newsEvent: 'Evento',
      newsForecast: 'Previsão',
      newsPrevious: 'Anterior',
      impacts: { High: 'Alto', Medium: 'Médio', Low: 'Baixo', Holiday: 'Feriado' },
      allDay: 'Dia inteiro',
      nextEvent: 'Próximo evento',
      today: 'Hoje',
      previousDay: 'Dia anterior',
      nextDay: 'Próximo dia',
      timeZone: 'Fuso horário',
      browserShort: 'navegador',
      newsLoading: 'Carregando calendário…',
      newsError: 'Não foi possível carregar o calendário.',
      newsPending: 'O calendário ainda está sendo preparado. Uma nova tentativa é feita a cada 5 minutos.',
      newsStale: 'Não foi possível atualizar o calendário; mostrando o último salvo.',
      noNewsWeek: 'Nenhum evento nesta semana.',
      newsSource: 'Calendário da semana da {source}, atualizado a cada 2 horas. Nomes dos eventos em inglês.',
      marketsHeading: 'Relógio dos mercados',
      marketsOpeningSoon: 'Abrem em até 20 min',
      marketsOpen: 'Abertos',
      marketsClosingSoon: 'Fecham em até 20 min',
      marketOpensIn: '{time} (em {minutes} min)',
      marketCloses: 'até {time}',
      noMarkets: 'Nenhum',
      marketClockLabel: 'Relógio de 24 horas com o horário das bolsas',
      marketsNote:
        'Horário regular de cada bolsa, no fuso escolhido e ajustado ao horário de verão. Feriados e sessões estendidas não são considerados.',
    },
    headline: 'Engenheiro de Software Senior',
    location: 'São Paulo, Brasil',
    summary: [
      'Sou engenheiro de software e, há mais de 13 anos, participo do design, da implementação e da modernização de uma plataforma web da Dealerlogix usada por mais de 400 concessionárias nos Estados Unidos. Por fazermos parte de uma equipe pequena, de quatro desenvolvedores, todos atuamos como full stack e DevOps, o que me deu a oportunidade de contribuir em praticamente todas as áreas da aplicação: do design de interfaces e da otimização de JavaScript no cliente a APIs para parceiros, otimização de consultas em SQL Server, ETL para relatórios, chat em tempo real e a manutenção de cerca de 30 servidores.',
      'Ao longo desse tempo, colaborei em integrações e certificações com montadoras como General Motors (OnStar), Ford, BMW, Nissan/Infiniti, Audi, Hyundai e Kia, e com sistemas de gestão de concessionárias (DMS) como CDK, Reynolds, DealerBuilt, PBS, AutoMate e Autosoft, apoiando também as reuniões de certificação na identificação de problemas. Procuro estar disponível para o que a equipe precisar e assumir a responsabilidade pelas entregas. Recentemente, tenho incorporado o Claude Code ao planejamento, à revisão e à implementação do trabalho.',
      'Fora do trabalho, procuro sempre aprender uma nova linguagem ou ferramenta, buscando incorporar novos conceitos de programação ao meu trabalho. Valorizo a colaboração, a comunicação clara e um código que outras pessoas tenham prazer em manter.',
    ],
    experience: [
      {
        company: 'Dealerlogix',
        role: 'Engenheiro de Software Senior',
        period: '13+ anos',
        location: 'Denver, Colorado, US',
        workMode: 'Remoto',
        highlights: [],
      },
      {
        company: 'NNSolutions',
        role: 'Engenheiro de Software',
        period: '2 anos e 1 mês',
        location: 'Salvador, Bahia, BR',
        workMode: 'Presencial',
        highlights: [],
      },
      {
        company: 'NNSolutions',
        role: 'Trainee em Desenvolvimento de Software',
        period: '4 meses',
        location: 'Salvador, Bahia, BR',
        workMode: 'Presencial',
        highlights: [],
      },
      {
        company: 'Instituto Recôncavo de Tecnologia',
        role: 'Trainee em Desenvolvimento de Software',
        period: '2 meses',
        location: 'Salvador, Bahia, BR',
        workMode: 'Presencial',
        highlights: [],
      },
    ],
    skills: [
      {
        group: 'Linguagens',
        levels: [
          { level: 'Avançado', items: ['JavaScript', 'SQL Server'] },
          { level: 'Intermediário', items: ['C#', 'TypeScript', 'IA (Claude Code)'] },
          { level: 'Baixo', items: ['Go', 'Rust', 'C', 'Zig', 'Lua'] },
        ],
      },
      {
        group: 'Front-end',
        levels: [
          { level: 'Avançado', items: ['HTML', 'CSS'] },
          { level: 'Intermediário', items: ['React', 'Material UI'] },
        ],
      },
      {
        group: 'Back-end e dados',
        levels: [
          { level: 'Avançado', items: ['Node.js', 'APIs REST', 'Bancos de dados SQL'] },
          { level: 'Intermediário', items: ['.NET', 'ZeroMQ', 'Redis'] },
        ],
      },
      {
        group: 'Ferramentas',
        levels: [
          { level: 'Avançado', items: ['Git', 'Linux/Mac', 'Neovim'] },
          { level: 'Intermediário', items: ['Windows'] },
          { level: 'Baixo', items: ['Vite'] },
        ],
      },
    ],
    skillLevels: [
      { level: 'Avançado', note: 'Uso diário e intensivo' },
      { level: 'Intermediário', note: 'Uso regular para corrigir bugs e implementar algumas features' },
      { level: 'Baixo', note: 'Usado para fazer projetos pessoais ou aprendizado' },
    ],
    projects: [
      { name: 'autosetup', url: projectUrl('autosetup'), tech: 'Shell', description: 'Scripts idempotentes que preparam uma máquina Debian para desenvolvimento com um único comando: sudo, chaves SSH do GitHub, zsh, tmux e Neovim/Vim em três modos, com binários verificados por sha256 e testes automatizados no CI.' },
      { name: 'neovim-db', url: projectUrl('neovim-db'), tech: 'JavaScript', description: 'Plugin remoto para o Neovim que executa consultas SQL direto do editor em MSSQL, MySQL, PostgreSQL, Oracle e SQLite, com várias conexões configuráveis.' },
      { name: 'node-bigbluebutton', url: projectUrl('node-bigbluebutton'), tech: 'JavaScript', description: 'Biblioteca Node.js publicada no npm que integra aplicações à API de webconferência do BigBlueButton: links assinados e requisições com callbacks ou promises.' },
      { name: 'zim', url: projectUrl('zim'), tech: 'Zig', description: 'Editor de texto modal inspirado no Vim, escrito em Zig: gap buffer, desfazer/refazer, modos Normal, Inserção, Visual e Comando, e renderização por diff de células.' },
      { name: 'go-bigbluebutton', url: projectUrl('go-bigbluebutton'), tech: 'Go', description: 'Cliente em Go para a API do BigBlueButton, com assinatura SHA-1 das chamadas e leitura das respostas XML.' },
      { name: 'db-repl', url: projectUrl('db-repl'), tech: 'JavaScript', description: 'REPL de terminal para MSSQL, PostgreSQL, MySQL/MariaDB e SQLite, com troca de banco por comando e saída em tabela, CSV, Markdown ou JSON.' },
      { name: 'c', url: projectUrl('c'), tech: 'JavaScript', description: 'Editor de texto minimalista para terminal em Node.js, com atalhos modais e renderização por códigos de escape ANSI.' },
      { name: 'homeland', url: projectUrl('homeland'), tech: 'JavaScript', description: 'Jogo 2D no navegador com PixiJS: mapa gerado aleatoriamente, coleta de recursos, crafting, diálogos e busca de caminhos.' },
      { name: 'transfer', url: projectUrl('transfer'), tech: 'Go', description: 'Utilitário de linha de comando em Go para copiar arquivos entre máquinas via TCP.' },
      { name: 'iva', url: projectUrl('iva'), tech: 'C++', description: 'Interface homem-máquina com avatar 3D controlado por gestos, usando Kinect (libfreenect), OpenCV e Ogre3D.' },
      { name: 'ocr', url: projectUrl('ocr'), tech: 'C++ / Qt', description: 'Servidor de OCR via socket que baixa PDFs e imagens, converte com ImageMagick e extrai o texto página a página com Tesseract.' },
    ],
    education: [
      {
        institution: 'Universidade Federal da Bahia',
        degree: 'Bacharelado em Ciência da Computação',
        period: '2006 – 2011',
      },
    ],
    languages: [
      { name: 'Português', level: 'Nativo' },
      { name: 'Inglês', level: 'Profissional' },
    ],
  },
  en: {
    ui: {
      title: 'Résumé — Paulo César Gonçalves',
      summary: 'About me',
      experience: 'Professional experience',
      skills: 'Technical skills',
      projects: 'Open source projects',
      education: 'Education',
      languages: 'Languages',
      print: 'Print / PDF',
      switchTo: 'Language',
      darkTheme: 'Dark theme',
      placeholderNote: 'Details to be completed from LinkedIn',
      studies: 'Studies',
      resume: 'Résumé',
      studiesTitle: 'Studies — Paulo César Gonçalves',
      studiesNav: 'Study index',
      studiesIntro:
        'This page gathers my study notes, which are published gradually as my studies progress. For this reason, some content may be incomplete or under review. Thank you for your understanding.',
      subject: 'Subject',
      topic: 'Topic',
      loading: 'Loading studies…',
      loadError: 'Could not load the studies from GitHub.',
      retry: 'Try again',
      staleNote: 'Could not update; showing the last saved version.',
      noStudies: 'No studies found.',
      viewSource: 'Gist',
      projectsMenu: 'Projects',
      projectNames: { forex: 'Forex' },
      forexTitle: 'Forex — Paulo César Gonçalves',
      forexHeading: 'Position Size Calculator',
      pair: 'Currency pair',
      accountCurrency: 'Account currency',
      accountSize: 'Account size',
      riskRatio: 'Risk ratio (%)',
      stopLoss: 'Stop loss (pips)',
      lotSize: 'Lot size',
      lotUnits: { lots: 'Lots', units: 'Units' },
      calculate: 'Calculate',
      keysHint: 'Tip: Enter calculates; ↑ ↓ switch templates',
      reset: 'Reset',
      saveTemplate: 'Save template',
      selectTemplate: 'Select template',
      templateName: 'Template name',
      save: 'Save',
      cancel: 'Cancel',
      deleteTemplate: 'Delete template',
      deleteTemplateConfirm: 'Delete the “{name}” template?',
      delete: 'Delete',
      amountAtRisk: 'Amount at risk',
      positionUnits: 'Position size (units)',
      lots: 'Lots',
      miniLots: 'Mini lots',
      microLots: 'Micro lots',
      copy: 'Copy',
      copied: 'Copied!',
      copyFailed: 'Could not copy',
      invalidInput: 'Fill in every field with a value greater than zero.',
      ratesLoading: 'Loading exchange rates…',
      ratesError: 'Could not load the exchange rates.',
      ratesStale: 'Could not update the exchange rates; using the last saved ones.',
      ratesSource: 'European Central Bank reference rates of {date}, via Frankfurter.',
      disclaimer: 'For calculation only; not investment advice.',
      newsHeading: 'Economic calendar',
      newsTime: 'Time',
      newsCurrency: 'Currency',
      newsImpact: 'Impact',
      newsEvent: 'Event',
      newsForecast: 'Forecast',
      newsPrevious: 'Previous',
      impacts: { High: 'High', Medium: 'Medium', Low: 'Low', Holiday: 'Holiday' },
      allDay: 'All day',
      nextEvent: 'Next event',
      today: 'Today',
      previousDay: 'Previous day',
      nextDay: 'Next day',
      timeZone: 'Time zone',
      browserShort: 'browser',
      newsLoading: 'Loading the calendar…',
      newsError: 'Could not load the calendar.',
      newsPending: 'The calendar is still being prepared. It is tried again every 5 minutes.',
      newsStale: 'Could not update the calendar; showing the last saved one.',
      noNewsWeek: 'No events this week.',
      newsSource: "This week's calendar from {source}, updated every 2 hours.",
      marketsHeading: 'Market clock',
      marketsOpeningSoon: 'Opening within 20 min',
      marketsOpen: 'Open',
      marketsClosingSoon: 'Closing within 20 min',
      marketOpensIn: '{time} (in {minutes} min)',
      marketCloses: 'until {time}',
      noMarkets: 'None',
      marketClockLabel: '24-hour clock with the hours of the exchanges',
      marketsNote:
        'Regular hours of each exchange, in the chosen time zone and adjusted for daylight saving time. Holidays and extended sessions are not taken into account.',
    },
    headline: 'Senior Software Engineer',
    location: 'São Paulo, Brazil',
    summary: [
      "I'm a software engineer, and for more than 13 years I have taken part in designing, building and modernizing a Dealerlogix web platform used by more than 400 car dealerships across the United States. As part of a small team of four developers, we all work as full-stack and DevOps engineers, which has given me the chance to contribute to nearly every area of the application: from UI design and client-side JavaScript optimization to partner APIs, SQL Server query tuning, ETL for reporting, real-time chat and the upkeep of around 30 servers.",
      'Over the years, I have collaborated on integrations and certifications with automakers such as General Motors (OnStar), Ford, BMW, Nissan/Infiniti, Audi, Hyundai and Kia, and with dealer management systems (DMS) such as CDK, Reynolds, DealerBuilt, PBS, AutoMate and Autosoft, also supporting certification meetings by helping to identify issues. I try to be available for whatever the team needs and to take ownership of deliveries. Recently, I have been bringing Claude Code into planning, code review and implementation.',
      'Outside of work, I always try to learn a new language or tool, looking to bring new programming concepts into my work. I value collaboration, clear communication and code that other people enjoy maintaining.',
    ],
    experience: [
      {
        company: 'Dealerlogix',
        role: 'Senior Software Engineer',
        period: '13+ years',
        location: 'Denver, Colorado, US',
        workMode: 'Remote',
        highlights: [],
      },
      {
        company: 'NNSolutions',
        role: 'Software Engineer',
        period: '2 years, 1 month',
        location: 'Salvador, Bahia, BR',
        workMode: 'On-site',
        highlights: [],
      },
      {
        company: 'NNSolutions',
        role: 'Software Development Trainee',
        period: '4 months',
        location: 'Salvador, Bahia, BR',
        workMode: 'On-site',
        highlights: [],
      },
      {
        company: 'Instituto Recôncavo de Tecnologia',
        role: 'Software Development Trainee',
        period: '2 months',
        location: 'Salvador, Bahia, BR',
        workMode: 'On-site',
        highlights: [],
      },
    ],
    skills: [
      {
        group: 'Languages',
        levels: [
          { level: 'Advanced', items: ['JavaScript', 'SQL Server'] },
          { level: 'Intermediate', items: ['C#', 'TypeScript', 'AI (Claude Code)'] },
          { level: 'Basic', items: ['Go', 'Rust', 'C', 'Zig', 'Lua'] },
        ],
      },
      {
        group: 'Front end',
        levels: [
          { level: 'Advanced', items: ['HTML', 'CSS'] },
          { level: 'Intermediate', items: ['React', 'Material UI'] },
        ],
      },
      {
        group: 'Back end & data',
        levels: [
          { level: 'Advanced', items: ['Node.js', 'REST APIs', 'SQL databases'] },
          { level: 'Intermediate', items: ['.NET', 'ZeroMQ', 'Redis'] },
        ],
      },
      {
        group: 'Tooling',
        levels: [
          { level: 'Advanced', items: ['Git', 'Linux/Mac', 'Neovim'] },
          { level: 'Intermediate', items: ['Windows'] },
          { level: 'Basic', items: ['Vite'] },
        ],
      },
    ],
    skillLevels: [
      { level: 'Advanced', note: 'Daily, intensive use' },
      { level: 'Intermediate', note: 'Regular use to fix bugs and build some features' },
      { level: 'Basic', note: 'Used for personal projects or learning' },
    ],
    projects: [
      { name: 'autosetup', url: projectUrl('autosetup'), tech: 'Shell', description: 'Idempotent scripts that set up a Debian machine for development in a single command: sudo, GitHub SSH keys, zsh, tmux and Neovim/Vim in three modes, with sha256-verified binaries and automated tests in CI.' },
      { name: 'neovim-db', url: projectUrl('neovim-db'), tech: 'JavaScript', description: 'Neovim remote plugin that runs SQL queries straight from the editor against MSSQL, MySQL, PostgreSQL, Oracle and SQLite, with multiple configurable connections.' },
      { name: 'node-bigbluebutton', url: projectUrl('node-bigbluebutton'), tech: 'JavaScript', description: 'Node.js library published on npm that connects applications to the BigBlueButton web conferencing API: signed links and requests with callbacks or promises.' },
      { name: 'zim', url: projectUrl('zim'), tech: 'Zig', description: 'Vim-inspired modal text editor written in Zig: gap buffer, undo/redo, Normal, Insert, Visual and Command modes, and cell-diff rendering.' },
      { name: 'go-bigbluebutton', url: projectUrl('go-bigbluebutton'), tech: 'Go', description: 'Go client for the BigBlueButton API, with SHA-1 call signing and XML response parsing.' },
      { name: 'db-repl', url: projectUrl('db-repl'), tech: 'JavaScript', description: 'Terminal REPL for MSSQL, PostgreSQL, MySQL/MariaDB and SQLite, with per-command database switching and table, CSV, Markdown or JSON output.' },
      { name: 'c', url: projectUrl('c'), tech: 'JavaScript', description: 'Minimal terminal text editor in Node.js, with modal shortcuts and rendering through ANSI escape codes.' },
      { name: 'homeland', url: projectUrl('homeland'), tech: 'JavaScript', description: '2D browser game built with PixiJS: randomly generated map, resource gathering, crafting, dialogues and pathfinding.' },
      { name: 'transfer', url: projectUrl('transfer'), tech: 'Go', description: 'Command-line tool in Go for copying files between machines over TCP.' },
      { name: 'iva', url: projectUrl('iva'), tech: 'C++', description: 'Human-machine interface with a gesture-controlled 3D avatar, built with Kinect (libfreenect), OpenCV and Ogre3D.' },
      { name: 'ocr', url: projectUrl('ocr'), tech: 'C++ / Qt', description: 'Socket-based OCR server that downloads PDFs and images, converts them with ImageMagick and extracts text page by page with Tesseract.' },
    ],
    education: [
      {
        institution: 'Universidade Federal da Bahia',
        degree: 'Bachelor of Computer Science',
        period: '2006 – 2011',
      },
    ],
    languages: [
      { name: 'Portuguese', level: 'Native' },
      { name: 'English', level: 'Professional' },
    ],
  },
};

export function detectLang(): Lang {
  const saved = localStorage.getItem('lang');
  if (saved === 'pt' || saved === 'en') return saved;
  return navigator.language.toLowerCase().startsWith('pt') ? 'pt' : 'en';
}
