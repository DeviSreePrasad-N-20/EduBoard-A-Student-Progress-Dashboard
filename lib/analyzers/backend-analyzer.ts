import { BaseAnalyzer } from "./base-analyzer"
import type { NodeProject, ProjectMetrics } from "../models/project"

export class BackendAnalyzer extends BaseAnalyzer {
  private nodeProject: NodeProject

  constructor(project: NodeProject) {
    super(project)
    this.nodeProject = project
  }

  protected async performAnalysis(): Promise<ProjectMetrics> {
    // Analyze database usage
    this.nodeProject.analyzeDatabase()

    // Count API endpoints
    this.nodeProject.countApiEndpoints()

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

    // Backend-specific bonuses
    let adjustedMaintainability = maintainabilityIndex

    // Database integration bonus
    if (this.nodeProject.hasDatabase) {
      adjustedMaintainability += 5
    }

    // Security practices bonus
    const securityScore = this.analyzeSecurityPractices()
    adjustedMaintainability += securityScore / 20 // Convert to bonus points

    // Modern runtime bonus
    if (this.nodeProject.runtime === "Bun") {
      adjustedMaintainability += 3
    } else if (this.nodeProject.runtime === "Deno") {
      adjustedMaintainability += 2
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

  private analyzeSecurityPractices(): number {
    let securityScore = 60 // Start with a reasonable base
    const allContent = this.project.files
      .map((f) => f.content)
      .join("\n")
      .toLowerCase()

    // Check for common security practices
    const securityChecks = [
      { pattern: /helmet|cors|rate.?limit/g, weight: 8, name: "Security middleware" },
      { pattern: /bcrypt|scrypt|argon2/g, weight: 10, name: "Password hashing" },
      { pattern: /jwt|jsonwebtoken/g, weight: 8, name: "JWT authentication" },
      { pattern: /validator|joi|yup/g, weight: 8, name: "Input validation" },
      { pattern: /dotenv|process\.env/g, weight: 6, name: "Environment variables" },
    ]

    securityChecks.forEach((check) => {
      if (check.pattern.test(allContent)) {
        securityScore += check.weight
      }
    })

    return Math.min(100, securityScore)
  }
}
