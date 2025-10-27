"use client"

import { useState, useEffect } from "react"
import { ProjectManager } from "@/lib/project-manager"
import { ProjectCard } from "@/components/project-card"
import { ProjectDetailsModal } from "@/components/project-details-modal"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { toast } from "@/hooks/use-toast"
import {
  Search,
  FolderOpen,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  BarChart3,
  RefreshCw,
  Upload,
  FileText,
  Sparkles,
  Code2,
  Database,
} from "lucide-react"
import type { Project } from "@/lib/models/project"
import { DeleteConfirmationDialog } from "@/components/delete-confirmation-dialog"
import { UploadProjectModal } from "@/components/upload-project-modal"
import { PdfUploadModal } from "@/components/pdf-upload-modal"

export default function ProjectAnalyzerDashboard() {
  const [projectManager] = useState(() => new ProjectManager())
  const [projects, setProjects] = useState<Project[]>([])
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false)
  const [deleteProjectId, setDeleteProjectId] = useState<string | null>(null)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [isPdfUploadModalOpen, setIsPdfUploadModalOpen] = useState(false)

  useEffect(() => {
    // Generate sample projects on first load
    projectManager.generateSampleProjects()
    setProjects(projectManager.getAllProjects())
  }, [projectManager])

  const filteredProjects = projects.filter(
    (project) =>
      project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      project.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      project.getProjectType().toLowerCase().includes(searchQuery.toLowerCase()),
  )

  const handleAnalyzeProject = async (projectId: string) => {
    setIsAnalyzing(true)
    try {
      await projectManager.analyzeProject(projectId)
      setProjects([...projectManager.getAllProjects()])
      setRefreshKey((prev) => prev + 1)
      toast({
        title: "Analysis Complete",
        description: "Project has been analyzed successfully.",
      })
    } catch (error) {
      toast({
        title: "Analysis Failed",
        description: error instanceof Error ? error.message : "Unknown error occurred",
        variant: "destructive",
      })
    } finally {
      setIsAnalyzing(false)
    }
  }

  const handleAnalyzeAll = async () => {
    setIsAnalyzing(true)
    try {
      await projectManager.analyzeAllProjects()
      setProjects([...projectManager.getAllProjects()])
      setRefreshKey((prev) => prev + 1)
      toast({
        title: "Bulk Analysis Complete",
        description: "All projects have been analyzed successfully.",
      })
    } catch (error) {
      toast({
        title: "Bulk Analysis Failed",
        description: error instanceof Error ? error.message : "Unknown error occurred",
        variant: "destructive",
      })
    } finally {
      setIsAnalyzing(false)
    }
  }

  const handleViewDetails = (projectId: string) => {
    const project = projectManager.getProject(projectId)
    if (project) {
      setSelectedProject(project)
      setIsDetailsModalOpen(true)
    }
  }

  const handleProjectCreated = () => {
    setProjects([...projectManager.getAllProjects()])
    setRefreshKey((prev) => prev + 1)
  }

  const handleDeleteProject = (projectId: string) => {
    const project = projectManager.getProject(projectId)
    if (project) {
      setDeleteProjectId(projectId)
      setIsDeleteDialogOpen(true)
    }
  }

  const confirmDeleteProject = () => {
    if (deleteProjectId) {
      const project = projectManager.getProject(deleteProjectId)
      const success = projectManager.removeProject(deleteProjectId)

      if (success) {
        setProjects([...projectManager.getAllProjects()])
        setRefreshKey((prev) => prev + 1)
        toast({
          title: "Project Deleted",
          description: `Project "${project?.name}" has been deleted successfully.`,
        })
      } else {
        toast({
          title: "Delete Failed",
          description: "Failed to delete the project. Please try again.",
          variant: "destructive",
        })
      }
    }

    setDeleteProjectId(null)
    setIsDeleteDialogOpen(false)
  }

  const cancelDeleteProject = () => {
    setDeleteProjectId(null)
    setIsDeleteDialogOpen(false)
  }

  // Calculate dashboard statistics
  const totalProjects = projects.length
  const analyzedProjects = projects.filter((p) => p.metrics !== null).length
  const healthyProjects = projects.filter((p) => p.metrics && p.metrics.qualityScore >= 70).length
  const projectsWithIssues = projectManager.getProjectsWithIssues().length

  const averageQuality =
    analyzedProjects > 0
      ? Math.round(
          projects.filter((p) => p.metrics).reduce((sum, p) => sum + p.metrics!.qualityScore, 0) / analyzedProjects,
        )
      : 0

  return (
    <div className="min-h-screen gradient-bg">
      <div className="container mx-auto p-6 space-y-6">
        {/* Student Info */}
        <div className="glass-effect rounded-lg p-3 text-sm text-slate-700 animate-fade-in-up">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-purple-500" />
            <span className="font-medium">Student:</span>
            <span>M. Jaya Priya</span>
            <span className="text-slate-500">|</span>
            <span className="font-medium">Roll:</span>
            <span>SP23CSU012</span>
            <span className="text-slate-500">|</span>
            <span className="font-medium">Semester:</span>
            <span>5th Semester Mini Project</span>
          </div>
        </div>

        {/* Header */}
        <div className="glass-effect rounded-2xl p-8 animate-fade-in-up">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-gradient-to-br from-purple-500 to-blue-600 rounded-xl">
                  <Code2 className="h-8 w-8 text-white" />
                </div>
                <div>
                  <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                    Project Analyzer
                  </h1>
                  <p className="text-slate-600 text-lg">Object-Oriented Software Engineering Analysis System</p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Button
                onClick={() => setIsUploadModalOpen(true)}
                className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white shadow-lg hover-lift"
                size="lg"
              >
                <Upload className="h-5 w-5 mr-2" />
                Upload Files
              </Button>
              <Button
                onClick={() => setIsPdfUploadModalOpen(true)}
                variant="outline"
                className="border-2 border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300 shadow-lg hover-lift"
                size="lg"
              >
                <FileText className="h-5 w-5 mr-2" />
                Upload PDF Only
              </Button>
              <Button
                onClick={handleAnalyzeAll}
                disabled={isAnalyzing}
                className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white shadow-lg hover-lift"
                size="lg"
              >
                {isAnalyzing ? (
                  <RefreshCw className="h-5 w-5 mr-2 animate-spin" />
                ) : (
                  <BarChart3 className="h-5 w-5 mr-2" />
                )}
                Analyze All
              </Button>
            </div>
          </div>
        </div>

        {/* Quick Upload Card */}
        <Card className="border-2 border-dashed border-purple-200 bg-gradient-to-br from-purple-50 to-blue-50 hover:border-purple-300 transition-all duration-300 hover-lift animate-fade-in-up">
          <CardContent className="pt-8 pb-8">
            <div className="text-center space-y-4">
              <div className="p-4 bg-gradient-to-br from-purple-500 to-blue-600 rounded-full w-20 h-20 mx-auto flex items-center justify-center">
                <Upload className="h-10 w-10 text-white" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-slate-800 mb-2">Quick File Upload</h3>
                <p className="text-slate-600 text-lg">
                  Upload your project files or PDF documentation and get instant analysis
                </p>
              </div>
              <Button
                onClick={() => setIsUploadModalOpen(true)}
                size="lg"
                className="bg-gradient-to-r from-purple-500 to-blue-600 hover:from-purple-600 hover:to-blue-700 text-white shadow-lg hover-lift px-8 py-3 text-lg"
              >
                <Sparkles className="h-5 w-5 mr-2" />
                Choose Files or PDFs to Upload
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6 animate-fade-in-up">
          <Card className="glass-effect hover-lift border-0 shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-sm font-semibold text-slate-700">Total Projects</CardTitle>
              <div className="p-2 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg">
                <FolderOpen className="h-4 w-4 text-white" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-slate-800">{totalProjects}</div>
              <p className="text-sm text-slate-600 mt-1">{analyzedProjects} analyzed</p>
            </CardContent>
          </Card>

          <Card className="glass-effect hover-lift border-0 shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-sm font-semibold text-slate-700">Average Quality</CardTitle>
              <div className="p-2 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg">
                <TrendingUp className="h-4 w-4 text-white" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-slate-800">{averageQuality}%</div>
              <Progress value={averageQuality} className="h-2 mt-2 bg-slate-200" />
            </CardContent>
          </Card>

          <Card className="glass-effect hover-lift border-0 shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-sm font-semibold text-slate-700">Healthy Projects</CardTitle>
              <div className="p-2 bg-gradient-to-br from-green-500 to-green-600 rounded-lg">
                <CheckCircle className="h-4 w-4 text-white" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-600">{healthyProjects}</div>
              <p className="text-sm text-slate-600 mt-1">Quality score ≥ 70%</p>
            </CardContent>
          </Card>

          <Card className="glass-effect hover-lift border-0 shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-sm font-semibold text-slate-700">Issues Found</CardTitle>
              <div className="p-2 bg-gradient-to-br from-red-500 to-red-600 rounded-lg">
                <AlertTriangle className="h-4 w-4 text-white" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-red-600">{projectsWithIssues}</div>
              <p className="text-sm text-slate-600 mt-1">Need attention</p>
            </CardContent>
          </Card>

          <Card className="glass-effect hover-lift border-0 shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-sm font-semibold text-slate-700">Analysis Progress</CardTitle>
              <div className="p-2 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-lg">
                <BarChart3 className="h-4 w-4 text-white" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-slate-800">
                {Math.round((analyzedProjects / totalProjects) * 100)}%
              </div>
              <Progress value={(analyzedProjects / totalProjects) * 100} className="h-2 mt-2 bg-slate-200" />
            </CardContent>
          </Card>
        </div>

        <div className="glass-effect rounded-2xl p-6 animate-fade-in-up">
          <Tabs defaultValue="all-projects" className="space-y-6">
            <TabsList className="bg-slate-100 p-1 rounded-xl">
              <TabsTrigger
                value="all-projects"
                className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm"
              >
                All Projects
              </TabsTrigger>
              <TabsTrigger
                value="frontend"
                className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm"
              >
                Frontend
              </TabsTrigger>
              <TabsTrigger
                value="backend"
                className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm"
              >
                Backend
              </TabsTrigger>
              <TabsTrigger
                value="issues"
                className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm"
              >
                Issues
              </TabsTrigger>
              <TabsTrigger
                value="analytics"
                className="rounded-lg data-[state=active]:bg-white data-[state=active]:shadow-sm"
              >
                Analytics
              </TabsTrigger>
            </TabsList>

            <TabsContent value="all-projects" className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-slate-400" />
                  <Input
                    placeholder="Search projects by name, description, or type..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-12 h-12 bg-white border-slate-200 rounded-xl shadow-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                </div>
                <Button
                  onClick={() => setSearchQuery("")}
                  variant="outline"
                  className="h-12 px-6 rounded-xl border-slate-200 hover:bg-slate-50"
                >
                  Clear
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProjects.map((project) => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    onAnalyze={handleAnalyzeProject}
                    onViewDetails={handleViewDetails}
                    onDelete={handleDeleteProject}
                  />
                ))}
              </div>

              {filteredProjects.length === 0 && (
                <Card className="glass-effect border-0 shadow-lg">
                  <CardContent className="pt-12 pb-12">
                    <div className="text-center">
                      <Database className="h-16 w-16 text-slate-400 mx-auto mb-4" />
                      <p className="text-xl text-slate-600">No projects found matching your search criteria.</p>
                      <p className="text-slate-500 mt-2">Try adjusting your search terms or upload a new project.</p>
                    </div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="frontend" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {projectManager.getProjectsByType("Frontend").map((project) => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    onAnalyze={handleAnalyzeProject}
                    onViewDetails={handleViewDetails}
                    onDelete={handleDeleteProject}
                  />
                ))}
              </div>
            </TabsContent>

            <TabsContent value="backend" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {projectManager.getProjectsByType("Backend").map((project) => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    onAnalyze={handleAnalyzeProject}
                    onViewDetails={handleViewDetails}
                    onDelete={handleDeleteProject}
                  />
                ))}
              </div>
            </TabsContent>

            <TabsContent value="issues" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {projectsWithIssues > 0 ? (
                  projectManager
                    .getProjectsWithIssues()
                    .map((project) => (
                      <ProjectCard
                        key={project.id}
                        project={project}
                        onAnalyze={handleAnalyzeProject}
                        onViewDetails={handleViewDetails}
                        onDelete={handleDeleteProject}
                      />
                    ))
                ) : (
                  <Card className="col-span-full glass-effect border-0 shadow-lg">
                    <CardContent className="pt-12 pb-12">
                      <div className="text-center">
                        <div className="p-4 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full w-20 h-20 mx-auto flex items-center justify-center mb-6">
                          <CheckCircle className="h-10 w-10 text-white" />
                        </div>
                        <p className="text-2xl font-bold text-slate-800 mb-2">No Issues Found!</p>
                        <p className="text-slate-600 text-lg">All analyzed projects are in good health.</p>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            </TabsContent>

            <TabsContent value="analytics" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="glass-effect border-0 shadow-lg hover-lift">
                  <CardHeader>
                    <CardTitle className="text-xl font-bold text-slate-800">Project Types Distribution</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {["Frontend", "Backend", "Python"].map((type) => {
                        const count = projectManager.getProjectsByType(type).length
                        const percentage = totalProjects > 0 ? (count / totalProjects) * 100 : 0
                        return (
                          <div key={type} className="space-y-2">
                            <div className="flex justify-between text-sm font-medium">
                              <span className="text-slate-700">{type}</span>
                              <span className="text-slate-600">
                                {count} projects ({Math.round(percentage)}%)
                              </span>
                            </div>
                            <Progress value={percentage} className="h-3 bg-slate-200" />
                          </div>
                        )
                      })}
                    </div>
                  </CardContent>
                </Card>

                <Card className="glass-effect border-0 shadow-lg hover-lift">
                  <CardHeader>
                    <CardTitle className="text-xl font-bold text-slate-800">Quality Distribution</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {["Excellent", "Good", "Fair", "Poor"].map((status) => {
                        const count = projects.filter((p) => p.metrics?.healthStatus === status).length
                        const percentage = analyzedProjects > 0 ? (count / analyzedProjects) * 100 : 0
                        const colorClass =
                          status === "Excellent"
                            ? "bg-gradient-to-r from-green-500 to-emerald-500"
                            : status === "Good"
                              ? "bg-gradient-to-r from-blue-500 to-cyan-500"
                              : status === "Fair"
                                ? "bg-gradient-to-r from-yellow-500 to-orange-500"
                                : "bg-gradient-to-r from-red-500 to-pink-500"
                        return (
                          <div key={status} className="space-y-2">
                            <div className="flex justify-between text-sm font-medium">
                              <span className="text-slate-700">{status}</span>
                              <span className="text-slate-600">
                                {count} projects ({Math.round(percentage)}%)
                              </span>
                            </div>
                            <div className="w-full bg-slate-200 rounded-full h-3">
                              <div className={`h-3 rounded-full ${colorClass}`} style={{ width: `${percentage}%` }} />
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </CardContent>
                </Card>

                <Card className="glass-effect border-0 shadow-lg hover-lift">
                  <CardHeader>
                    <CardTitle className="text-xl font-bold text-slate-800">Recent Analysis History</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3 max-h-64 overflow-y-auto">
                      {projectManager
                        .getAnalysisHistory()
                        .slice(-10)
                        .reverse()
                        .map((record, index) => (
                          <div key={index} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                            <div>
                              <p className="font-semibold text-slate-800 text-sm">{record.projectName}</p>
                              <p className="text-xs text-slate-500">{record.analyzedAt.toLocaleString()}</p>
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge variant="outline" className="text-xs bg-white">
                                {record.qualityScore}%
                              </Badge>
                              <Badge
                                variant={record.healthStatus === "Excellent" ? "default" : "secondary"}
                                className="text-xs"
                              >
                                {record.healthStatus}
                              </Badge>
                            </div>
                          </div>
                        ))}
                      {projectManager.getAnalysisHistory().length === 0 && (
                        <p className="text-center text-slate-500 py-8">No analysis history yet.</p>
                      )}
                    </div>
                  </CardContent>
                </Card>

                <Card className="glass-effect border-0 shadow-lg hover-lift">
                  <CardHeader>
                    <CardTitle className="text-xl font-bold text-slate-800">System Overview</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4 text-sm">
                      <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
                        <span className="font-medium text-slate-700">Total Lines of Code</span>
                        <span className="font-mono text-slate-800 font-bold">
                          {projects.reduce((sum, p) => sum + p.getTotalLines(), 0).toLocaleString()}
                        </span>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
                        <span className="font-medium text-slate-700">Total Files</span>
                        <span className="font-mono text-slate-800 font-bold">
                          {projects.reduce((sum, p) => sum + p.files.length, 0).toLocaleString()}
                        </span>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
                        <span className="font-medium text-slate-700">Total Dependencies</span>
                        <span className="font-mono text-slate-800 font-bold">
                          {projects.reduce((sum, p) => sum + p.dependencies.length, 0).toLocaleString()}
                        </span>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
                        <span className="font-medium text-slate-700">Average Complexity</span>
                        <span className="font-mono text-slate-800 font-bold">
                          {projects.length > 0
                            ? (projects.reduce((sum, p) => sum + p.calculateComplexity(), 0) / projects.length).toFixed(
                                1,
                              )
                            : "0"}
                          /10
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Project Details Modal */}
        <ProjectDetailsModal
          project={selectedProject}
          isOpen={isDetailsModalOpen}
          onClose={() => {
            setIsDetailsModalOpen(false)
            setSelectedProject(null)
          }}
        />

        {/* Upload Project Modal */}
        <UploadProjectModal
          isOpen={isUploadModalOpen}
          onClose={() => setIsUploadModalOpen(false)}
          projectManager={projectManager}
          onProjectCreated={handleProjectCreated}
        />

        {/* Delete Confirmation Dialog */}
        <DeleteConfirmationDialog
          isOpen={isDeleteDialogOpen}
          onClose={cancelDeleteProject}
          onConfirm={confirmDeleteProject}
          projectName={deleteProjectId ? projectManager.getProject(deleteProjectId)?.name || "" : ""}
        />

        {/* PDF Upload Modal */}
        <PdfUploadModal
          isOpen={isPdfUploadModalOpen}
          onClose={() => setIsPdfUploadModalOpen(false)}
          projectManager={projectManager}
          onProjectCreated={handleProjectCreated}
        />
      </div>
    </div>
  )
}
