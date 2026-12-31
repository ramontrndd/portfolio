export interface ProjectLink {
  kind: 'demo' | 'code';
  text: string;
  url: string;
}

export interface Project {
  title: string;
  image: string;
  alt: string;
  description: string;
  label: string[];
  links: ProjectLink[];
}
