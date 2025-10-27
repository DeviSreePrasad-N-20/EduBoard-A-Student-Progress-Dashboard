import { FrontendAnalyzer } from "./frontend-analyzer"
import { BackendAnalyzer } from "./backend-analyzer"
import { PythonAnalyzer } from "./python-analyzer"
import { PdfAnalyzer } from "./pdf-analyzer"
import type { Project } from "../models/project"
import { ReactProject, NodeProject, PythonProject } from "../models/project"
import type { BaseAnalyzer } from "./base-analyzer"

export class AnalyzerFactory {
  static createAnalyzer(project: Project): BaseAnalyzer {
    // Check if project is primarily PDF-based
    const pdfFiles = project.files.filter((f) => f.extension === ".pdf")
    const codeFiles = project.files.filter((f) => f.isCodeFile)

    // If project has PDFs and no code files, use PDF analyzer
    if (pdfFiles.length > 0 && codeFiles.length === 0) {
      return new PdfAnalyzer(project)
    }

    // Otherwise use existing logic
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
