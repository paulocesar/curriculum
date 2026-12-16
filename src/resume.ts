// Curriculum content in Brazilian Portuguese and English.
// Entries marked with `placeholder: true` still need the real details from
// LinkedIn (https://www.linkedin.com/in/paulo-césar-gonçalves-20880478);
// they render with a dashed outline until the flag is removed.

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
    placeholderNote: string;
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
  phone: '(71) 99161-5809',
  phoneHref: 'tel:+5571991615809',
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
      placeholderNote: 'Detalhes a completar a partir do LinkedIn',
    },
    headline: 'Engenheiro de Software Senior',
    location: 'São Paulo, Brasil',
    summary: [
      'Olá! Sou desenvolvedor de software apaixonado por construir ferramentas simples, robustas e bem pensadas. Tenho experiência no desenvolvimento de aplicações web completas, do back-end ao front-end, e gosto de entender os problemas a fundo antes de propor soluções.',
      'Fora do trabalho, mantenho projetos open source em diversas linguagens — de Go e Rust a C e Zig — o que me mantém curioso, atualizado e sempre aprendendo. Valorizo colaboração, comunicação clara e código que outras pessoas tenham prazer em manter.',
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
          { level: 'Intermediário', items: ['C#', 'TypeScript', 'Contextos de IA (Claude Code)'] },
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
      { name: 'go-bigbluebutton', url: projectUrl('go-bigbluebutton'), tech: 'Go', description: 'Cliente em Go para a API do BigBlueButton, plataforma de webconferência.' },
      { name: 'neovim-db', url: projectUrl('neovim-db'), tech: 'JavaScript', description: 'Plugin de banco de dados para o Neovim, permitindo executar consultas direto do editor.' },
      { name: 'transfer', url: projectUrl('transfer'), tech: 'Go', description: 'Ferramenta para transferência de arquivos.' },
      { name: 'zim', url: projectUrl('zim'), tech: 'Zig', description: 'Editor de texto no estilo Vim escrito em Zig.' },
      { name: 'rss', url: projectUrl('rss'), tech: 'JavaScript', description: 'Leitor de RSS para o terminal.' },
    ],
    education: [
      {
        institution: 'Instituição de ensino',
        degree: 'Curso / Graduação',
        period: 'Ano de início – Ano de conclusão',
        placeholder: true,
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
      placeholderNote: 'Details to be completed from LinkedIn',
    },
    headline: 'Senior Software Engineer',
    location: 'São Paulo, Brazil',
    summary: [
      "Hi! I'm a software developer who loves building simple, robust and thoughtfully designed tools. I have experience developing full web applications, from back end to front end, and I like to understand problems deeply before proposing solutions.",
      'Outside of work, I maintain open source projects in several languages — from Go and Rust to C and Zig — which keeps me curious, up to date and always learning. I value collaboration, clear communication and code that other people enjoy maintaining.',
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
          { level: 'Intermediate', items: ['C#', 'TypeScript', 'AI contexts (Claude Code)'] },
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
      { name: 'go-bigbluebutton', url: projectUrl('go-bigbluebutton'), tech: 'Go', description: 'Go client for the API of BigBlueButton, the web conferencing platform.' },
      { name: 'neovim-db', url: projectUrl('neovim-db'), tech: 'JavaScript', description: 'Database plugin for Neovim that runs queries straight from the editor.' },
      { name: 'transfer', url: projectUrl('transfer'), tech: 'Go', description: 'File transfer tool.' },
      { name: 'zim', url: projectUrl('zim'), tech: 'Zig', description: 'Vim-like text editor written in Zig.' },
      { name: 'rss', url: projectUrl('rss'), tech: 'JavaScript', description: 'Terminal RSS reader.' },
    ],
    education: [
      {
        institution: 'Institution',
        degree: 'Degree / Course',
        period: 'Start year – End year',
        placeholder: true,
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
