"use client"

import type { Project } from "@/lib/models/project"
import { ReactProject, NodeProject, PythonProject } from "@/lib/models/project"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Code2, FileText, GitBranch, TrendingUp, TestTube, AlertTriangle } from "lucide-react"

interface ProjectDetailsModalProps {
  project: Project | null
  isOpen: boolean
  onClose: () => void
}

export function ProjectDetailsModal({ project, isOpen, onClose }: ProjectDetailsModalProps) {
  if (!project) return null

  const metrics = project.metrics

  const getHealthColor = (status: string) => {
    switch (status) {
      case "Excellent":
        return "text-green-600"
      case "Good":
        return "text-blue-600"
      case "Fair":
        return "text-yellow-600"
      case "Poor":
        return "text-red-600"
      default:
        return "text-gray-600"
    }
  }

  const renderProjectSpecificInfo = () => {
    if (project instanceof ReactProject) {
      return (
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <h4 className="font-medium">Framework</h4>
            <Badge variant="outline">{project.framework}</Badge>
          </div>
          <div className="space-y-2">
            <h4 className="font-medium">Language</h4>
            <Badge variant="outline">{project.hasTypeScript ? "TypeScript" : "JavaScript"}</Badge>
          </div>
          <div className="space-y-2">
            <h4 className="font-medium">Tests</h4>
            <Badge variant={project.hasTests ? "default" : "secondary"}>
              {project.hasTests ? "Present" : "Missing"}
            </Badge>
          </div>
        </div>
      )
    }

    if (project instanceof NodeProject) {
      return (
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <h4 className="font-medium">Runtime</h4>
            <Badge variant="outline">{project.runtime}</Badge>
          </div>
          <div className="space-y-2">
            <h4 className="font-medium">Database</h4>
            <Badge variant={project.hasDatabase ? "default" : "secondary"}>
              {project.hasDatabase ? "Connected" : "None"}
            </Badge>
          </div>
          <div className="space-y-2">
            <h4 className="font-medium">API Endpoints</h4>
            <Badge variant="outline">{project.apiEndpoints}</Badge>
          </div>
        </div>
      )
    }

    if (project instanceof PythonProject) {
      return (
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <h4 className="font-medium">Framework</h4>
            <Badge variant="outline">{project.framework || "None"}</Badge>
          </div>
          <div className="space-y-2">
            <h4 className="font-medium">Virtual Environment</h4>
            <Badge variant={project.hasVirtualEnv ? "default" : "secondary"}>
              {project.hasVirtualEnv ? "Present" : "Missing"}
            </Badge>
          </div>
        </div>
      )
    }

    return null
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Code2 className="h-5 w-5" />
            {project.name}
          </DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="metrics">Metrics</TabsTrigger>
            <TabsTrigger value="files">Files</TabsTrigger>
            <TabsTrigger value="dependencies">Dependencies</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Project Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-medium mb-2">Description</h4>
                  <p className="text-muted-foreground">{project.description}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <h4 className="font-medium">Type</h4>
                    <Badge>{project.getProjectType()}</Badge>
                  </div>
                  <div className="space-y-2">
                    <h4 className="font-medium">Main Language</h4>
                    <Badge variant="outline">{project.getMainLanguage()}</Badge>
                  </div>
                  <div className="space-y-2">
                    <h4 className="font-medium">Created</h4>
                    <p className="text-sm text-muted-foreground">{project.createdDate.toLocaleDateString()}</p>
                  </div>
                  <div className="space-y-2">
                    <h4 className="font-medium">Last Modified</h4>
                    <p className="text-sm text-muted-foreground">{project.lastModified.toLocaleDateString()}</p>
                  </div>
                </div>

                {renderProjectSpecificInfo()}
              </CardContent>
            </Card>

            {metrics && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    Health Overview
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">Overall Health</span>
                      <span className={`font-bold ${getHealthColor(metrics.healthStatus)}`}>
                        {metrics.healthStatus}
                      </span>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Quality Score</span>
                        <span>{metrics.qualityScore}%</span>
                      </div>
                      <Progress value={metrics.qualityScore} className="h-2" />
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="h-4 w-4 text-yellow-500" />
                        <span>Complexity: {metrics.complexity}/10</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <TestTube className="h-4 w-4 text-blue-500" />
                        <span>Test Coverage: {Math.round(metrics.testCoverage)}%</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="metrics" className="space-y-4">
            {metrics ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Code Metrics</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex justify-between">
                      <span>Total Lines</span>
                      <span className="font-mono">{metrics.totalLines.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Code Lines</span>
                      <span className="font-mono">{metrics.codeLines.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Comment Lines</span>
                      <span className="font-mono">{metrics.commentLines.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Blank Lines</span>
                      <span className="font-mono">{metrics.blankLines.toLocaleString()}</span>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Quality Metrics</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="space-y-1">
                      <div className="flex justify-between">
                        <span>Maintainability</span>
                        <span>{Math.round(metrics.maintainabilityIndex)}%</span>
                      </div>
                      <Progress value={metrics.maintainabilityIndex} className="h-1" />
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between">
                        <span>Test Coverage</span>
                        <span>{Math.round(metrics.testCoverage)}%</span>
                      </div>
                      <Progress value={metrics.testCoverage} className="h-1" />
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between">
                        <span>Duplicate Code</span>
                        <span>{Math.round(metrics.duplicateCodePercentage)}%</span>
                      </div>
                      <Progress value={metrics.duplicateCodePercentage} className="h-1" />
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between">
                        <span>Technical Debt</span>
                        <span>{Math.round(metrics.technicalDebt)}%</span>
                      </div>
                      <Progress value={metrics.technicalDebt} className="h-1" />
                    </div>
                  </CardContent>
                </Card>
              </div>
            ) : (
              <Card>
                <CardContent className="pt-6">
                  <p className="text-center text-muted-foreground">No metrics available. Run analysis first.</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="files" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Project Files ({project.files.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {project.files.map((file, index) => (
                    <div key={index} className="flex items-center justify-between p-2 border rounded">
                      <div className="flex items-center gap-2">
                        <Code2 className="h-4 w-4 text-muted-foreground" />
                        <span className="font-mono text-sm">{file.path}</span>
                      </div>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span>{file.lineCount} lines</span>
                        <span>{(file.size / 1024).toFixed(1)} KB</span>
                        <Badge variant={file.isCodeFile ? "default" : "secondary"} className="text-xs">
                          {file.isCodeFile ? "Code" : "Other"}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="dependencies" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <GitBranch className="h-5 w-5" />
                  Dependencies ({project.dependencies.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {project.dependencies.map((dep, index) => (
                    <div key={index} className="flex items-center justify-between p-2 border rounded">
                      <div className="flex items-center gap-2">
                        <GitBranch className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">{dep.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm">{dep.version}</span>
                        <Badge variant={dep.type === "production" ? "default" : "secondary"}>{dep.type}</Badge>
                        {dep.isOutdated && (
                          <Badge variant="destructive" className="text-xs">
                            Outdated
                          </Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}
