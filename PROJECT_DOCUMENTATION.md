# EduBoard - Project Analyzer
## Complete Coding Documentation

**Student:** M. Jaya Priya  
**Roll:** SP23CSU012  
**Semester:** 5th Semester Mini Project  
**Project:** Object-Oriented Software Engineering Analysis System

---

## Table of Contents
1. [Project Overview](#project-overview)
2. [Architecture & Design Patterns](#architecture--design-patterns)
3. [Core Models & Data Structures](#core-models--data-structures)
4. [Business Logic Implementation](#business-logic-implementation)
5. [Analyzer System](#analyzer-system)
6. [UI Components](#ui-components)
7. [Key Features](#key-features)
8. [Code Examples](#code-examples)

---

## Project Overview

**EduBoard** is an intelligent Project Analyzer system designed to analyze and evaluate software projects across multiple programming languages and frameworks. It provides comprehensive metrics, quality scores, and technical debt analysis.

### Key Capabilities
- Multi-language support (React, Node.js, Python)
- Automated code quality analysis
- PDF document analysis
- Real-time metrics calculation
- Interactive dashboard with analytics
- Project management (CRUD operations)

---

## Architecture & Design Patterns

### 1. **Factory Pattern** (Analyzer Factory)
The system uses the Factory Pattern to create appropriate analyzers based on project type.

**Location:** `lib/analyzers/analyzer-factory.ts`

\`\`\`typescript
export class AnalyzerFactory {
  static createAnalyzer(project: Project): BaseAnalyzer {
    const pdfFiles = project.files.filter((f) => f.extension === ".pdf")
    const codeFiles = project.files.filter((f) => f.isCodeFile)

    if (pdfFiles.length > 0 && codeFiles.length === 0) {
      return new PdfAnalyzer(project)
    }

    if (project instanceof ReactProject) {
      return new FrontendAnalyzer(project)
    } else if (project instanceof NodeProject) {
      return new BackendAnalyzer(project)
    } else if (project instanceof PythonProject) {
      return new PythonAnalyzer(project)
    } else {
      throw new Error(`No analyzer available for project type: ${project.getProjectType()}`)
    }
  }
}
\`\`\`

### 2. **Template Method Pattern** (Base Analyzer)
The BaseAnalyzer class defines the analysis workflow structure that can be overridden by specific analyzers.

**Location:** `lib/analyzers/base-analyzer.ts`

### 3. **Strategy Pattern** (Project Types)
Different project types (React, Node, Python) implement their own complexity calculation and analysis strategies.

### 4. **Singleton Pattern** (Project Manager)
The ProjectManager maintains a single instance for managing all projects.

---

## Core Models & Data Structures

### Project Model Hierarchy

\`\`\`
Project (Base Class)
├── ReactProject (Frontend)
├── NodeProject (Backend)
└── PythonProject (Python)
\`\`\`

### Base Project Class

**Location:** `lib/models/project.ts`

\`\`\`typescript
export class Project {
  protected _id: string
  protected _name: string
  protected _description: string
  protected _createdDate: Date
  protected _lastModified: Date
  protected _files: ProjectFile[]
  protected _dependencies: Dependency[]
  protected _metrics: ProjectMetrics | null
  protected _isPdfBased: boolean

  constructor(id: string, name: string, description: string) {
    this._id = id
    this._name = name
    this._description = description
    this._createdDate = new Date()
    this._lastModified = new Date()
    this._files = []
    this._dependencies = []
    this._metrics = null
    this._isPdfBased = false
  }

  // Getters for encapsulation
  get id(): string { return this._id }
  get name(): string { return this._name }
  get files(): ProjectFile[] { return [...this._files] }
  get dependencies(): Dependency[] { return [...this._dependencies] }
  get metrics(): ProjectMetrics | null { return this._metrics }

  // Common methods
  addFile(file: ProjectFile): void {
    this._files.push(file)
    this._lastModified = new Date()
  }

  addDependency(dependency: Dependency): void {
    this._dependencies.push(dependency)
  }

  getTotalLines(): number {
    return this._files.reduce((total, file) => total + file.lineCount, 0)
  }
}
\`\`\`

### ReactProject Implementation

\`\`\`typescript
export class ReactProject extends Project {
  private _framework: "React" | "Next.js" | "Vite"
  private _hasTypeScript: boolean
  private _hasTests: boolean

  constructor(id: string, name: string, description: string, 
              framework: "React" | "Next.js" | "Vite") {
    super(id, name, description)
    this._framework = framework
    this._hasTypeScript = false
    this._hasTests = false
  }

  getProjectType(): string {
    return "Frontend"
  }

  getMainLanguage(): string {
    return this._hasTypeScript ? "TypeScript" : "JavaScript"
  }

  calculateComplexity(): number {
    const jsFiles = this.getFilesByExtension(".js").length + 
                    this.getFilesByExtension(".jsx").length
    const tsFiles = this.getFilesByExtension(".ts").length + 
                    this.getFilesByExtension(".tsx").length
    const totalComponents = jsFiles + tsFiles

    const baseComplexity = Math.min(7, 
      Math.ceil((totalComponents + this._dependencies.length) / 15))

    let frameworkBonus = 0
    if (this._framework === "Next.js") frameworkBonus = -1
    if (this._framework === "Vite") frameworkBonus = -0.5

    const tsBonus = this._hasTypeScript ? -0.5 : 0
    return Math.max(1, Math.min(8, baseComplexity + frameworkBonus + tsBonus))
  }
}
\`\`\`

### NodeProject Implementation

\`\`\`typescript
export class NodeProject extends Project {
  private _runtime: "Node.js" | "Deno" | "Bun"
  private _hasDatabase: boolean
  private _apiEndpoints: number

  calculateComplexity(): number {
    const routeFiles = this._files.filter(
      (f) => f.path.includes("routes") || 
             f.path.includes("controllers") ||
             f.content.includes("app.get") ||
             f.content.includes("app.post")
    ).length

    const baseComplexity = Math.min(7,
      Math.ceil((routeFiles + this._dependencies.length + 
                 this._apiEndpoints) / 12))

    const dbBonus = this._hasDatabase ? -0.5 : 0
    const runtimeBonus = this._runtime === "Bun" ? -0.5 : 
                        this._runtime === "Deno" ? -0.3 : 0

    return Math.max(1, Math.min(8, 
           baseComplexity + dbBonus + runtimeBonus))
  }
}
\`\`\`

### Supporting Data Classes

\`\`\`typescript
export class ProjectFile {
  constructor(
    public path: string,
    public name: string,
    public extension: string,
    public size: number,
    public lineCount: number,
    public content: string,
    public lastModified: Date,
  ) {}

  get isCodeFile(): boolean {
    const codeExtensions = [".js", ".jsx", ".ts", ".tsx", ".py", 
                           ".java", ".cpp", ".c", ".cs", ".php", ".rb", ".go"]
    return codeExtensions.includes(this.extension)
  }
}

export class Dependency {
  constructor(
    public name: string,
    public version: string,
    public type: "production" | "development" | "peer",
    public isOutdated = false,
  ) {}
}

export class ProjectMetrics {
  constructor(
    public totalFiles: number,
    public totalLines: number,
    public codeLines: number,
    public commentLines: number,
    public blankLines: number,
    public complexity: number,
    public maintainabilityIndex: number,
    public testCoverage: number,
    public duplicateCodePercentage: number,
    public technicalDebt: number,
    public isPdfBased = false,
  ) {}

  get qualityScore(): number {
    const complexityScore = Math.max(0, 100 - this.complexity * 8)
    const maintainabilityScore = this.maintainabilityIndex
    const testScore = Math.min(100, this.testCoverage * 1.2)
    const duplicateScore = Math.max(0, 100 - this.duplicateCodePercentage * 1.5)
    const debtScore = Math.max(0, 100 - this.technicalDebt * 0.8)

    let weighted = complexityScore * 0.25 + maintainabilityScore * 0.35 + 
                   testScore * 0.15 + duplicateScore * 0.15 + debtScore * 0.1

    if (this.isPdfBased) {
      weighted = Math.max(0, weighted - 30)
    }

    return Math.round(Math.min(100, Math.max(0, weighted)))
  }

  get healthStatus(): "Excellent" | "Good" | "Fair" | "Poor" {
    const score = this.qualityScore
    if (score >= 85) return "Excellent"
    if (score >= 70) return "Good"
    if (score >= 50) return "Fair"
    return "Poor"
  }
}
\`\`\`

---

## Business Logic Implementation

### Project Manager

**Location:** `lib/project-manager.ts`

\`\`\`typescript
export interface AnalysisRecord {
  projectId: string
  projectName: string
  analyzedAt: Date
  qualityScore: number
  healthStatus: string
}

export class ProjectManager {
  private projects: Map<string, Project> = new Map()
  private analysisHistory: AnalysisRecord[] = []

  // Factory methods for creating different project types
  createReactProject(name: string, description: string, 
                    framework: "React" | "Next.js" | "Vite"): ReactProject {
    const id = this.generateId()
    const project = new ReactProject(id, name, description, framework)
    this.projects.set(id, project)
    return project
  }

  createNodeProject(name: string, description: string, 
                   runtime: "Node.js" | "Deno" | "Bun" = "Node.js"): NodeProject {
    const id = this.generateId()
    const project = new NodeProject(id, name, description, runtime)
    this.projects.set(id, project)
    return project
  }

  createPythonProject(name: string, description: string): PythonProject {
    const id = this.generateId()
    const project = new PythonProject(id, name, description)
    this.projects.set(id, project)
    return project
  }

  // Project management methods
  getProject(id: string): Project | undefined {
    return this.projects.get(id)
  }

  getAllProjects(): Project[] {
    return Array.from(this.projects.values())
  }

  removeProject(id: string): boolean {
    return this.projects.delete(id)
  }

  // Analysis methods
  async analyzeProject(projectId: string): Promise<void> {
    const project = this.projects.get(projectId)
    if (!project) {
      throw new Error(`Project with id ${projectId} not found`)
    }

    const analyzer = AnalyzerFactory.createAnalyzer(project)
    const metrics = await analyzer.analyze()

    this.analysisHistory.push({
      projectId: project.id,
      projectName: project.name,
      analyzedAt: new Date(),
      qualityScore: metrics.qualityScore,
      healthStatus: metrics.healthStatus,
    })
  }

  async analyzeAllProjects(): Promise<void> {
    const analysisPromises = Array.from(this.projects.keys())
      .map((id) => this.analyzeProject(id))
    await Promise.all(analysisPromises)
  }

  // Query methods
  getProjectsByType(type: string): Project[] {
    return this.getAllProjects().filter((project) => 
      project.getProjectType().includes(type))
  }

  getProjectsWithIssues(): Project[] {
    return this.getAllProjects().filter((project) => {
      const metrics = project.metrics
      return metrics && (metrics.qualityScore < 70 || 
             metrics.technicalDebt > 50)
    })
  }

  getAnalysisHistory(): AnalysisRecord[] {
    return [...this.analysisHistory]
  }

  private generateId(): string {
    return `project_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }
}
\`\`\`

---

## Analyzer System

### Base Analyzer

**Location:** `lib/analyzers/base-analyzer.ts`

The BaseAnalyzer provides the template method pattern for analysis:

\`\`\`typescript
export class BaseAnalyzer {
  protected project: Project

  constructor(project: Project) {
    this.project = project
  }

  async analyze(): Promise<ProjectMetrics> {
    console.log(`Starting analysis for ${this.project.name}...`)

    const metrics = await this.performAnalysis()
    const isPdfBased = this.project.hasPdfFiles() && 
      this.project.files.filter((f) => f.isCodeFile).length === 0
    
    if (isPdfBased) {
      this.project.markAsPdfBased()
    }

    this.project.setMetrics(metrics)
    console.log(`Analysis completed for ${this.project.name}`)
    return metrics
  }

  protected async performAnalysis(): Promise<ProjectMetrics> {
    const totalFiles = this.project.files.length
    let totalLines = 0, codeLines = 0, commentLines = 0, blankLines = 0

    this.project.files.forEach((file) => {
      const lineStats = this.countLines(file.content)
      totalLines += lineStats.total
      codeLines += lineStats.code
      commentLines += lineStats.comments
      blankLines += lineStats.blank
    })

    const complexity = this.project.calculateComplexity()
    const maintainabilityIndex = this.calculateMaintainabilityIndex(
      complexity, codeLines, commentLines)
    const testCoverage = this.estimateTestCoverage()
    const duplicateCodePercentage = this.calculateDuplicateCode()
    const technicalDebt = this.estimateTechnicalDebt()

    return this.createMetrics(
      totalFiles, totalLines, codeLines, commentLines, blankLines,
      complexity, maintainabilityIndex, testCoverage,
      duplicateCodePercentage, technicalDebt,
    )
  }

  protected countLines(content: string): 
    { total: number; code: number; comments: number; blank: number } {
    const lines = content.split("\n")
    let code = 0, comments = 0, blank = 0

    lines.forEach((line) => {
      const trimmed = line.trim()
      if (trimmed === "") {
        blank++
      } else if (trimmed.startsWith("//") || trimmed.startsWith("#") || 
                 trimmed.startsWith("/*")) {
        comments++
      } else {
        code++
      }
    })

    return { total: lines.length, code, comments, blank }
  }

  protected calculateMaintainabilityIndex(complexity: number, 
    linesOfCode: number, commentLines: number): number {
    let maintainability = 85

    maintainability -= complexity * 3

    if (linesOfCode > 1000) {
      maintainability -= Math.log10(linesOfCode / 1000) * 5
    }

    const commentRatio = linesOfCode > 0 ? 
      commentLines / linesOfCode : 0
    maintainability += Math.min(15, commentRatio * 100)

    return Math.min(100, Math.max(0, maintainability))
  }

  protected estimateTestCoverage(): number {
    const testFiles = this.project.files.filter(
      (f) => f.name.includes(".test.") || f.name.includes(".spec.") ||
             f.path.includes("test") || f.path.includes("__tests__"),
    )

    const codeFiles = this.project.files.filter(
      (f) => f.isCodeFile && !f.path.includes("test"))

    if (codeFiles.length === 0) return 0

    const coverage = Math.min(100, (testFiles.length / codeFiles.length) * 120)
    return coverage
  }

  protected calculateDuplicateCode(): number {
    const codeFiles = this.project.files.filter((f) => f.isCodeFile)
    const codeBlocks = new Map<string, number>()

    codeFiles.forEach((file) => {
      const lines = file.content.split("\n")
      for (let i = 0; i < lines.length - 3; i++) {
        const block = lines.slice(i, i + 3).join("\n").trim()
        if (block.length > 30) {
          codeBlocks.set(block, (codeBlocks.get(block) || 0) + 1)
        }
      }
    })

    const duplicateBlocks = Array.from(codeBlocks.values())
      .filter((count) => count > 1).length
    const totalBlocks = codeBlocks.size

    return totalBlocks > 0 ? 
      Math.min(50, (duplicateBlocks / totalBlocks) * 100) : 0
  }

  protected estimateTechnicalDebt(): number {
    const complexity = this.project.calculateComplexity()
    const outdatedDeps = this.project.dependencies
      .filter((d) => d.isOutdated).length
    const totalDeps = this.project.dependencies.length

    const complexityDebt = complexity * 6
    const dependencyDebt = totalDeps > 0 ? 
      (outdatedDeps / totalDeps) * 30 : 0

    return Math.min(80, complexityDebt + dependencyDebt)
  }

  protected createMetrics(
    totalFiles: number, totalLines: number, codeLines: number,
    commentLines: number, blankLines: number, complexity: number,
    maintainabilityIndex: number, testCoverage: number,
    duplicateCodePercentage: number, technicalDebt: number,
  ): ProjectMetrics {
    const isPdfBased = this.project.hasPdfFiles() && 
      this.project.files.filter((f) => f.isCodeFile).length === 0

    return new ProjectMetrics(
      totalFiles, totalLines, codeLines, commentLines, blankLines,
      complexity, maintainabilityIndex, testCoverage,
      duplicateCodePercentage, technicalDebt, isPdfBased,
    )
  }
}
\`\`\`

---

## UI Components

### Project Card Component

**Location:** `components/project-card.tsx`

The ProjectCard component displays individual project information with metrics:

\`\`\`typescript
interface ProjectCardProps {
  project: Project
  onAnalyze: (projectId: string) => void
  onViewDetails: (projectId: string) => void
  onDelete: (projectId: string) => void
}

export function ProjectCard({ project, onAnalyze, onViewDetails, 
                             onDelete }: ProjectCardProps) {
  const metrics = project.metrics

  const getHealthColor = (status: string) => {
    switch (status) {
      case "Excellent":
        return "bg-gradient-to-r from-green-500 to-emerald-500 text-white"
      case "Good":
        return "bg-gradient-to-r from-blue-500 to-cyan-500 text-white"
      case "Fair":
        return "bg-gradient-to-r from-yellow-500 to-orange-500 text-white"
      case "Poor":
        return "bg-gradient-to-r from-red-500 to-pink-500 text-white"
      default:
        return "bg-slate-100 text-slate-800"
    }
  }

  return (
    <Card className="h-full glass-effect border-0 shadow-lg 
                     hover-lift transition-all duration-300 group">
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between">
          <div className="space-y-2 flex-1">
            <CardTitle className="text-lg line-clamp-1 text-slate-800">
              {project.name}
            </CardTitle>
            <p className="text-sm text-slate-600 line-clamp-2">
              {project.description}
            </p>
          </div>
          <Badge className={`${getTypeColor(project.getProjectType())} 
                            border-0 shadow-sm`}>
            {project.getProjectType()}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Project Stats Grid */}
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="flex items-center gap-2 p-2 bg-slate-50 rounded-lg">
            <FileText className="h-4 w-4 text-slate-500" />
            <span className="text-slate-700 font-medium">
              {project.files.length} files
            </span>
          </div>
          <div className="flex items-center gap-2 p-2 bg-slate-50 rounded-lg">
            <Code className="h-4 w-4 text-slate-500" />
            <span className="text-slate-700 font-medium">
              {project.getTotalLines()} lines
            </span>
          </div>
        </div>

        {/* Metrics Display */}
        {metrics ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-700">
                Quality Score
              </span>
              <Badge className={`${getHealthColor(metrics.healthStatus)} 
                               border-0 shadow-sm px-3 py-1`}>
                {metrics.healthStatus}
              </Badge>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-slate-600">Overall Quality</span>
                <span className="font-bold text-slate-800">
                  {metrics.qualityScore}%
                </span>
              </div>
              <Progress value={metrics.qualityScore} 
                       className="h-3 bg-slate-200" />
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Clock className="h-4 w-4" />
            <span>Not analyzed yet</span>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-2 pt-2">
          <Button
            size="sm"
            onClick={() => onAnalyze(project.id)}
            className="bg-gradient-to-r from-purple-500 to-blue-500 flex-1"
          >
            {metrics ? "Re-analyze" : "Analyze"}
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => onViewDetails(project.id)}
          >
            Details
          </Button>
          <Button
            size="sm"
            variant="destructive"
            onClick={() => onDelete(project.id)}
          >
            <Trash2 className="h-3 w-3" />
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
\`\`\`

---

## Key Features

### 1. Multi-Language Analysis
- **Frontend:** React, Next.js, Vite projects
- **Backend:** Node.js, Express, Deno, Bun
- **Data Science:** Python, FastAPI, Django

### 2. Comprehensive Metrics
- Code quality score (0-100)
- Cyclomatic complexity
- Maintainability index
- Test coverage estimation
- Technical debt analysis
- Duplicate code detection

### 3. Project Management
- Create projects (file upload or manual)
- Analyze individual or all projects
- View detailed project information
- Delete projects
- Search and filter by type

### 4. Dashboard Analytics
- Total projects count
- Average quality score
- Health status distribution
- Analysis history
- System-wide statistics

### 5. PDF Support
- Upload PDF documentation
- Analyze project documentation
- Separate PDF-based metrics calculation

---

## Code Examples

### Creating a Project

\`\`\`typescript
const manager = new ProjectManager()

// Create a React project
const reactProject = manager.createReactProject(
  "E-commerce Frontend",
  "Modern React e-commerce application",
  "Next.js"
)

// Add files
reactProject.addFile(
  new ProjectFile(
    "src/components/ProductCard.tsx",
    "ProductCard.tsx",
    ".tsx",
    2048,
    85,
    "// component code here",
    new Date()
  )
)

// Add dependencies
reactProject.addDependency(
  new Dependency("react", "18.2.0", "production")
)
\`\`\`

### Analyzing a Project

\`\`\`typescript
// Single project analysis
await manager.analyzeProject(projectId)
const project = manager.getProject(projectId)
console.log(`Quality Score: ${project.metrics?.qualityScore}`)

// Bulk analysis
await manager.analyzeAllProjects()
const analyzed = manager.getAnalysisHistory()
\`\`\`

### Querying Projects

\`\`\`typescript
// Get projects by type
const frontendProjects = manager.getProjectsByType("Frontend")
const backendProjects = manager.getProjectsByType("Backend")

// Get projects with issues
const problematic = manager.getProjectsWithIssues()

// Get all projects
const allProjects = manager.getAllProjects()
\`\`\`

---

## Technology Stack

**Frontend:**
- Next.js 15.0.0
- React 18.2.0
- TypeScript 5.2.0
- Tailwind CSS 3.4.17
- shadcn/ui Components (60+)
- Radix UI Primitives
- Lucide React Icons

**Build & Dev:**
- pnpm (Package Manager)
- PostCSS
- ESLint
- Turbopack

**UI Libraries:**
- Class Variance Authority (Component variants)
- Tailwind Merge (CSS utilities)
- Tailwind CSS Animate

---

## Deployment

The project is deployed on Vercel with the following configuration:

- **Runtime:** Next.js 15 (App Router)
- **Region:** Washington, D.C., USA (iad1)
- **Package Manager:** pnpm@10.x
- **Build Command:** `pnpm run build`

---

## Future Enhancements

1. User authentication and multi-user support
2. GitHub integration for automatic analysis
3. CI/CD pipeline integration
4. Real-time code analysis with webhooks
5. Performance benchmarking
6. Custom rule configuration
7. Export analysis reports (PDF, JSON)
8. Team collaboration features

---

## Conclusion

EduBoard Project Analyzer is a comprehensive system for analyzing software projects using Object-Oriented Design principles, Factory Pattern, and modern web technologies. It provides valuable insights into code quality, complexity, and technical debt through an intuitive dashboard interface.
