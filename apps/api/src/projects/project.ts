export interface Project {
  slug: string;
  title: string;
  summary: string;
  stack: string[];
  kind: 'project' | 'tool';
  // Shown on the homepage, in this order
  featured?: boolean;
  url?: string;
  repoUrl?: string;
  // Shows a disabled "Coming soon" button in place of Visit/Try
  comingSoon?: boolean;
  // Paths on the web app. `logo` is a white silhouette tinted by the theme; without one
  // the tile shows a monogram.
  logo?: string;
  preview?: string;
  // Several products under one window (e.g. work at a company); the window pages through them
  pages?: ProjectPage[];
}

export interface ProjectPage {
  title: string;
  summary: string;
  // Where the product runs, e.g. "Mobile app", "Web admin"
  platforms: string[];
  // Kinds of testing done on it
  testing: string[];
  url?: string;
}
