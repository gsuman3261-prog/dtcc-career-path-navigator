export interface Role {
  id: number;
  title: string;
  dept: string;
  level: number;
  icon: string;
  yrs: string;
  desc: string;
  skills: Record<string, number>;
}

export const ROLES: Role[] = [
  { 
    id: 1, title: 'Junior Engineer', dept: 'Engineering', level: 1, icon: '👨‍💻', yrs: '0–2 yrs', 
    desc: 'Entry-level engineer building features and fixing bugs under guidance.',
    skills: { 'JavaScript': 50, 'React': 40, 'Node.js': 30, 'Git': 60 }
  },
  { 
    id: 2, title: 'Software Engineer', dept: 'Engineering', level: 2, icon: '⚙️', yrs: '2–4 yrs', 
    desc: 'Core team member developing robust components and participating in code reviews.',
    skills: { 'JavaScript': 75, 'React': 70, 'Node.js': 60, 'Git': 80, 'System Design': 30, 'Testing': 60 }
  },
  { 
    id: 3, title: 'Senior Engineer', dept: 'Engineering', level: 3, icon: '🚀', yrs: '4–7 yrs', 
    desc: 'Leads complex projects, mentors juniors, and designs scalable architecture.',
    skills: { 'JavaScript': 90, 'React': 85, 'Node.js': 80, 'Git': 90, 'System Design': 70, 'Testing': 85, 'Mentorship': 60 }
  },
  { 
    id: 4, title: 'Lead Engineer', dept: 'Engineering', level: 4, icon: '👑', yrs: '7+ yrs', 
    desc: 'Technical owner of entire domains, aligns engineering with business goals.',
    skills: { 'JavaScript': 95, 'React': 90, 'Node.js': 90, 'Git': 95, 'System Design': 90, 'Testing': 90, 'Mentorship': 85, 'Leadership': 70 }
  },
  { 
    id: 5, title: 'Product Manager', dept: 'Product', level: 3, icon: '📱', yrs: '3–6 yrs', 
    desc: 'Owns product strategy, roadmap, and works closely with engineering.',
    skills: { 'Product Strategy': 80, 'Agile': 90, 'User Research': 75, 'Data Analysis': 60, 'Communication': 90 }
  },
  { 
    id: 6, title: 'Data Scientist', dept: 'Data', level: 2, icon: '📊', yrs: '2–5 yrs', 
    desc: 'Analyzes complex datasets to drive business insights and decisions.',
    skills: { 'Python': 80, 'SQL': 90, 'Machine Learning': 60, 'Data Visualization': 85, 'Statistics': 80 }
  },
  { 
    id: 7, title: 'UX Designer', dept: 'Design', level: 2, icon: '🎨', yrs: '2–5 yrs', 
    desc: 'Designs intuitive, accessible, and beautiful user experiences.',
    skills: { 'Figma': 90, 'Prototyping': 85, 'User Research': 70, 'HTML/CSS': 50 }
  },
];

export const ALL_SKILLS = Array.from(new Set(ROLES.flatMap(r => Object.keys(r.skills)))).sort();

export interface Activity {
  id: number;
  name: string;
  type: 'course' | 'cert' | 'project' | 'mentor';
  skill: string;
  done: boolean;
}

export const initialActivities: Activity[] = [
  { id: 1, name: 'Advanced React Patterns', type: 'course', skill: 'React', done: true },
  { id: 2, name: 'System Design Interview Prep', type: 'course', skill: 'System Design', done: false },
  { id: 3, name: 'AWS Cloud Practitioner', type: 'cert', skill: 'Infrastructure', done: false },
  { id: 4, name: 'Lead feature epic XYZ', type: 'project', skill: 'Leadership', done: false },
];
