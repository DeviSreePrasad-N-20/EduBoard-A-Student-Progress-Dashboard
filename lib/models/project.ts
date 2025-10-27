// Base class for projects (using regular class instead of abstract)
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

  // Add getter for PDF-based flag
  get isPdfBased(): boolean {
    return this._isPdfBased
  }

  // Add method to mark as PDF-based
  markAsPdfBased(): void {
    this._isPdfBased = true
  }

  // Add method to check if project has PDF files
  hasPdfFiles(): boolean {
    return this._files.some((file) => file.extension === ".pdf")
  }

  // Encapsulation - getters
  get id(): string {
    return this._id
  }
  get name(): string {
    return this._name
  }
  get description(): string {
    return this._description
  }
  get createdDate(): Date {
    return this._createdDate
  }
  get lastModified(): Date {
    return this._lastModified
  }
  get files(): ProjectFile[] {
    return [...this._files]
  }
  get dependencies(): Dependency[] {
    return [...this._dependencies]
  }
  get metrics(): ProjectMetrics | null {
    return this._metrics
  }

  // Base implementations (can be overridden by subclasses)
  getProjectType(): string {
    return "Generic Project"
  }

  getMainLanguage(): string {
    return "Unknown"
  }

  getConfigFiles(): string[] {
    return []
  }

  calculateComplexity(): number {
    return 1
  }

  // Common methods
  addFile(file: ProjectFile): void {
    this._files.push(file)
    this._lastModified = new Date()
  }

  removeFile(filePath: string): boolean {
    const index = this._files.findIndex((f) => f.path === filePath)
    if (index !== -1) {
      this._files.splice(index, 1)
      this._lastModified = new Date()
      return true
    }
    return false
  }

  addDependency(dependency: Dependency): void {
    this._dependencies.push(dependency)
  }

  setMetrics(metrics: ProjectMetrics): void {
    this._metrics = metrics
  }

  getTotalLines(): number {
    return this._files.reduce((total, file) => total + file.lineCount, 0)
  }

  getFilesByExtension(extension: string): ProjectFile[] {
    return this._files.filter((file) => file.extension === extension)
  }
}

// React/Next.js Project
export class ReactProject extends Project {
  private _framework: "React" | "Next.js" | "Vite"
  private _hasTypeScript: boolean
  private _hasTests: boolean

  constructor(id: string, name: string, description: string, framework: "React" | "Next.js" | "Vite") {
    super(id, name, description)
    this._framework = framework
    this._hasTypeScript = false
    this._hasTests = false
  }

  get framework(): string {
    return this._framework
  }
  get hasTypeScript(): boolean {
    return this._hasTypeScript
  }
  get hasTests(): boolean {
    return this._hasTests
  }

  getProjectType(): string {
    return "Frontend"
  }

  getMainLanguage(): string {
    return this._hasTypeScript ? "TypeScript" : "JavaScript"
  }

  getConfigFiles(): string[] {
    const configs = ["package.json"]
    if (this._framework === "Next.js") configs.push("next.config.js")
    if (this._hasTypeScript) configs.push("tsconfig.json")
    return configs
  }

  calculateComplexity(): number {
    const jsFiles = this.getFilesByExtension(".js").length + this.getFilesByExtension(".jsx").length
    const tsFiles = this.getFilesByExtension(".ts").length + this.getFilesByExtension(".tsx").length
    const totalComponents = jsFiles + tsFiles

    // Improved complexity calculation - less harsh
    const baseComplexity = Math.min(7, Math.ceil((totalComponents + this._dependencies.length) / 15))

    // Framework bonuses (lower complexity for modern frameworks)
    let frameworkBonus = 0
    if (this._framework === "Next.js") frameworkBonus = -1
    if (this._framework === "Vite") frameworkBonus = -0.5

    // TypeScript bonus
    const tsBonus = this._hasTypeScript ? -0.5 : 0

    return Math.max(1, Math.min(8, baseComplexity + frameworkBonus + tsBonus))
  }

  analyzeTypeScript(): void {
    this._hasTypeScript = this._files.some((f) => f.extension === ".ts" || f.extension === ".tsx")
  }

  analyzeTests(): void {
    this._hasTests = this._files.some(
      (f) => f.name.includes(".test.") || f.name.includes(".spec.") || f.path.includes("__tests__"),
    )
  }
}

// Node.js Backend Project
export class NodeProject extends Project {
  private _runtime: "Node.js" | "Deno" | "Bun"
  private _hasDatabase: boolean
  private _apiEndpoints: number

  constructor(id: string, name: string, description: string, runtime: "Node.js" | "Deno" | "Bun" = "Node.js") {
    super(id, name, description)
    this._runtime = runtime
    this._hasDatabase = false
    this._apiEndpoints = 0
  }

  get runtime(): string {
    return this._runtime
  }
  get hasDatabase(): boolean {
    return this._hasDatabase
  }
  get apiEndpoints(): number {
    return this._apiEndpoints
  }

  getProjectType(): string {
    return "Backend"
  }

  getMainLanguage(): string {
    return this._files.some((f) => f.extension === ".ts") ? "TypeScript" : "JavaScript"
  }

  getConfigFiles(): string[] {
    return ["package.json", "server.js", "app.js", "index.js"].filter((config) =>
      this._files.some((f) => f.name === config),
    )
  }

  calculateComplexity(): number {
    const routeFiles = this._files.filter(
      (f) =>
        f.path.includes("routes") ||
        f.path.includes("controllers") ||
        f.content.includes("app.get") ||
        f.content.includes("app.post"),
    ).length

    // Improved complexity - less harsh
    const baseComplexity = Math.min(7, Math.ceil((routeFiles + this._dependencies.length + this._apiEndpoints) / 12))

    // Database bonus (well-structured projects)
    const dbBonus = this._hasDatabase ? -0.5 : 0

    // Modern runtime bonus
    const runtimeBonus = this._runtime === "Bun" ? -0.5 : this._runtime === "Deno" ? -0.3 : 0

    return Math.max(1, Math.min(8, baseComplexity + dbBonus + runtimeBonus))
  }

  analyzeDatabase(): void {
    this._hasDatabase = this._dependencies.some((dep) =>
      ["mongoose", "sequelize", "prisma", "typeorm", "pg", "mysql"].includes(dep.name.toLowerCase()),
    )
  }

  countApiEndpoints(): void {
    this._apiEndpoints = this._files.reduce((count, file) => {
      const content = file.content.toLowerCase()
      const methods = ["app.get", "app.post", "app.put", "app.delete", "router.get", "router.post"]
      return (
        count +
        methods.reduce((methodCount, method) => {
          return methodCount + (content.match(new RegExp(method, "g")) || []).length
        }, 0)
      )
    }, 0)
  }
}

// Python Project
export class PythonProject extends Project {
  private _framework: string | null
  private _hasVirtualEnv: boolean
  private _pythonVersion: string

  constructor(id: string, name: string, description: string) {
    super(id, name, description)
    this._framework = null
    this._hasVirtualEnv = false
    this._pythonVersion = "3.x"
  }

  get framework(): string | null {
    return this._framework
  }
  get hasVirtualEnv(): boolean {
    return this._hasVirtualEnv
  }
  get pythonVersion(): string {
    return this._pythonVersion
  }

  getProjectType(): string {
    return this._framework ? `Python (${this._framework})` : "Python"
  }

  getMainLanguage(): string {
    return "Python"
  }

  getConfigFiles(): string[] {
    return ["requirements.txt", "setup.py", "pyproject.toml", "Pipfile"].filter((config) =>
      this._files.some((f) => f.name === config),
    )
  }

  calculateComplexity(): number {
    const pyFiles = this.getFilesByExtension(".py").length
    const classCount = this._files.reduce((count, file) => {
      return count + (file.content.match(/class\s+\w+/g) || []).length
    }, 0)

    // Improved complexity - less harsh
    const baseComplexity = Math.min(7, Math.ceil((pyFiles + classCount + this._dependencies.length) / 18))

    // Framework bonus
    const frameworkBonus = this._framework ? -0.5 : 0

    // Virtual environment bonus (good practice)
    const venvBonus = this._hasVirtualEnv ? -0.3 : 0

    return Math.max(1, Math.min(8, baseComplexity + frameworkBonus + venvBonus))
  }

  analyzeFramework(): void {
    const frameworks = ["django", "flask", "fastapi", "tornado", "pyramid"]
    this._framework =
      frameworks.find((fw) => this._dependencies.some((dep) => dep.name.toLowerCase().includes(fw))) || null
  }

  analyzeVirtualEnv(): void {
    this._hasVirtualEnv = this._files.some(
      (f) =>
        f.name === "requirements.txt" || f.name === "Pipfile" || f.path.includes("venv") || f.path.includes(".env"),
    )
  }
}

// Supporting classes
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
    const codeExtensions = [".js", ".jsx", ".ts", ".tsx", ".py", ".java", ".cpp", ".c", ".cs", ".php", ".rb", ".go"]
    return codeExtensions.includes(this.extension)
  }

  get isConfigFile(): boolean {
    const configFiles = ["package.json", "tsconfig.json", "webpack.config.js", ".env", "requirements.txt"]
    return configFiles.includes(this.name) || this.name.startsWith(".")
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
    // Improved quality score calculation - more generous
    const complexityScore = Math.max(0, 100 - this.complexity * 8)
    const maintainabilityScore = this.maintainabilityIndex
    const testScore = Math.min(100, this.testCoverage * 1.2)
    const duplicateScore = Math.max(0, 100 - this.duplicateCodePercentage * 1.5)
    const debtScore = Math.max(0, 100 - this.technicalDebt * 0.8)

    // Weighted average favoring maintainability
    let weighted =
      complexityScore * 0.25 + maintainabilityScore * 0.35 + testScore * 0.15 + duplicateScore * 0.15 + debtScore * 0.1

    // Apply PDF-based reduction (30 points) without mentioning it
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

// Alias for backward compatibility
export { ReactProject as CodeProject }
