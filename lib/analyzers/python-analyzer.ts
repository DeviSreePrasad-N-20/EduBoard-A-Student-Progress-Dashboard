import { BaseAnalyzer } from "./base-analyzer"
import type { PythonProject, ProjectMetrics } from "../models/project"

export class PythonAnalyzer extends BaseAnalyzer {
  private pythonProject: PythonProject

  constructor(project: PythonProject) {
    super(project)
    this.pythonProject = project
  }

  protected async performAnalysis(): Promise<ProjectMetrics> {
    // Analyze framework usage
    this.pythonProject.analyzeFramework()

    // Analyze virtual environment
    this.pythonProject.analyzeVirtualEnv()

    // Calculate basic metrics
    const totalFiles = this.project.files.length
    let totalLines = 0,
      codeLines = 0,
      commentLines = 0,
      blankLines = 0

    this.project.files.forEach((file) => {
      const lineStats = this.countLines(file.content)
      totalLines += lineStats.total
      codeLines += lineStats.code
      commentLines += lineStats.comments
      blankLines += lineStats.blank
    })

    const complexity = this.project.calculateComplexity()
    const maintainabilityIndex = this.calculateMaintainabilityIndex(complexity, codeLines, commentLines)
    const testCoverage = this.estimateTestCoverage()
    const duplicateCodePercentage = this.calculateDuplicateCode()
    const technicalDebt = this.estimateTechnicalDebt()

    // Python-specific bonuses
    let adjustedMaintainability = maintainabilityIndex

    // Framework bonus
    if (this.pythonProject.framework) {
      if (this.pythonProject.framework === "fastapi") {
        adjustedMaintainability += 5
      } else if (this.pythonProject.framework === "django") {
        adjustedMaintainability += 4
      } else if (this.pythonProject.framework === "flask") {
        adjustedMaintainability += 3
      }
    }

    // Virtual environment bonus (good practice)
    if (this.pythonProject.hasVirtualEnv) {
      adjustedMaintainability += 3
    }

    // Type hints bonus
    const typeHintsScore = this.analyzeTypeHints()
    adjustedMaintainability += typeHintsScore / 20

    return this.createMetrics(
      totalFiles,
      totalLines,
      codeLines,
      commentLines,
      blankLines,
      complexity,
      Math.min(100, adjustedMaintainability),
      testCoverage,
      duplicateCodePercentage,
      technicalDebt,
    )
  }

  private analyzeTypeHints(): number {
    let typeHintScore = 0
    const pyFiles = this.project.files.filter((f) => f.extension === ".py")

    if (pyFiles.length === 0) return 0

    pyFiles.forEach((file) => {
      const content = file.content
      const functionCount = (content.match(/def\s+\w+/g) || []).length
      const typedFunctionCount = (content.match(/def\s+\w+\([^)]*:\s*\w+/g) || []).length

      if (functionCount > 0) {
        typeHintScore += (typedFunctionCount / functionCount) * 100
      }
    })

    return pyFiles.length > 0 ? typeHintScore / pyFiles.length : 0
  }
}
