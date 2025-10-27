"use client"

import type { Project } from "@/lib/models/project"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Code, Calendar, FileText, GitBranch, AlertTriangle, Clock, TrendingUp, Trash2, Sparkles } from "lucide-react"

interface ProjectCardProps {
  project: Project
  onAnalyze: (projectId: string) => void
  onViewDetails: (projectId: string) => void
  onDelete: (projectId: string) => void
}

export function ProjectCard({ project, onAnalyze, onViewDetails, onDelete }: ProjectCardProps) {
  const metrics = project.metrics

  const getHealthColor = (status: string) => {
    switch (status) {
      case "Excellent":
        return "bg-gradient-to-r from-green-500 to-emerald-500 text-white"
      case "Good":
        return "bg-gradient-to-r from-blue-500 to-cyan-500 text-white"
      case "Fair":
        return "bg-gradient-to-r from-yellow-500 to-orange-500 text-white"
      case "Poor":
        return "bg-gradient-to-r from-red-500 to-pink-500 text-white"
      default:
        return "bg-slate-100 text-slate-800"
    }
  }

  const getTypeColor = (type: string) => {
    if (type.includes("Frontend")) return "bg-gradient-to-r from-blue-500 to-purple-500 text-white"
    if (type.includes("Backend")) return "bg-gradient-to-r from-green-500 to-teal-500 text-white"
    if (type.includes("Python")) return "bg-gradient-to-r from-yellow-500 to-orange-500 text-white"
    return "bg-gradient-to-r from-purple-500 to-pink-500 text-white"
  }

  return (
    <Card className="h-full glass-effect border-0 shadow-lg hover-lift transition-all duration-300 group">
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between">
          <div className="space-y-2 flex-1">
            <CardTitle className="text-lg line-clamp-1 text-slate-800 group-hover:text-purple-600 transition-colors">
              {project.name}
            </CardTitle>
            <p className="text-sm text-slate-600 line-clamp-2">{project.description}</p>
          </div>
          <div className="flex flex-col gap-2 ml-3">
            <Badge className={`${getTypeColor(project.getProjectType())} border-0 shadow-sm`}>
              {project.getProjectType()}
            </Badge>
            {project.hasPdfFiles() && (
              <Badge className="bg-gradient-to-r from-red-500 to-pink-500 text-white border-0 shadow-sm">
                <FileText className="h-3 w-3 mr-1" />
                PDF
              </Badge>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Project Stats */}
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="flex items-center gap-2 p-2 bg-slate-50 rounded-lg">
            <FileText className="h-4 w-4 text-slate-500" />
            <span className="text-slate-700 font-medium">{project.files.length} files</span>
          </div>
          <div className="flex items-center gap-2 p-2 bg-slate-50 rounded-lg">
            <Code className="h-4 w-4 text-slate-500" />
            <span className="text-slate-700 font-medium">{project.getTotalLines()} lines</span>
          </div>
          <div className="flex items-center gap-2 p-2 bg-slate-50 rounded-lg">
            <GitBranch className="h-4 w-4 text-slate-500" />
            <span className="text-slate-700 font-medium">{project.dependencies.length} deps</span>
          </div>
          <div className="flex items-center gap-2 p-2 bg-slate-50 rounded-lg">
            <Calendar className="h-4 w-4 text-slate-500" />
            <span className="text-slate-700 font-medium">{project.lastModified.toLocaleDateString()}</span>
          </div>
        </div>

        {/* Metrics Section */}
        {metrics ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-700">Quality Score</span>
              <Badge className={`${getHealthColor(metrics.healthStatus)} border-0 shadow-sm px-3 py-1`}>
                {metrics.healthStatus}
              </Badge>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-slate-600">Overall Quality</span>
                <span className="font-bold text-slate-800">{metrics.qualityScore}%</span>
              </div>
              <Progress value={metrics.qualityScore} className="h-3 bg-slate-200" />
            </div>

            <div className="flex items-center gap-2 text-xs p-2 bg-slate-50 rounded-lg">
              <TrendingUp className="h-3 w-3 text-slate-500" />
              <span className="text-slate-600">Complexity: {metrics.complexity}/10</span>
            </div>

            {metrics.technicalDebt > 50 && (
              <div className="flex items-center gap-2 text-xs text-amber-700 bg-amber-50 p-2 rounded-lg">
                <AlertTriangle className="h-3 w-3" />
                <span>High technical debt detected</span>
              </div>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-2 text-sm text-slate-500 p-3 bg-slate-50 rounded-lg">
            <Clock className="h-4 w-4" />
            <span>Not analyzed yet</span>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2 pt-2">
          <Button
            size="sm"
            onClick={() => onAnalyze(project.id)}
            disabled={false}
            className="bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white border-0 shadow-sm flex-1"
          >
            {metrics ? (
              <>
                <Sparkles className="h-3 w-3 mr-1" />
                Re-analyze
              </>
            ) : (
              <>
                <TrendingUp className="h-3 w-3 mr-1" />
                Analyze
              </>
            )}
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => onViewDetails(project.id)}
            className="border-slate-200 text-slate-600 hover:bg-slate-50 shadow-sm"
          >
            Details
          </Button>
          <Button
            size="sm"
            variant="destructive"
            onClick={() => onDelete(project.id)}
            className="bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 border-0 shadow-sm"
          >
            <Trash2 className="h-3 w-3" />
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
