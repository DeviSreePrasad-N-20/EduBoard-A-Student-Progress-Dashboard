"use client"

import type React from "react"

import { useState, useCallback } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { toast } from "@/hooks/use-toast"
import { Upload, X, FileText, CheckCircle, AlertCircle } from "lucide-react"
import type { ProjectManager } from "@/lib/project-manager"
import { ProjectFile, Dependency } from "@/lib/models/project"

interface UploadProjectModalProps {
  isOpen: boolean
  onClose: () => void
  projectManager: ProjectManager
  onProjectCreated: () => void
}

interface UploadedFile {
  file: File
  path: string
  content: string
  isSupported: boolean
  fileType: string
}

// Simplified supported file types
const SUPPORTED_EXTENSIONS = [
  ".js",
  ".jsx",
  ".ts",
  ".tsx",
  ".py",
  ".html",
  ".css",
  ".json",
  ".md",
  ".txt",
  ".yml",
  ".yaml",
  ".env",
  ".gitignore",
  ".pdf", // Add PDF support
]

// Important files that should always be included
const IMPORTANT_FILES = [
  "package.json",
  "requirements.txt",
  "tsconfig.json",
  "README.md",
  ".gitignore",
  ".env",
  "Dockerfile",
]

export function UploadProjectModal({ isOpen, onClose, projectManager, onProjectCreated }: UploadProjectModalProps) {
  const [projectName, setProjectName] = useState("")
  const [projectType, setProjectType] = useState<"react" | "node" | "python">("react")
  const [framework, setFramework] = useState<"React" | "Next.js" | "Vite">("Next.js")
  const [runtime, setRuntime] = useState<"Node.js" | "Deno" | "Bun">("Node.js")
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([])
  const [isUploading, setIsUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)

  const resetForm = () => {
    setProjectName("")
    setProjectType("react")
    setFramework("Next.js")
    setRuntime("Node.js")
    setUploadedFiles([])
    setIsUploading(false)
    setUploadProgress(0)
  }

  const handleClose = () => {
    resetForm()
    onClose()
  }

  const getFileType = (fileName: string): { isSupported: boolean; category: string } => {
    const extension = "." + fileName.split(".").pop()?.toLowerCase()
    const lowerFileName = fileName.toLowerCase()

    // Check if it's an important file
    if (IMPORTANT_FILES.includes(lowerFileName)) {
      return { isSupported: true, category: "Config" }
    }

    // Check supported extensions
    if (SUPPORTED_EXTENSIONS.includes(extension)) {
      if ([".js", ".jsx", ".ts", ".tsx"].includes(extension)) return { isSupported: true, category: "Code" }
      if ([".py"].includes(extension)) return { isSupported: true, category: "Python" }
      if ([".html", ".css"].includes(extension)) return { isSupported: true, category: "Web" }
      if ([".json", ".yml", ".yaml", ".env"].includes(extension)) return { isSupported: true, category: "Config" }
      if ([".md", ".txt"].includes(extension)) return { isSupported: true, category: "Docs" }
      if ([".pdf"].includes(extension)) return { isSupported: true, category: "PDF" } // Add PDF category
      return { isSupported: true, category: "Other" }
    }

    return { isSupported: false, category: "Unsupported" }
  }

  const detectProjectType = (files: UploadedFile[]): "react" | "node" | "python" => {
    const fileNames = files.map((f) => f.file.name.toLowerCase())
    const extensions = files.map((f) => "." + f.file.name.split(".").pop()?.toLowerCase())

    const hasPythonFiles = extensions.includes(".py") || fileNames.includes("requirements.txt")
    const hasPackageJson = fileNames.includes("package.json")
    const hasReactFiles = extensions.includes(".jsx") || extensions.includes(".tsx")

    if (hasPythonFiles) return "python"
    if (hasPackageJson && hasReactFiles) return "react"
    if (hasPackageJson) return "node"
    return "react"
  }

  const generateProjectName = (files: UploadedFile[]): string => {
    const packageJsonFile = files.find((f) => f.file.name.toLowerCase() === "package.json")
    if (packageJsonFile) {
      try {
        const packageJson = JSON.parse(packageJsonFile.content)
        if (packageJson.name) return packageJson.name
      } catch (error) {
        console.warn("Failed to parse package.json:", error)
      }
    }

    const firstFile = files[0]
    if (firstFile && firstFile.path.includes("/")) {
      const folderName = firstFile.path.split("/")[0]
      if (folderName && folderName !== firstFile.file.name) {
        return folderName
      }
    }

    return `Uploaded Project ${new Date().toLocaleDateString()}`
  }

  const readFileContent = (file: File): Promise<string> => {
    return new Promise((resolve) => {
      if (file.size > 1024 * 1024) {
        resolve(`[Large file: ${file.name}]`)
        return
      }

      const reader = new FileReader()
      reader.onload = (e) => resolve(e.target?.result as string)
      reader.onerror = () => resolve(`[Error reading: ${file.name}]`)
      reader.readAsText(file)
    })
  }

  const handleFileUpload = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || [])
    if (files.length === 0) return

    setIsUploading(true)
    setUploadProgress(0)

    try {
      const processedFiles: UploadedFile[] = []
      const totalFiles = files.length

      for (let i = 0; i < files.length; i++) {
        const file = files[i]
        setUploadProgress(((i + 1) / totalFiles) * 100)

        const content = await readFileContent(file)
        const path = file.webkitRelativePath || file.name
        const fileTypeInfo = getFileType(file.name)

        processedFiles.push({
          file,
          path,
          content,
          isSupported: fileTypeInfo.isSupported,
          fileType: fileTypeInfo.category,
        })
      }

      const detectedType = detectProjectType(processedFiles)
      const detectedName = generateProjectName(processedFiles)

      setProjectType(detectedType)
      setProjectName(detectedName)
      setUploadedFiles(processedFiles)

      const supportedCount = processedFiles.filter((f) => f.isSupported).length
      toast({
        title: "Files Uploaded",
        description: `Successfully uploaded ${supportedCount} supported files`,
      })
    } catch (error) {
      toast({
        title: "Upload Failed",
        description: "Failed to process uploaded files",
        variant: "destructive",
      })
    } finally {
      setIsUploading(false)
      setUploadProgress(0)
    }
  }, [])

  const removeFile = (index: number) => {
    setUploadedFiles(uploadedFiles.filter((_, i) => i !== index))
  }

  const extractDependencies = (files: UploadedFile[]): Dependency[] => {
    const dependencies: Dependency[] = []

    const packageJsonFile = files.find((f) => f.file.name.toLowerCase() === "package.json")
    if (packageJsonFile) {
      try {
        const packageJson = JSON.parse(packageJsonFile.content)
        if (packageJson.dependencies) {
          Object.entries(packageJson.dependencies).forEach(([name, version]) => {
            dependencies.push(new Dependency(name, version as string, "production"))
          })
        }
        if (packageJson.devDependencies) {
          Object.entries(packageJson.devDependencies).forEach(([name, version]) => {
            dependencies.push(new Dependency(name, version as string, "development"))
          })
        }
      } catch (error) {
        console.warn("Failed to parse package.json:", error)
      }
    }

    const requirementsFile = files.find((f) => f.file.name.toLowerCase() === "requirements.txt")
    if (requirementsFile) {
      const lines = requirementsFile.content.split("\n")
      lines.forEach((line) => {
        const trimmed = line.trim()
        if (trimmed && !trimmed.startsWith("#")) {
          const [name, version] = trimmed.split("==")
          dependencies.push(new Dependency(name, version || "latest", "production"))
        }
      })
    }

    return dependencies
  }

  const handleUploadProject = async () => {
    if (!projectName.trim()) {
      toast({
        title: "Error",
        description: "Project name is required",
        variant: "destructive",
      })
      return
    }

    const supportedFiles = uploadedFiles.filter((f) => f.isSupported)
    if (supportedFiles.length === 0) {
      toast({
        title: "Error",
        description: "Please upload at least one supported file",
        variant: "destructive",
      })
      return
    }

    try {
      let project

      switch (projectType) {
        case "react":
          project = projectManager.createReactProject(projectName, `Uploaded ${projectType} project`, framework)
          break
        case "node":
          project = projectManager.createNodeProject(projectName, `Uploaded ${projectType} project`, runtime)
          break
        case "python":
          project = projectManager.createPythonProject(projectName, `Uploaded ${projectType} project`)
          break
        default:
          throw new Error("Invalid project type")
      }

      supportedFiles.forEach((uploadedFile) => {
        const extension = uploadedFile.file.name.includes(".") ? "." + uploadedFile.file.name.split(".").pop() : ""
        const lineCount = uploadedFile.content.split("\n").length

        project.addFile(
          new ProjectFile(
            uploadedFile.path,
            uploadedFile.file.name,
            extension,
            uploadedFile.file.size,
            lineCount,
            uploadedFile.content,
            new Date(uploadedFile.file.lastModified),
          ),
        )
      })

      const dependencies = extractDependencies(uploadedFiles)
      dependencies.forEach((dep) => {
        project.addDependency(dep)
      })

      toast({
        title: "Success",
        description: `Project "${projectName}" uploaded successfully!`,
      })

      onProjectCreated()
      handleClose()
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to upload project",
        variant: "destructive",
      })
    }
  }

  const supportedFiles = uploadedFiles.filter((f) => f.isSupported)

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5" />
            Upload Project Files
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Simple File Upload */}
          <Card>
            <CardContent className="pt-6">
              <div className="text-center space-y-4">
                <Upload className="h-12 w-12 text-gray-400 mx-auto" />
                <div>
                  <p className="text-lg font-medium mb-2">Select your project files</p>
                  <p className="text-sm text-muted-foreground mb-4">
                    Supports: JS, TS, Python, HTML, CSS, JSON, Markdown, PDF
                  </p>
                </div>

                <input
                  type="file"
                  multiple
                  webkitdirectory=""
                  onChange={handleFileUpload}
                  className="hidden"
                  id="folder-upload"
                />
                <input
                  type="file"
                  multiple
                  onChange={handleFileUpload}
                  className="hidden"
                  id="file-upload"
                  accept=".js,.jsx,.ts,.tsx,.py,.html,.css,.json,.md,.txt,.yml,.yaml,.pdf" // Add .pdf
                />

                <div className="flex gap-2 justify-center">
                  <Button asChild size="lg">
                    <label htmlFor="folder-upload" className="cursor-pointer">
                      Upload Folder
                    </label>
                  </Button>
                  <Button asChild variant="outline" size="lg">
                    <label htmlFor="file-upload" className="cursor-pointer">
                      Upload Files
                    </label>
                  </Button>
                </div>
              </div>

              {isUploading && (
                <div className="mt-4">
                  <div className="flex justify-between text-sm mb-2">
                    <span>Processing files...</span>
                    <span>{Math.round(uploadProgress)}%</span>
                  </div>
                  <Progress value={uploadProgress} className="h-2" />
                </div>
              )}
            </CardContent>
          </Card>

          {/* Project Configuration */}
          {uploadedFiles.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Project Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="project-name">Project Name</Label>
                    <Input
                      id="project-name"
                      value={projectName}
                      onChange={(e) => setProjectName(e.target.value)}
                      placeholder="Enter project name"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="project-type">Project Type</Label>
                    <Select
                      value={projectType}
                      onValueChange={(value: "react" | "node" | "python") => setProjectType(value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="react">React/Frontend</SelectItem>
                        <SelectItem value="node">Node.js/Backend</SelectItem>
                        <SelectItem value="python">Python</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {projectType === "react" && (
                    <div className="space-y-2">
                      <Label>Framework</Label>
                      <Select
                        value={framework}
                        onValueChange={(value: "React" | "Next.js" | "Vite") => setFramework(value)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="React">React</SelectItem>
                          <SelectItem value="Next.js">Next.js</SelectItem>
                          <SelectItem value="Vite">Vite</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  {projectType === "node" && (
                    <div className="space-y-2">
                      <Label>Runtime</Label>
                      <Select value={runtime} onValueChange={(value: "Node.js" | "Deno" | "Bun") => setRuntime(value)}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Node.js">Node.js</SelectItem>
                          <SelectItem value="Deno">Deno</SelectItem>
                          <SelectItem value="Bun">Bun</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </div>

                {/* Simple File Summary */}
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span className="text-sm font-medium">{supportedFiles.length} files ready</span>
                  </div>
                  {uploadedFiles.length > supportedFiles.length && (
                    <div className="flex items-center gap-2">
                      <AlertCircle className="h-4 w-4 text-amber-500" />
                      <span className="text-sm text-muted-foreground">
                        {uploadedFiles.length - supportedFiles.length} unsupported
                      </span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Simple File List */}
          {supportedFiles.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Files to Upload ({supportedFiles.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {supportedFiles.slice(0, 10).map((uploadedFile, index) => (
                    <div key={index} className="flex items-center justify-between p-2 border rounded">
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-muted-foreground" />
                        <span className="font-mono text-sm truncate">{uploadedFile.path}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">
                          {uploadedFile.fileType}
                        </Badge>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => removeFile(uploadedFiles.indexOf(uploadedFile))}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  ))}
                  {supportedFiles.length > 10 && (
                    <p className="text-sm text-muted-foreground text-center py-2">
                      ... and {supportedFiles.length - 10} more files
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="flex justify-end gap-2 pt-4 border-t">
          <Button variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button onClick={handleUploadProject} disabled={supportedFiles.length === 0}>
            <Upload className="h-4 w-4 mr-2" />
            Upload Project
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
