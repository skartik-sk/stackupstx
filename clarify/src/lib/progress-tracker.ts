import fs from 'fs-extra';
import path from 'path';

export interface TodoItem {
  id: string;
  text: string;
  completed: boolean;
  priority: 'A' | 'B' | 'C' | null;
  projects: string[];
  contexts: string[];
  creationDate: Date | null;
  completionDate: Date | null;
  dueDate: Date | null;
}

export interface ProjectProgress {
  projectName: string;
  totalTasks: number;
  completedTasks: number;
  percentage: number;
  estimatedCompletion: Date | null;
  lastUpdated: Date;
}

export interface ProjectAnalysis {
  overview: {
    totalFiles: number;
    totalLines: number;
    languages: Record<string, number>;
    lastModified: Date;
  };
  components: {
    contracts: number;
    tests: number;
    documentation: number;
    configuration: number;
  };
  progress: {
    development: number;
    testing: number;
    deployment: number;
    documentation: number;
  };
  todos: TodoItem[];
  recommendations: string[];
}

class ProgressTracker {
  private todoFilePath: string;
  private projectPath: string;

  constructor(projectPath: string = process.cwd()) {
    this.projectPath = projectPath;
    this.todoFilePath = path.join(projectPath, 'todo.txt');
  }

  // Parse todo.txt format
  parseTodoLine(line: string): TodoItem | null {
    if (!line.trim()) return null;

    const id = Math.random().toString(36).substr(2, 9);
    let text = line.trim();
    let completed = false;
    let priority: 'A' | 'B' | 'C' | null = null;
    let creationDate: Date | null = null;
    let completionDate: Date | null = null;
    let dueDate: Date | null = null;
    const projects: string[] = [];
    const contexts: string[] = [];

    // Check if completed
    if (text.startsWith('x ')) {
      completed = true;
      text = text.substring(2);
    }

    // Parse priority
    const priorityMatch = text.match(/^\\(([ABC])\\)\\s+/);
    if (priorityMatch) {
      priority = priorityMatch[1] as 'A' | 'B' | 'C';
      text = text.replace(priorityMatch[0], '');
    }

    // Parse dates
    const dateMatches = text.match(/\\b(\\d{4}-\\d{2}-\\d{2})\\b/g);
    if (dateMatches) {
      if (completed && dateMatches.length >= 2) {
        completionDate = new Date(dateMatches[0]);
        creationDate = new Date(dateMatches[1]);
      } else if (dateMatches.length >= 1) {
        creationDate = new Date(dateMatches[0]);
      }
      // Remove dates from text
      dateMatches.forEach(date => {
        text = text.replace(date, '').trim();
      });
    }

    // Parse projects (+project)
    const projectMatches = text.match(/\\+[\\w-]+/g);
    if (projectMatches) {
      projects.push(...projectMatches.map(p => p.substring(1)));
    }

    // Parse contexts (@context)
    const contextMatches = text.match(/@[\\w-]+/g);
    if (contextMatches) {
      contexts.push(...contextMatches.map(c => c.substring(1)));
    }

    // Parse due date
    const dueDateMatch = text.match(/due:(\\d{4}-\\d{2}-\\d{2})/);
    if (dueDateMatch) {
      dueDate = new Date(dueDateMatch[1]);
      text = text.replace(dueDateMatch[0], '').trim();
    }

    // Clean up text
    text = text.replace(/\\+[\\w-]+/g, '').replace(/@[\\w-]+/g, '').replace(/\\s+/g, ' ').trim();

    return {
      id,
      text,
      completed,
      priority,
      projects,
      contexts,
      creationDate,
      completionDate,
      dueDate
    };
  }

  // Format todo item back to todo.txt format
  formatTodoItem(item: TodoItem): string {
    let line = '';

    // Completion marker
    if (item.completed) {
      line += 'x ';
    }

    // Priority
    if (item.priority) {
      line += `(${item.priority}) `;
    }

    // Dates
    if (item.completionDate && item.completed) {
      line += `${item.completionDate.toISOString().split('T')[0]} `;
    }
    if (item.creationDate) {
      line += `${item.creationDate.toISOString().split('T')[0]} `;
    }

    // Text
    line += item.text;

    // Projects
    if (item.projects.length > 0) {
      line += ' ' + item.projects.map(p => `+${p}`).join(' ');
    }

    // Contexts
    if (item.contexts.length > 0) {
      line += ' ' + item.contexts.map(c => `@${c}`).join(' ');
    }

    // Due date
    if (item.dueDate) {
      line += ` due:${item.dueDate.toISOString().split('T')[0]}`;
    }

    return line;
  }

  // Load todos from todo.txt
  async loadTodos(): Promise<TodoItem[]> {
    try {
      if (!await fs.pathExists(this.todoFilePath)) {
        return [];
      }

      const content = await fs.readFile(this.todoFilePath, 'utf-8');
      const lines = content.split('\\n');
      
      return lines
        .map(line => this.parseTodoLine(line))
        .filter((item): item is TodoItem => item !== null);
    } catch (error) {
      console.error('Error loading todos:', error);
      return [];
    }
  }

  // Save todos to todo.txt
  async saveTodos(todos: TodoItem[]): Promise<void> {
    try {
      const content = todos
        .map(todo => this.formatTodoItem(todo))
        .join('\\n');
      
      await fs.writeFile(this.todoFilePath, content, 'utf-8');
    } catch (error) {
      console.error('Error saving todos:', error);
      throw error;
    }
  }

  // Add a new todo item
  async addTodo(
    text: string, 
    options: {
      priority?: 'A' | 'B' | 'C';
      projects?: string[];
      contexts?: string[];
      dueDate?: Date;
    } = {}
  ): Promise<TodoItem> {
    const todos = await this.loadTodos();
    
    const newTodo: TodoItem = {
      id: Math.random().toString(36).substr(2, 9),
      text,
      completed: false,
      priority: options.priority || null,
      projects: options.projects || [],
      contexts: options.contexts || [],
      creationDate: new Date(),
      completionDate: null,
      dueDate: options.dueDate || null
    };

    todos.push(newTodo);
    await this.saveTodos(todos);
    
    return newTodo;
  }

  // Complete a todo item
  async completeTodo(todoId: string): Promise<void> {
    const todos = await this.loadTodos();
    const todo = todos.find(t => t.id === todoId);
    
    if (todo) {
      todo.completed = true;
      todo.completionDate = new Date();
      await this.saveTodos(todos);
    }
  }

  // Remove a todo item
  async removeTodo(todoId: string): Promise<void> {
    const todos = await this.loadTodos();
    const filteredTodos = todos.filter(t => t.id !== todoId);
    await this.saveTodos(filteredTodos);
  }

  // Get project progress
  async getProjectProgress(projectName?: string): Promise<ProjectProgress[]> {
    const todos = await this.loadTodos();
    const projects = projectName ? [projectName] : this.getUniqueProjects(todos);
    
    return projects.map(project => {
      const projectTodos = todos.filter(todo => 
        todo.projects.includes(project)
      );
      
      const totalTasks = projectTodos.length;
      const completedTasks = projectTodos.filter(t => t.completed).length;
      const percentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
      
      // Estimate completion based on current velocity
      let estimatedCompletion: Date | null = null;
      if (totalTasks > completedTasks) {
        const recentCompletions = projectTodos
          .filter(t => t.completed && t.completionDate)
          .sort((a, b) => b.completionDate!.getTime() - a.completionDate!.getTime())
          .slice(0, 5); // Last 5 completions
        
        if (recentCompletions.length >= 2) {
          const avgDaysBetweenCompletions = this.calculateAverageCompletionTime(recentCompletions);
          const remainingTasks = totalTasks - completedTasks;
          const estimatedDays = remainingTasks * avgDaysBetweenCompletions;
          estimatedCompletion = new Date(Date.now() + estimatedDays * 24 * 60 * 60 * 1000);
        }
      }
      
      return {
        projectName: project,
        totalTasks,
        completedTasks,
        percentage,
        estimatedCompletion,
        lastUpdated: new Date()
      };
    });
  }

  // Analyze project structure and progress
  async analyzeProject(): Promise<ProjectAnalysis> {
    const analysis: ProjectAnalysis = {
      overview: {
        totalFiles: 0,
        totalLines: 0,
        languages: {},
        lastModified: new Date(0)
      },
      components: {
        contracts: 0,
        tests: 0,
        documentation: 0,
        configuration: 0
      },
      progress: {
        development: 0,
        testing: 0,
        deployment: 0,
        documentation: 0
      },
      todos: await this.loadTodos(),
      recommendations: []
    };

    try {
      // Analyze file structure
      const files = await this.getProjectFiles();
      analysis.overview.totalFiles = files.length;

      for (const file of files) {
        const stats = await fs.stat(file);
        if (stats.mtime > analysis.overview.lastModified) {
          analysis.overview.lastModified = stats.mtime;
        }

        const ext = path.extname(file).toLowerCase();
        const content = await fs.readFile(file, 'utf-8').catch(() => '');
        const lines = content.split('\\n').length;
        analysis.overview.totalLines += lines;

        // Count by language
        const lang = this.getLanguageFromExtension(ext);
        analysis.overview.languages[lang] = (analysis.overview.languages[lang] || 0) + lines;

        // Categorize files
        if (ext === '.clar' || file.includes('contract')) {
          analysis.components.contracts++;
        } else if (file.includes('test') || ext === '.test.ts' || ext === '.spec.ts') {
          analysis.components.tests++;
        } else if (ext === '.md' || file.includes('doc')) {
          analysis.components.documentation++;
        } else if (['package.json', 'tsconfig.json', '.env'].some(config => file.includes(config))) {
          analysis.components.configuration++;
        }
      }

      // Calculate progress percentages
      const todos = analysis.todos;
      const devTodos = todos.filter(t => t.contexts.includes('dev') || t.contexts.includes('development'));
      const testTodos = todos.filter(t => t.contexts.includes('test') || t.contexts.includes('testing'));
      const deployTodos = todos.filter(t => t.contexts.includes('deploy') || t.contexts.includes('deployment'));
      const docTodos = todos.filter(t => t.contexts.includes('docs') || t.contexts.includes('documentation'));

      analysis.progress.development = this.calculateProgressPercentage(devTodos);
      analysis.progress.testing = this.calculateProgressPercentage(testTodos);
      analysis.progress.deployment = this.calculateProgressPercentage(deployTodos);
      analysis.progress.documentation = this.calculateProgressPercentage(docTodos);

      // Generate recommendations
      analysis.recommendations = this.generateRecommendations(analysis);

    } catch (error) {
      console.error('Error analyzing project:', error);
    }

    return analysis;
  }

  // Generate progress report
  async generateProgressReport(): Promise<string> {
    const analysis = await this.analyzeProject();
    const projectProgress = await this.getProjectProgress();

    let report = `# Project Progress Report
Generated: ${new Date().toISOString()}

## Overview
- **Total Files**: ${analysis.overview.totalFiles}
- **Total Lines of Code**: ${analysis.overview.totalLines.toLocaleString()}
- **Last Modified**: ${analysis.overview.lastModified.toLocaleString()}

## Languages
${Object.entries(analysis.overview.languages)
  .sort(([,a], [,b]) => b - a)
  .map(([lang, lines]) => `- **${lang}**: ${lines.toLocaleString()} lines`)
  .join('\\n')}

## Components
- **Smart Contracts**: ${analysis.components.contracts}
- **Tests**: ${analysis.components.tests}
- **Documentation**: ${analysis.components.documentation}
- **Configuration**: ${analysis.components.configuration}

## Progress by Category
- **Development**: ${analysis.progress.development}%
- **Testing**: ${analysis.progress.testing}%
- **Deployment**: ${analysis.progress.deployment}%
- **Documentation**: ${analysis.progress.documentation}%

## Project Progress
${projectProgress.map(project => `
### ${project.projectName}
- **Progress**: ${project.completedTasks}/${project.totalTasks} (${project.percentage}%)
- **Estimated Completion**: ${project.estimatedCompletion?.toDateString() || 'TBD'}
`).join('')}

## Todo Summary
- **Total Tasks**: ${analysis.todos.length}
- **Completed**: ${analysis.todos.filter(t => t.completed).length}
- **Pending**: ${analysis.todos.filter(t => !t.completed).length}
- **High Priority**: ${analysis.todos.filter(t => t.priority === 'A').length}
- **Overdue**: ${analysis.todos.filter(t => t.dueDate && t.dueDate < new Date() && !t.completed).length}

## Recommendations
${analysis.recommendations.map(rec => `- ${rec}`).join('\\n')}

## Next Actions
${analysis.todos
  .filter(t => !t.completed)
  .sort((a, b) => {
    if (a.priority && b.priority) {
      return a.priority.localeCompare(b.priority);
    }
    if (a.priority && !b.priority) return -1;
    if (!a.priority && b.priority) return 1;
    return 0;
  })
  .slice(0, 5)
  .map(todo => `- ${todo.priority ? `(${todo.priority}) ` : ''}${todo.text}`)
  .join('\\n')}
`;

    return report;
  }

  // Initialize project with common todos
  async initializeProject(projectName: string): Promise<void> {
    const commonTodos = [
      { text: 'Set up project structure', priority: 'A' as const, contexts: ['dev'] },
      { text: 'Configure development environment', priority: 'A' as const, contexts: ['dev'] },
      { text: 'Write initial smart contract', priority: 'A' as const, contexts: ['dev', 'contract'] },
      { text: 'Create comprehensive test suite', priority: 'B' as const, contexts: ['test'] },
      { text: 'Set up CI/CD pipeline', priority: 'B' as const, contexts: ['deploy'] },
      { text: 'Write API documentation', priority: 'B' as const, contexts: ['docs'] },
      { text: 'Deploy to testnet', priority: 'B' as const, contexts: ['deploy'] },
      { text: 'Security audit', priority: 'A' as const, contexts: ['security'] },
      { text: 'Deploy to mainnet', priority: 'C' as const, contexts: ['deploy'] },
      { text: 'Create user guide', priority: 'C' as const, contexts: ['docs'] }
    ];

    for (const todo of commonTodos) {
      await this.addTodo(todo.text, {
        priority: todo.priority,
        projects: [projectName],
        contexts: todo.contexts
      });
    }
  }

  // Helper methods
  private async getProjectFiles(): Promise<string[]> {
    const files: string[] = [];
    
    const walk = async (dir: string) => {
      const entries = await fs.readdir(dir, { withFileTypes: true });
      
      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        
        if (entry.isDirectory()) {
          // Skip node_modules, .git, dist, etc.
          if (!['node_modules', '.git', 'dist', 'build', '.next'].includes(entry.name)) {
            await walk(fullPath);
          }
        } else {
          files.push(fullPath);
        }
      }
    };

    await walk(this.projectPath);
    return files;
  }

  private getLanguageFromExtension(ext: string): string {
    const languageMap: Record<string, string> = {
      '.ts': 'TypeScript',
      '.tsx': 'TypeScript',
      '.js': 'JavaScript',
      '.jsx': 'JavaScript',
      '.clar': 'Clarity',
      '.py': 'Python',
      '.rs': 'Rust',
      '.go': 'Go',
      '.json': 'JSON',
      '.md': 'Markdown',
      '.yml': 'YAML',
      '.yaml': 'YAML',
      '.toml': 'TOML'
    };

    return languageMap[ext] || 'Other';
  }

  private getUniqueProjects(todos: TodoItem[]): string[] {
    const projects = new Set<string>();
    todos.forEach(todo => {
      todo.projects.forEach(project => projects.add(project));
    });
    return Array.from(projects);
  }

  private calculateAverageCompletionTime(completions: TodoItem[]): number {
    if (completions.length < 2) return 1;

    const intervals: number[] = [];
    for (let i = 0; i < completions.length - 1; i++) {
      const current = completions[i].completionDate!.getTime();
      const next = completions[i + 1].completionDate!.getTime();
      const daysDiff = Math.abs(current - next) / (1000 * 60 * 60 * 24);
      intervals.push(daysDiff);
    }

    return intervals.reduce((sum, interval) => sum + interval, 0) / intervals.length;
  }

  private calculateProgressPercentage(todos: TodoItem[]): number {
    if (todos.length === 0) return 0;
    const completed = todos.filter(t => t.completed).length;
    return Math.round((completed / todos.length) * 100);
  }

  private generateRecommendations(analysis: ProjectAnalysis): string[] {
    const recommendations: string[] = [];

    // Check for missing components
    if (analysis.components.contracts === 0) {
      recommendations.push('Create smart contracts for your project');
    }

    if (analysis.components.tests === 0) {
      recommendations.push('Add test coverage for your smart contracts');
    }

    if (analysis.components.documentation === 0) {
      recommendations.push('Add documentation (README, API docs)');
    }

    // Check progress balance
    const progressValues = Object.values(analysis.progress);
    const avgProgress = progressValues.reduce((sum, p) => sum + p, 0) / progressValues.length;

    if (analysis.progress.testing < avgProgress - 20) {
      recommendations.push('Focus on improving test coverage');
    }

    if (analysis.progress.documentation < avgProgress - 20) {
      recommendations.push('Update project documentation');
    }

    if (analysis.progress.deployment < avgProgress - 10 && analysis.progress.development > 50) {
      recommendations.push('Consider deployment to testnet');
    }

    // Check for overdue tasks
    const overdueTasks = analysis.todos.filter(t => 
      t.dueDate && t.dueDate < new Date() && !t.completed
    );
    if (overdueTasks.length > 0) {
      recommendations.push(`Address ${overdueTasks.length} overdue task(s)`);
    }

    // Check for high priority tasks
    const highPriorityTasks = analysis.todos.filter(t => 
      t.priority === 'A' && !t.completed
    );
    if (highPriorityTasks.length > 0) {
      recommendations.push(`Complete ${highPriorityTasks.length} high priority task(s)`);
    }

    return recommendations;
  }
}

// Export singleton instance for the current project
export const progressTracker = new ProgressTracker();

export default ProgressTracker;
