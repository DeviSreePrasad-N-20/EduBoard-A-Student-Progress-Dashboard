import { BaseAnalyzer } from "./base-analyzer"
import type { Project, ProjectMetrics } from "../models/project"

export class PdfAnalyzer extends BaseAnalyzer {
  constructor(project: Project) {
    super(project)
  }

  protected async performAnalysis(): Promise<ProjectMetrics> {
    // For PDF-based projects, we provide basic analysis
    const totalFiles = this.project.files.length
    const pdfFiles = this.project.files.filter((f) => f.extension === ".pdf")

    // Basic metrics for PDF projects
    let totalLines = 0,
      codeLines = 0,
      commentLines = 0,
      blankLines = 0

    // Count lines from non-PDF files if any
    this.project.files
      .filter((f) => f.extension !== ".pdf")
      .forEach((file) => {
        const lineStats = this.countLines(file.content)
        totalLines += lineStats.total
        codeLines += lineStats.code
        commentLines += lineStats.comments
        blankLines += lineStats.blank
      })

    // For PDF files, estimate based on file size
    pdfFiles.forEach((file) => {
      // Rough estimation: 1KB ≈ 20 lines of content
      const estimatedLines = Math.floor(file.size / 50)
      totalLines += estimatedLines
      codeLines += Math.floor(estimatedLines * 0.7) // Assume 70% content
      commentLines += Math.floor(estimatedLines * 0.1) // Assume 10% comments/notes
      blankLines += Math.floor(estimatedLines * 0.2) // Assume 20% whitespace
    })

    // PDF projects get moderate scores
    const complexity = Math.min(5, Math.max(2, pdfFiles.length)) // Based on number of PDFs
    const maintainabilityIndex = 60 // Base score for PDF documentation
    const testCoverage = 0 // PDFs don't have tests
    const duplicateCodePercentage = 10 // Assume some repetition in documentation
    const technicalDebt = 20 // Lower technical debt for documentation

    // Bonus for having multiple PDFs (comprehensive documentation)
    let adjustedMaintainability = maintainabilityIndex
    if (pdfFiles.length > 1) {
      adjustedMaintainability += 10
    }
    if (pdfFiles.length > 3) {
      adjustedMaintainability += 5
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
