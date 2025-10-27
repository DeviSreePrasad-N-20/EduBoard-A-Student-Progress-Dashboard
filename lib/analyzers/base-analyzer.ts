import { ProjectMetrics } from "../models/project"
import type { Project } from "../models/project"

// Base analyzer class (using regular class instead of abstract)
export class BaseAnalyzer {
  protected project: Project

  constructor(project: Project) {
    this.project = project
  }

  // Template method pattern
  async analyze(): Promise<ProjectMetrics> {
    console.log(`Starting analysis for ${this.project.name}...`)

    const metrics = await this.performAnalysis()

    // Check if project is PDF-based and mark metrics accordingly
    const isPdfBased = this.project.hasPdfFiles() && this.project.files.filter((f) => f.isCodeFile).length === 0
    if (isPdfBased) {
      this.project.markAsPdfBased()
    }

    this.project.setMetrics(metrics)

    console.log(`Analysis completed for ${this.project.name}`)
    return metrics
  }

  // Base implementation (can be overridden by subclasses)
  protected async performAnalysis(): Promise<ProjectMetrics> {
    // Default implementation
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

    return this.createMetrics(
      totalFiles,
      totalLines,
      codeLines,
      commentLines,
      blankLines,
      complexity,
      maintainabilityIndex,
      testCoverage,
      duplicateCodePercentage,
      technicalDebt,
    )
  }

  // Common utility methods
  protected countLines(content: string): { total: number; code: number; comments: number; blank: number } {
    const lines = content.split("\n")
    let code = 0,
      comments = 0,
      blank = 0

    lines.forEach((line) => {
      const trimmed = line.trim()
      if (trimmed === "") {
        blank++
      } else if (trimmed.startsWith("//") || trimmed.startsWith("#") || trimmed.startsWith("/*")) {
        comments++
      } else {
        code++
      }
    })

    return { total: lines.length, code, comments, blank }
  }

  protected calculateMaintainabilityIndex(complexity: number, linesOfCode: number, commentLines: number): number {
    // Improved maintainability calculation - more generous
    let maintainability = 85 // Start with a good base score

    // Complexity penalty (reduced)
    maintainability -= complexity * 3

    // Size penalty (logarithmic, less harsh)
    if (linesOfCode > 1000) {
      maintainability -= Math.log10(linesOfCode / 1000) * 5
    }

    // Comment bonus
    const commentRatio = linesOfCode > 0 ? commentLines / linesOfCode : 0
    maintainability += Math.min(15, commentRatio * 100) // Up to 15 bonus points

    return Math.min(100, Math.max(0, maintainability))
  }

  protected estimateTestCoverage(): number {
    const testFiles = this.project.files.filter(
      (f) =>
        f.name.includes(".test.") ||
        f.name.includes(".spec.") ||
        f.path.includes("test") ||
        f.path.includes("__tests__"),
    )

    const codeFiles = this.project.files.filter((f) => f.isCodeFile && !f.path.includes("test"))

    if (codeFiles.length === 0) return 0

    // More generous test coverage calculation
    const coverage = Math.min(100, (testFiles.length / codeFiles.length) * 120)
    return coverage
  }

  protected calculateDuplicateCode(): number {
    // Simplified duplicate code detection - less harsh
    const codeFiles = this.project.files.filter((f) => f.isCodeFile)
    const codeBlocks = new Map<string, number>()

    codeFiles.forEach((file) => {
      const lines = file.content.split("\n")
      for (let i = 0; i < lines.length - 3; i++) {
        // Reduced from 5 to 3 lines
        const block = lines
          .slice(i, i + 3)
          .join("\n")
          .trim()
        if (block.length > 30) {
          // Reduced threshold
          codeBlocks.set(block, (codeBlocks.get(block) || 0) + 1)
        }
      }
    })

    const duplicateBlocks = Array.from(codeBlocks.values()).filter((count) => count > 1).length
    const totalBlocks = codeBlocks.size

    return totalBlocks > 0 ? Math.min(50, (duplicateBlocks / totalBlocks) * 100) : 0 // Capped at 50%
  }

  protected estimateTechnicalDebt(): number {
    // Estimate technical debt based on various factors - more lenient
    const complexity = this.project.calculateComplexity()
    const outdatedDeps = this.project.dependencies.filter((d) => d.isOutdated).length
    const totalDeps = this.project.dependencies.length

    const complexityDebt = complexity * 6 // Reduced from 10
    const dependencyDebt = totalDeps > 0 ? (outdatedDeps / totalDeps) * 30 : 0 // Reduced from 50

    return Math.min(80, complexityDebt + dependencyDebt) // Capped at 80%
  }

  protected createMetrics(
    totalFiles: number,
    totalLines: number,
    codeLines: number,
    commentLines: number,
    blankLines: number,
    complexity: number,
    maintainabilityIndex: number,
    testCoverage: number,
    duplicateCodePercentage: number,
    technicalDebt: number,
  ): ProjectMetrics {
    const isPdfBased = this.project.hasPdfFiles() && this.project.files.filter((f) => f.isCodeFile).length === 0

    return new ProjectMetrics(
      totalFiles,
      totalLines,
      codeLines,
      commentLines,
      blankLines,
      complexity,
      maintainabilityIndex,
      testCoverage,
      duplicateCodePercentage,
      technicalDebt,
      isPdfBased,
    )
  }
}
