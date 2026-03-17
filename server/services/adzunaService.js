import dotenv from 'dotenv';
dotenv.config();

const ADZUNA_APP_ID = process.env.ADZUNA_APP_ID;
const ADZUNA_APP_KEY = process.env.ADZUNA_APP_KEY;
const BASE_URL = 'https://api.adzuna.com/v1/api/jobs';

// Sample fallback jobs when Adzuna API is not configured
const SAMPLE_JOBS = [
  {
    id: 'sample-1', title: 'Senior React Developer', company: 'TechCorp', location: 'Bangalore, India',
    description: 'We are looking for a senior React developer with 5+ years of experience. Strong knowledge of React, Redux, TypeScript, and Node.js required. Experience with REST APIs, GraphQL, and cloud services (AWS/GCP) preferred. You will lead frontend development for our flagship product.',
    type: 'Full-time', workMode: 'Remote', url: 'https://example.com/job/1', created: new Date(Date.now() - 2 * 86400000).toISOString(),
    skills: ['React', 'Redux', 'TypeScript', 'Node.js', 'GraphQL'],
  },
  {
    id: 'sample-2', title: 'Full Stack Engineer', company: 'InnovateTech', location: 'Mumbai, India',
    description: 'Join our fast-paced startup as a Full Stack Engineer. Build scalable web applications using React, Node.js, and PostgreSQL. Must have experience with Docker, CI/CD pipelines, and agile development. Knowledge of Python and machine learning is a plus.',
    type: 'Full-time', workMode: 'Hybrid', url: 'https://example.com/job/2', created: new Date(Date.now() - 5 * 86400000).toISOString(),
    skills: ['React', 'Node.js', 'PostgreSQL', 'Docker', 'Python'],
  },
  {
    id: 'sample-3', title: 'Machine Learning Engineer', company: 'AI Solutions Ltd', location: 'Hyderabad, India',
    description: 'Build and deploy ML models at scale using PyTorch, TensorFlow, and scikit-learn. Experience with NLP, computer vision, and recommendation systems required. Python expertise and knowledge of MLOps (MLflow, Kubeflow) strongly preferred.',
    type: 'Full-time', workMode: 'On-site', url: 'https://example.com/job/3', created: new Date(Date.now() - 1 * 86400000).toISOString(),
    skills: ['Python', 'PyTorch', 'TensorFlow', 'scikit-learn', 'NLP'],
  },
  {
    id: 'sample-4', title: 'Frontend Developer Intern', company: 'WebStart', location: 'Delhi, India',
    description: 'Great opportunity for beginners! Learn and build modern web applications using HTML, CSS, JavaScript, and React. You will work alongside senior developers and gain hands-on experience in agile development. Knowledge of Git and basic REST APIs preferred.',
    type: 'Internship', workMode: 'Remote', url: 'https://example.com/job/4', created: new Date(Date.now() - 0.5 * 86400000).toISOString(),
    skills: ['HTML', 'CSS', 'JavaScript', 'React', 'Git'],
  },
  {
    id: 'sample-5', title: 'Backend Developer (Node.js)', company: 'CloudNine Systems', location: 'Pune, India',
    description: 'Develop and maintain scalable backend services using Node.js, Express/Fastify, and MongoDB. Experience with microservices architecture, message queues (RabbitMQ/Kafka), and containerization (Docker/Kubernetes) required.',
    type: 'Full-time', workMode: 'Hybrid', url: 'https://example.com/job/5', created: new Date(Date.now() - 3 * 86400000).toISOString(),
    skills: ['Node.js', 'MongoDB', 'Docker', 'Kubernetes', 'Microservices'],
  },
  {
    id: 'sample-6', title: 'Python Developer', company: 'DataDriven Inc', location: 'Chennai, India',
    description: 'We need a Python developer skilled in Django/Flask, REST APIs, and SQL databases. Experience with data pipelines, pandas, and cloud platforms (AWS Lambda, S3) is highly desirable. Join our data engineering team.',
    type: 'Contract', workMode: 'Remote', url: 'https://example.com/job/6', created: new Date(Date.now() - 7 * 86400000).toISOString(),
    skills: ['Python', 'Django', 'Flask', 'SQL', 'AWS'],
  },
  {
    id: 'sample-7', title: 'DevOps Engineer', company: 'ScaleUp Tech', location: 'Bangalore, India',
    description: 'Manage CI/CD pipelines, cloud infrastructure (AWS/Azure), and container orchestration with Kubernetes. Strong Linux skills, Terraform, and monitoring tools (Prometheus, Grafana) experience required. Scripting in Bash/Python.',
    type: 'Full-time', workMode: 'On-site', url: 'https://example.com/job/7', created: new Date(Date.now() - 10 * 86400000).toISOString(),
    skills: ['AWS', 'Kubernetes', 'Terraform', 'Docker', 'Linux'],
  },
  {
    id: 'sample-8', title: 'UI/UX Designer & Developer', company: 'DesignFirst', location: 'Gurgaon, India',
    description: 'Combine your design and development skills. Create beautiful, accessible interfaces using Figma, HTML/CSS, and React. Strong portfolio required. Experience with design systems, accessibility standards (WCAG), and user research methodologies.',
    type: 'Part-time', workMode: 'Remote', url: 'https://example.com/job/8', created: new Date(Date.now() - 4 * 86400000).toISOString(),
    skills: ['Figma', 'HTML', 'CSS', 'React', 'UI/UX'],
  },
  {
    id: 'sample-9', title: 'Data Scientist', company: 'Analytica Corp', location: 'Noida, India',
    description: 'Apply statistical analysis and machine learning to solve business problems. Proficiency in Python, R, SQL, and visualization tools (Tableau, Power BI). Experience with deep learning frameworks and big data tools (Spark) preferred.',
    type: 'Full-time', workMode: 'Hybrid', url: 'https://example.com/job/9', created: new Date(Date.now() - 6 * 86400000).toISOString(),
    skills: ['Python', 'R', 'SQL', 'Machine Learning', 'Tableau'],
  },
  {
    id: 'sample-10', title: 'Mobile App Developer (React Native)', company: 'AppFactory', location: 'Kolkata, India',
    description: 'Build cross-platform mobile apps using React Native and Expo. Experience with native modules, Redux, and REST/GraphQL APIs required. Knowledge of App Store/Play Store deployment processes. TypeScript proficiency preferred.',
    type: 'Full-time', workMode: 'Remote', url: 'https://example.com/job/10', created: new Date(Date.now() - 2 * 86400000).toISOString(),
    skills: ['React Native', 'Redux', 'TypeScript', 'GraphQL', 'Expo'],
  },
  {
    id: 'sample-11', title: 'Cybersecurity Analyst', company: 'SecureNet', location: 'Mumbai, India',
    description: 'Monitor and respond to security incidents. Conduct vulnerability assessments and penetration testing. Experience with SIEM tools, firewalls, and compliance frameworks (ISO 27001, SOC 2). CEH or CISSP certification preferred.',
    type: 'Full-time', workMode: 'On-site', url: 'https://example.com/job/11', created: new Date(Date.now() - 15 * 86400000).toISOString(),
    skills: ['Cybersecurity', 'Penetration Testing', 'SIEM', 'Networking', 'Linux'],
  },
  {
    id: 'sample-12', title: 'Junior Java Developer', company: 'Enterprise Solutions', location: 'Hyderabad, India',
    description: 'Join our enterprise team building robust Java applications. Spring Boot, Hibernate, and MySQL knowledge required. Exposure to microservices, REST APIs, and containerization a plus. 0-2 years of experience.',
    type: 'Full-time', workMode: 'Hybrid', url: 'https://example.com/job/12', created: new Date(Date.now() - 8 * 86400000).toISOString(),
    skills: ['Java', 'Spring Boot', 'Hibernate', 'MySQL', 'REST APIs'],
  },
  {
    id: 'sample-13', title: 'Cloud Architect', company: 'CloudPro', location: 'Bangalore, India',
    description: 'Design and implement cloud-native architectures on AWS/Azure/GCP. Deep expertise in serverless computing, microservices, and infrastructure as code. Must have AWS Solutions Architect or equivalent certification.',
    type: 'Contract', workMode: 'Remote', url: 'https://example.com/job/13', created: new Date(Date.now() - 12 * 86400000).toISOString(),
    skills: ['AWS', 'Azure', 'GCP', 'Terraform', 'Microservices'],
  },
  {
    id: 'sample-14', title: 'Technical Content Writer', company: 'DocuTech', location: 'Pune, India',
    description: 'Write clear, concise technical documentation, tutorials, and blog posts. Experience with developer tools, APIs, and software products required. Proficiency in Markdown, Git, and technical communication best practices.',
    type: 'Part-time', workMode: 'Remote', url: 'https://example.com/job/14', created: new Date(Date.now() - 3 * 86400000).toISOString(),
    skills: ['Technical Writing', 'Markdown', 'Git', 'API Documentation', 'Content Strategy'],
  },
  {
    id: 'sample-15', title: 'QA Automation Engineer', company: 'TestPro', location: 'Chennai, India',
    description: 'Build and maintain automated testing frameworks using Selenium, Cypress, or Playwright. Experience with CI/CD integration, API testing (Postman), and performance testing (JMeter). JavaScript/Python scripting skills required.',
    type: 'Full-time', workMode: 'On-site', url: 'https://example.com/job/15', created: new Date(Date.now() - 1 * 86400000).toISOString(),
    skills: ['Selenium', 'Cypress', 'JavaScript', 'Python', 'CI/CD'],
  },
];

function mapAdzunaJob(job) {
  // Infer work mode from description/title
  const text = `${job.title} ${job.description}`.toLowerCase();
  let workMode = 'On-site';
  if (text.includes('remote')) workMode = 'Remote';
  else if (text.includes('hybrid')) workMode = 'Hybrid';

  // Infer job type
  let type = 'Full-time';
  if (text.includes('part-time') || text.includes('part time')) type = 'Part-time';
  else if (text.includes('contract') || text.includes('freelance')) type = 'Contract';
  else if (text.includes('internship') || text.includes('intern')) type = 'Internship';

  // Extract skills from description
  const skillKeywords = [
    'React', 'Node.js', 'Python', 'JavaScript', 'TypeScript', 'Java', 'C++', 'Go', 'Rust',
    'AWS', 'Azure', 'GCP', 'Docker', 'Kubernetes', 'SQL', 'MongoDB', 'PostgreSQL', 'Redis',
    'TensorFlow', 'PyTorch', 'Machine Learning', 'NLP', 'GraphQL', 'REST', 'Git',
    'Django', 'Flask', 'Spring Boot', 'Vue.js', 'Angular', 'Next.js', 'Express',
    'HTML', 'CSS', 'Figma', 'Linux', 'Terraform', 'Jenkins', 'CI/CD',
    'Redux', 'Tailwind', 'SASS', 'Webpack', 'Vite', 'Ruby', 'Rails', 'PHP', 'Laravel',
    'Selenium', 'Cypress', 'Playwright', 'R', 'Tableau', 'Power BI',
    'React Native', 'Flutter', 'Swift', 'Kotlin',
  ];
  const skills = skillKeywords.filter((s) =>
    text.includes(s.toLowerCase())
  );

  return {
    id: `adzuna-${job.id}`,
    title: job.title,
    company: job.company?.display_name || 'Unknown Company',
    location: job.location?.display_name || 'Unknown',
    description: job.description,
    type,
    workMode,
    url: job.redirect_url || '',
    created: job.created,
    skills: skills.length > 0 ? skills : ['General'],
  };
}

export async function fetchJobs(filters = {}) {
  // If no Adzuna credentials, use sample data
  if (!ADZUNA_APP_ID || !ADZUNA_APP_KEY) {
    console.log('No Adzuna API credentials found, using sample data');
    return filterSampleJobs(SAMPLE_JOBS, filters);
  }

  try {
    const params = new URLSearchParams({
      app_id: ADZUNA_APP_ID,
      app_key: ADZUNA_APP_KEY,
      results_per_page: '25',
      // Adzuna expects `content-type` (hyphen), not `content_type` (underscore).
      'content-type': 'application/json',
    });

    if (filters.role) params.append('what', filters.role);
    if (filters.location) params.append('where', filters.location);
    if (filters.jobType) {
      const typeMap = { 'Full-time': 'full_time', 'Part-time': 'part_time', 'Contract': 'contract' };
      if (typeMap[filters.jobType]) params.append('what_and', typeMap[filters.jobType]);
    }

    const country = filters.country || 'in'; // Default to India
    const url = `${BASE_URL}/${country}/search/1?${params.toString()}`;
    const response = await fetch(url, { signal: AbortSignal.timeout(15000) });

    if (!response.ok) {
      console.error('Adzuna API error:', response.status);
      return filterSampleJobs(SAMPLE_JOBS, filters);
    }

    const data = await response.json();
    const jobs = (data.results || []).map(mapAdzunaJob);
    return filterSampleJobs(jobs, filters);
  } catch (err) {
    console.error('Adzuna fetch error:', err);
    return filterSampleJobs(SAMPLE_JOBS, filters);
  }
}

function filterSampleJobs(jobs, filters) {
  let filtered = [...jobs];

  if (filters.role) {
    const q = filters.role.toLowerCase();
    filtered = filtered.filter(
      (j) => j.title.toLowerCase().includes(q) || j.description.toLowerCase().includes(q)
    );
  }

  if (filters.location) {
    const q = filters.location.toLowerCase();
    filtered = filtered.filter((j) => j.location.toLowerCase().includes(q));
  }

  if (filters.jobType && filters.jobType !== 'All') {
    filtered = filtered.filter((j) => j.type === filters.jobType);
  }

  if (filters.workMode && filters.workMode !== 'All') {
    filtered = filtered.filter((j) => j.workMode === filters.workMode);
  }

  if (filters.skills && filters.skills.length > 0) {
    filtered = filtered.filter((j) =>
      filters.skills.some((s) =>
        j.skills.map((sk) => sk.toLowerCase()).includes(s.toLowerCase()) ||
        j.description.toLowerCase().includes(s.toLowerCase())
      )
    );
  }

  if (filters.datePosted) {
    const now = Date.now();
    const cutoffs = {
      '24h': 24 * 60 * 60 * 1000,
      'week': 7 * 24 * 60 * 60 * 1000,
      'month': 30 * 24 * 60 * 60 * 1000,
    };
    if (cutoffs[filters.datePosted]) {
      filtered = filtered.filter((j) => now - new Date(j.created).getTime() <= cutoffs[filters.datePosted]);
    }
  }

  return filtered;
}
