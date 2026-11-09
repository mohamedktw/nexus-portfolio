import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

interface Project { id: string; name: string; description: string; color: string; progress: number; status: string; dueDate: string; team: string[]; }
interface Task { id: string; title: string; project: string; status: 'In progress' | 'In review' | 'Todo' | 'Done'; priority: 'High' | 'Medium' | 'Low'; assignee: string; dueDate: string; }

@Component({ selector: 'nx-root', standalone: true, imports: [CommonModule, FormsModule], templateUrl: './app.component.html' })
export class AppComponent {
  private http = inject(HttpClient);
  activeNav = signal('Overview');
  darkMode = signal(true);
  showCreate = signal(false);
  search = signal('');
  filter = signal('All tasks');
  toast = signal('');
  newTask = { title: '', project: 'Website redesign', priority: 'Medium', assignee: 'Alex Morgan' };
  projects = signal<Project[]>([
    { id: 'PR-024', name: 'Website redesign', description: 'Marketing site · Q4 launch', color: '#8b7cff', progress: 78, status: 'On track', dueDate: 'Nov 21, 2026', team: ['AM','JL','SK','+2'] },
    { id: 'PR-023', name: 'Mobile application', description: 'iOS & Android · Product', color: '#43c6a4', progress: 56, status: 'On track', dueDate: 'Dec 04, 2026', team: ['JL','SK','MC'] },
    { id: 'PR-022', name: 'Customer portal', description: 'Platform · Experience', color: '#e6a45e', progress: 34, status: 'At risk', dueDate: 'Nov 28, 2026', team: ['AM','MC','+1'] },
    { id: 'PR-021', name: 'Design system', description: 'Foundations · Design', color: '#e879a7', progress: 91, status: 'On track', dueDate: 'Nov 15, 2026', team: ['SK','JL'] }
  ]);
  tasks = signal<Task[]>([
    { id:'TSK-184', title:'Finalize homepage wireframes', project:'Website redesign', status:'In progress', priority:'High', assignee:'Alex Morgan', dueDate:'Today' },
    { id:'TSK-183', title:'Review API integration plan', project:'Mobile application', status:'In review', priority:'Medium', assignee:'Jordan Lee', dueDate:'Today' },
    { id:'TSK-182', title:'Update component library', project:'Design system', status:'Todo', priority:'Low', assignee:'Sam Kim', dueDate:'Tomorrow' },
    { id:'TSK-181', title:'Implement account settings', project:'Customer portal', status:'In progress', priority:'High', assignee:'Mia Chen', dueDate:'Nov 12' },
    { id:'TSK-180', title:'Accessibility audit', project:'Website redesign', status:'Done', priority:'Medium', assignee:'Jordan Lee', dueDate:'Nov 08' }
  ]);
  filteredTasks = computed(() => this.tasks().filter(t => (this.filter() === 'All tasks' || t.status === this.filter()) && (t.title + t.project + t.assignee).toLowerCase().includes(this.search().toLowerCase())));
  completed = computed(() => this.tasks().filter(t => t.status === 'Done').length);
  constructor() {
    this.http.get<Project[]>('http://localhost:4000/api/projects').subscribe({ next: data => { if (data.length) this.projects.set(data); }, error: () => {} });
    this.http.get<Task[]>('http://localhost:4000/api/tasks').subscribe({ next: data => { if (data.length) this.tasks.set(data); }, error: () => {} });
  }
  weekdays = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  calendarOffset = signal(0);
  members = [
    {name:'Alex Morgan',role:'Workspace administrator',department:'Product',email:'alex@nexus.demo'},
    {name:'Jordan Lee',role:'Senior engineer',department:'Engineering',email:'jordan@nexus.demo'},
    {name:'Sam Kim',role:'Product designer',department:'Design',email:'sam@nexus.demo'},
    {name:'Mia Chen',role:'Product manager',department:'Operations',email:'mia@nexus.demo'}
  ];
  activityItems = [
    {actor:'Jordan Lee',action:'completed a task',detail:'API integration plan · Mobile application',time:'12 minutes ago'},
    {actor:'Sam Kim',action:'uploaded a file',detail:'Design system components',time:'48 minutes ago'},
    {actor:'Mia Chen',action:'commented on a project',detail:'Customer portal · Platform',time:'2 hours ago'},
    {actor:'Alex Morgan',action:'created a project',detail:'Website redesign',time:'Yesterday'}
  ];
  pageSubtitle() { return ({Projects:'Monitor progress and delivery across your projects','My tasks':'Stay focused and keep work moving',Calendar:'Plan your month and track important deadlines',Team:'Meet the people building great things',Analytics:'Understand your team’s performance',Activity:'Follow what is happening in your workspace',Settings:'Manage workspace preferences'} as Record<string,string>)[this.activeNav()] ?? ''; }
  metrics = computed(() => [
    {label:'Total projects',value:String(this.projects().length),description:'Projects in workspace'},
    {label:'Total tasks',value:String(this.tasks().length),description:'Tasks across projects'},
    {label:'Completed',value:String(this.completed()),description:'Tasks marked done'},
    {label:'Completion rate',value:`${Math.round(this.completed() / Math.max(this.tasks().length,1)*100)}%`,description:'Overall task completion'}
  ]);
  statusCounts = computed(() => (['Todo','In progress','In review','Done'] as const).map(name => {const count=this.tasks().filter(t=>t.status===name).length;return {name,count,percent: `${Math.round(count/Math.max(1,this.tasks().length)*100)}%`};}));
  monthDate() { const d = new Date(2026,10,1);d.setMonth(d.getMonth()+this.calendarOffset());return d; }
  calendarTitle() { return this.monthDate().toLocaleString('en-US',{month:'long',year:'numeric'}); }
  changeMonth(step:number) { this.calendarOffset.update(v=>v+step); }
  calendarDays() { const date=this.monthDate();const first=date.getDay();const length=new Date(date.getFullYear(),date.getMonth()+1,0).getDate();return Array.from({length:42},(_,i)=>{const d=new Date(date.getFullYear(),date.getMonth(),i-first+1);return {day:d.getDate(),date:d,current:d.getMonth()===date.getMonth()};}); }
  deadlinesOn(day:{date:Date,current:boolean}) { if(!day.current)return [];return this.projects().filter(p=>{const d=new Date(p.dueDate);return !Number.isNaN(d.getTime()) && d.toDateString()===day.date.toDateString();}); }
  setNav(item: string) { this.activeNav.set(item); }
  toggleTheme() { this.darkMode.update(v => !v); document.documentElement.dataset['theme'] = this.darkMode() ? 'dark' : 'light'; }
  createTask() {
    if (!this.newTask.title.trim()) return;
    const task: Task = { id: `TSK-${190 + this.tasks().length}`, title: this.newTask.title.trim(), project: this.newTask.project, status: 'Todo', priority: this.newTask.priority as Task['priority'], assignee: this.newTask.assignee, dueDate: 'Tomorrow' };
    this.tasks.update(items => [task, ...items]);
    this.http.post('http://localhost:4000/api/tasks', task).subscribe({ error: () => {} });
    this.newTask.title = ''; this.showCreate.set(false); this.notify('Task created successfully');
  }
  cycleStatus(task: Task) {
    const states: Task['status'][] = ['Todo', 'In progress', 'In review', 'Done'];
    const next = states[(states.indexOf(task.status) + 1) % states.length];
    this.tasks.update(items => items.map(t => t.id === task.id ? { ...t, status: next } : t));
    this.http.patch(`http://localhost:4000/api/tasks/${task.id}`, { status: next }).subscribe({ error: () => {} });
  }
  notify(message: string) { this.toast.set(message); setTimeout(() => this.toast.set(''), 2600); }
  initials(name: string) { return name.split(' ').map(s => s[0]).join('').slice(0,2).toUpperCase(); }
}
