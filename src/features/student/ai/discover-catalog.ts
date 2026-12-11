const engineeringCourses = [
  { title: 'Python for AI Engineering', description: 'Build Python fluency through typed programs, testing, Git, command-line tools, and HTTP APIs. Ship a tested service that cleans and validates incoming data.' },
  { title: 'Data and Math for Machine Learning', description: 'Use SQL, NumPy, and probability to prepare reproducible datasets. Practice feature engineering, linear algebra, exploratory analysis, and data quality checks.' },
  { title: 'Applied Machine Learning and Evaluation', description: 'Train baselines and tree models, handle data leakage and imbalance, and select meaningful evaluation metrics. Deliver a reproducible model and error analysis.' },
  { title: 'Deep Learning and Transformers', description: 'Train neural networks in PyTorch and trace how tokenization, embeddings, self-attention, and transformer inference work. Measure quality and compute trade-offs.' },
  { title: 'LLM Applications and Retrieval', description: 'Build a document-grounded assistant with structured outputs, retrieval, reranking, citations, and tool calling. Evaluate answer quality and guard against instruction injection.' },
  { title: 'Fine-Tuning and Efficient Inference', description: 'Build clean instruction datasets, compare prompting and fine-tuning, and practice parameter-efficient adaptation. Benchmark quantization, batching, cost, and latency.' },
  { title: 'Production AI, MLOps, and Reliability', description: 'Package and deploy a model-backed service with CI, tracing, versioned assets, and monitoring. Practice load testing, authorization, privacy controls, and rollback.' },
  { title: 'AI Engineering Capstone', description: 'Take a real problem from requirements to a deployed AI product. Publish an evaluation report, architecture decisions, operating costs, failure analysis, and a maintenance plan.' },
];

export type CourseBrief = { title: string; description: string };
type CatalogPath = CourseBrief & { slug: string; courses: CourseBrief[] };

export const catalog: CatalogPath[] = [
  { slug: 'ai-engineering', title: 'AI Engineering Roadmap', description: 'Go from your first Python service to a deployed AI capstone with a measured evaluation and operating budget.', courses: engineeringCourses },
  { slug: 'creative-writing', title: 'Creative Writing', description: 'Develop a short story through observation, scene writing, revision and editing.', courses: [
    { title: 'Writing a Scene', description: 'Use a character’s actions, dialogue and setting to build a scene around a decision.' },
    { title: 'Point of View', description: 'Rewrite one event from different perspectives and assess what each narrator lets the reader know.' },
    { title: 'Revising Short Fiction', description: 'Trace the conflict through a complete draft and revise its structure, pacing and language.' },
  ] },
  { slug: 'world-history', title: 'Studying World History', description: 'Read sources in context and build an argument about change over time.', courses: [
    { title: 'Reading Primary Sources', description: 'Identify an author’s audience and compare two accounts of the same event.' },
    { title: 'Trade and Exchange', description: 'Use maps and records to explain how goods and ideas moved between societies.' },
    { title: 'Historical Arguments', description: 'Use dated evidence to defend a claim and discuss competing interpretations.' },
  ] },
  { slug: 'data-engineering', title: 'Data Engineering', description: 'Follow a dataset from raw events to tested tables that an analytics team can trust.', courses: [
    { title: 'SQL for Analytics', description: 'Join, aggregate, and window an event dataset to answer concrete questions about customers and products.' },
    { title: 'Building Data Pipelines', description: 'Load raw files into a warehouse, handle late records, and rerun a failed batch without duplicating rows.' },
    { title: 'Warehouse Quality and Lineage', description: 'Track how a reported metric was produced and test the tables that contribute to it.' },
  ] },
  { slug: 'product-design', title: 'Product Design', description: 'Turn an observed learner problem into a tested, accessible product prototype.', courses: [
    { title: 'User Research in Practice', description: 'Plan interviews, separate evidence from assumptions, and prioritize a problem worth solving.' },
    { title: 'Interaction Design', description: 'Map a user journey and prototype its navigation, form states, errors, and recovery paths.' },
    { title: 'Usability Testing', description: 'Observe people using a prototype, measure task completion, and revise the design from the findings.' },
  ] },
  { slug: 'web-engineering', title: 'Full-Stack Web Development', description: 'Build a responsive web application, connect its API, and deliver it to users.', courses: [
    { title: 'Accessible Web Interfaces', description: 'Build a responsive interface with semantic HTML, keyboard support, and readable form feedback.' },
    { title: 'Web APIs and Persistence', description: 'Design a resource-oriented API and store validated application records in a relational database.' },
    { title: 'Shipping a Web Application', description: 'Automate checks, configure a production build, and practice deploying and rolling back a release.' },
  ] },
  { slug: 'analytics', title: 'Data Analytics', description: 'Use evidence to turn a business question into an analysis someone can act on.', courses: [
    { title: 'Exploratory Data Analysis', description: 'Profile a dataset, investigate missing values, and visualize distributions before drawing conclusions.' },
    { title: 'Experiments and Inference', description: 'Design a controlled comparison and interpret variation, uncertainty, and practical significance.' },
    { title: 'Communicating with Data', description: 'Create a concise dashboard and explain a recommendation with its supporting evidence and limitations.' },
  ] },
  { slug: 'cloud-operations', title: 'Cloud Operations', description: 'Host a service, watch it under load, and rehearse recovery when something breaks.', courses: [
    { title: 'Linux Service Operations', description: 'Configure a Linux service, inspect its logs, and diagnose networking and resource problems.' },
    { title: 'Infrastructure as Code', description: 'Describe a repeatable environment in version control and review changes before applying them.' },
    { title: 'Observability and Recovery', description: 'Define service indicators, build useful alerts, and rehearse restoring a workload from backup.' },
  ] },
  { slug: 'mobile-development', title: 'Mobile App Development', description: 'Take a mobile product from its first screen to a tested device build.', courses: [
    { title: 'Mobile Interface Foundations', description: 'Build touch-friendly screens and navigation that work at different sizes and text scales.' },
    { title: 'Mobile Data and Sync', description: 'Use a remote API and local cache to keep a mobile workflow usable across intermittent connections.' },
    { title: 'Device Testing and Release', description: 'Test on physical devices, investigate crashes, and prepare an application for a staged release.' },
  ] },
  { slug: 'applied-math', title: 'Mathematics for Computing', description: 'Connect algebra, probability, and optimization to decisions made by software.', courses: [
    { title: 'Vectors and Matrices', description: 'Represent real data as vectors and use matrix operations to transform it and measure similarity.' },
    { title: 'Probability Through Simulation', description: 'Build small simulations to reason about conditional probability, sampling, and uncertainty.' },
    { title: 'Optimization Methods', description: 'Trace a loss function and compare gradient-based methods for finding useful parameter values.' },
  ] },
  { slug: 'product-management', title: 'Product Management', description: 'Choose a problem, define a small release, and measure what changes for users.', courses: [
    { title: 'Product Discovery', description: 'Translate interviews and usage evidence into a clear problem statement and testable assumptions.' },
    { title: 'Prioritization and Release Planning', description: 'Compare candidate features, identify dependencies, and define the smallest useful release.' },
    { title: 'Product Metrics', description: 'Instrument a workflow and assess whether a release improves activation, retention, or task success.' },
  ] },
  { slug: 'technical-writing', title: 'Technical Writing', description: 'Help readers complete real tasks through clear tutorials and accurate reference material.', courses: [
    { title: 'Writing Technical Tutorials', description: 'Plan a task-based tutorial and verify that a new reader can follow every step independently.' },
    { title: 'API Documentation', description: 'Explain endpoints, authentication, request examples, and error recovery for API consumers.' },
    { title: 'Documentation Maintenance', description: 'Audit aging content, test examples, and keep published guidance aligned with product releases.' },
  ] },
];

export function catalogUrl(slug: string) {
  return slug === 'ai-engineering' ? '/learn/ai-engineering' : '/learn/catalog/' + slug;
}
