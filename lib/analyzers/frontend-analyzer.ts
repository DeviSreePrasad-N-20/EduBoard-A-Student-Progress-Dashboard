import { BaseAnalyzer } from "./base-analyzer"
import type { ReactProject, ProjectMetrics } from "../models/project"

export class FrontendAnalyzer extends BaseAnalyzer {
  private reactProject: ReactProject

  constructor(project: ReactProject) {
    super(project)
    this.reactProject = project
  }

  protected async performAnalysis(): Promise<ProjectMetrics> {
    // Analyze TypeScript usage
    this.reactProject.analyzeTypeScript()

    // Analyze test presence
    this.reactProject.analyzeTests()

    // Calculate metrics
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

    // Frontend-specific bonuses
    let adjustedMaintainability = maintainabilityIndex

    // TypeScript bonus
    if (this.reactProject.hasTypeScript) {
      adjustedMaintainability += 5
    }

    // Framework bonuses
    if (this.reactProject.framework === "Next.js") {
      adjustedMaintainability += 3
    } else if (this.reactProject.framework === "Vite") {
      adjustedMaintainability += 2
    } else if (this.reactProject.framework === "React") {
      adjustedMaintainability += 1
    }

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
}
