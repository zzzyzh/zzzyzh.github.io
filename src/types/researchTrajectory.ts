export type ResearchTone = 'blue' | 'gold' | 'red';
export type ResearchWorkRole = 'primary' | 'coauthor';

export interface ResearchWork {
  title: string;
  date: string;
  venue: string;
  href: string;
  role: ResearchWorkRole;
}

export interface ResearchTrack {
  id: string;
  title: string;
  description: string;
  tone: ResearchTone;
  works: ResearchWork[];
}

export interface ResearchTrajectoryData {
  title: string;
  description?: string;
  start_year: number;
  end_year: number;
  tracks: ResearchTrack[];
}
