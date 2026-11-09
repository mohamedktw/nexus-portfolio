import express, { type NextFunction, type Request, type Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { z } from 'zod';

const app = express();
const port = Number(process.env['PORT'] ?? 4000);
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: process.env['WEB_ORIGIN'] ?? 'http://localhost:4200' }));
app.use(express.json({ limit: '1mb' }));

interface Project { id: string; name: string; description: string; color: string; progress: number; status: string; dueDate: string; team: string[]; }
interface Task { id: string; title: string; project: string; status: 'In progress' | 'In review' | 'Todo' | 'Done'; priority: 'High' | 'Medium' | 'Low'; assignee: string; dueDate: string; }
let projects: Project[] = [
  { id:'PR-024', name:'Website redesign', description:'Marketing site · Q4 launch', color:'#8b7cff', progress:78, status:'On track', dueDate:'Nov 21, 2026', team:['AM','JL','SK','+2'] },
  { id:'PR-023', name:'Mobile application', description:'iOS & Android · Product', color:'#43c6a4', progress:56, status:'On track', dueDate:'Dec 04, 2026', team:['JL','SK','MC'] },
  { id:'PR-022', name:'Customer portal', description:'Platform · Experience', color:'#e6a45e', progress:34, status:'At risk', dueDate:'Nov 28, 2026', team:['AM','MC','+1'] },
  { id:'PR-021', name:'Design system', description:'Foundations · Design', color:'#e879a7', progress:91, status:'On track', dueDate:'Nov 15, 2026', team:['SK','JL'] }
];
let tasks: Task[] = [
  { id:'TSK-184', title:'Finalize homepage wireframes', project:'Website redesign', status:'In progress', priority:'High', assignee:'Alex Morgan', dueDate:'Today' },
  { id:'TSK-183', title:'Review API integration plan', project:'Mobile application', status:'In review', priority:'Medium', assignee:'Jordan Lee', dueDate:'Today' },
  { id:'TSK-182', title:'Update component library', project:'Design system', status:'Todo', priority:'Low', assignee:'Sam Kim', dueDate:'Tomorrow' },
  { id:'TSK-181', title:'Implement account settings', project:'Customer portal', status:'In progress', priority:'High', assignee:'Mia Chen', dueDate:'Nov 12' },
  { id:'TSK-180', title:'Accessibility audit', project:'Website redesign', status:'Done', priority:'Medium', assignee:'Jordan Lee', dueDate:'Nov 08' }
];
const activity = [
  { id:'ACT-1', actor:'Jordan Lee', action:'completed a task', detail:'Updated API integration plan · Mobile app', createdAt:'12 minutes ago' },
  { id:'ACT-2', actor:'Sam Kim', action:'uploaded a file', detail:'Design-system-v2.fig · Design system', createdAt:'48 minutes ago' },
  { id:'ACT-3', actor:'Mia Chen', action:'left a comment', detail:'“The latest iteration looks great!”', createdAt:'2 hours ago' }
];
const asyncHandler = (fn: (req: Request, res: Response) => unknown) => (req: Request, res: Response, next: NextFunction) => { try { Promise.resolve(fn(req, res)).catch(next); } catch (error) { next(error); } };
app.get('/api/health', (_req, res) => res.json({ status:'ok', service:'nexus-api', timestamp:new Date().toISOString() }));
app.get('/api/projects', (_req, res) => res.json(projects));
const projectSchema = z.object({ name:z.string().trim().min(3).max(80), description:z.string().trim().max(180).default('New project'), color:z.string().regex(/^#[0-9a-fA-F]{6}$/).default('#8b7cff'), dueDate:z.string().default('TBD') });
app.post('/api/projects', asyncHandler((req, res) => { const input = projectSchema.parse(req.body); const project: Project = { ...input, id:`PR-${String(25 + projects.length).padStart(3,'0')}`, progress:0, status:'On track', team:[] }; projects = [project, ...projects]; res.status(201).json(project); }));
app.get('/api/tasks', (req, res) => { const status = req.query['status']; res.json(typeof status === 'string' ? tasks.filter(task => task.status === status) : tasks); });
const taskSchema = z.object({ id:z.string().optional(), title:z.string().trim().min(2).max(140), project:z.string().min(1), status:z.enum(['In progress','In review','Todo','Done']).default('Todo'), priority:z.enum(['High','Medium','Low']).default('Medium'), assignee:z.string().min(1).default('Unassigned'), dueDate:z.string().default('TBD') });
app.post('/api/tasks', asyncHandler((req, res) => { const input = taskSchema.parse(req.body); const task: Task = { ...input, id:input.id ?? `TSK-${190 + tasks.length}` }; tasks = [task, ...tasks]; res.status(201).json(task); }));
app.patch('/api/tasks/:id', asyncHandler((req, res) => { const schema = taskSchema.partial().omit({ id:true }); const updates = schema.parse(req.body); const index = tasks.findIndex(task => task.id === req.params['id']); if (index < 0) return res.status(404).json({ error:'Task not found' }); tasks[index] = { ...tasks[index]!, ...updates }; return res.json(tasks[index]); }));
app.get('/api/activity', (_req, res) => res.json(activity));
app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => { if (error instanceof z.ZodError) return res.status(400).json({ error:'Validation failed', details:error.issues }); console.error(error); return res.status(500).json({ error:'Internal server error' }); });
app.listen(port, () => console.log(`Nexus API listening on http://localhost:${port}`));
