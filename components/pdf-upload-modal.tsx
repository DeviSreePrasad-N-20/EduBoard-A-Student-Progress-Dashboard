"use client"

import type React from "react"

import { useState, useCallback } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { toast } from "@/hooks/use-toast"
import { Upload, X, FileText, CheckCircle, AlertCircle } from "lucide-react"
import type { ProjectManager } from "@/lib/project-manager"
import { ProjectFile } from "@/lib/models/project"

interface PdfUploadModalProps {
  isOpen: boolean
  onClose: () => void
  projectManager: ProjectManager
  onProjectCreated: () => void
}

interface UploadedPdf {
  file: File
  name: string
  size: number
}

export function PdfUploadModal({ isOpen, onClose, projectManager, onProjectCreated }: PdfUploadModalProps) {
  const [projectName, setProjectName] = useState("")
  const [projectDescription, setProjectDescription] = useState("")
  const [uploadedPdfs, setUploadedPdfs] = useState<UploadedPdf[]>([])
  const [isUploading, setIsUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)

  const resetForm = () => {
    setProjectName("")
    setProjectDescription("")
    setUploadedPdfs([])
    setIsUploading(false)
    setUploadProgress(0)
  }

  const handleClose = () => {
    resetForm()
    onClose()
  }

  const handlePdfUpload = useCallback(
    async (event: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(event.target.files || [])
      const pdfFiles = files.filter((file) => file.type === "application/pdf")

      if (pdfFiles.length === 0) {
        toast({
          title: "No PDF Files",
          description: "Please select PDF files only",
          variant: "destructive",
        })
        return
      }

      setIsUploading(true)
      setUploadProgress(0)

      try {
        const processedPdfs: UploadedPdf[] = []
        const totalFiles = pdfFiles.length

        for (let i = 0; i < pdfFiles.length; i++) {
          const file = pdfFiles[i]
          setUploadProgress(((i + 1) / totalFiles) * 100)

          processedPdfs.push({
            file,
            name: file.name,
            size: file.size,
          })
        }

        setUploadedPdfs(processedPdfs)

        // Auto-generate project name if not set
        if (!projectName && processedPdfs.length > 0) {
          const baseName = processedPdfs[0].name.replace(".pdf", "")
          setProjectName(`PDF Project - ${baseName}`)
        }

        toast({
          title: "PDFs Uploaded",
          description: `Successfully uploaded ${processedPdfs.length} PDF files`,
        })
      } catch (error) {
        toast({
          title: "Upload Failed",
          description: "Failed to process uploaded PDF files",
          variant: "destructive",
        })
      } finally {
        setIsUploading(false)
        setUploadProgress(0)
      }
    },
    [projectName],
  )

  const removePdf = (index: number) => {
    setUploadedPdfs(uploadedPdfs.filter((_, i) => i !== index))
  }

  const handleCreatePdfProject = async () => {
    if (!projectName.trim()) {
      toast({
        title: "Error",
        description: "Project name is required",
        variant: "destructive",
      })
      return
    }

    if (uploadedPdfs.length === 0) {
      toast({
        title: "Error",
        description: "Please upload at least one PDF file",
        variant: "destructive",
      })
      return
    }

    try {
      // Create a generic project for PDF documentation
      const project = projectManager.createReactProject(
        projectName,
        projectDescription || "PDF-based project documentation",
        "React",
      )

      // Add PDF files to the project
      uploadedPdfs.forEach((pdfFile) => {
        const projectFile = new ProjectFile(
          pdfFile.name,
          pdfFile.name,
          ".pdf",
          pdfFile.size,
          Math.floor(pdfFile.size / 50), // Estimate lines based on file size
          `[PDF Content: ${pdfFile.name}]`, // Placeholder content
          new Date(pdfFile.file.lastModified),
        )
        project.addFile(projectFile)
      })

      // Mark as PDF-based project
      project.markAsPdfBased()

      toast({
        title: "Success",
        description: `PDF project "${projectName}" created successfully!`,
      })

      onProjectCreated()
      handleClose()
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create PDF project",
        variant: "destructive",
      })
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Upload PDF Documentation
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* PDF Upload Section */}
          <Card>
            <CardContent className="pt-6">
              <div className="text-center space-y-4">
                <FileText className="h-12 w-12 text-red-500 mx-auto" />
                <div>
                  <p className="text-lg font-medium mb-2">Upload PDF Documentation</p>
                  <p className="text-sm text-muted-foreground mb-4">
                    Perfect for project reports, documentation, or when you don't have source code
                  </p>
                </div>

                <input
                  type="file"
                  multiple
                  accept=".pdf"
                  onChange={handlePdfUpload}
                  className="hidden"
                  id="pdf-upload"
                />

                <Button asChild size="lg" className="bg-red-600 hover:bg-red-700">
                  <label htmlFor="pdf-upload" className="cursor-pointer">
                    <Upload className="h-4 w-4 mr-2" />
                    Choose PDF Files
                  </label>
                </Button>
              </div>

              {isUploading && (
                <div className="mt-4">
                  <div className="flex justify-between text-sm mb-2">
                    <span>Processing PDFs...</span>
                    <span>{Math.round(uploadProgress)}%</span>
                  </div>
                  <Progress value={uploadProgress} className="h-2" />
                </div>
              )}
            </CardContent>
          </Card>

          {/* Project Details */}
          {uploadedPdfs.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Project Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="pdf-project-name">Project Name *</Label>
                  <Input
                    id="pdf-project-name"
                    value={projectName}
                    onChange={(e) => setProjectName(e.target.value)}
                    placeholder="Enter project name"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="pdf-project-description">Description</Label>
                  <Textarea
                    id="pdf-project-description"
                    value={projectDescription}
                    onChange={(e) => setProjectDescription(e.target.value)}
                    placeholder="Describe your PDF documentation..."
                    rows={3}
                  />
                </div>

                {/* PDF Summary */}
                <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-200">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-red-500" />
                    <span className="text-sm font-medium">{uploadedPdfs.length} PDF files ready</span>
                  </div>
                  <Badge variant="outline" className="bg-red-100 text-red-700 border-red-300">
                    PDF Project
                  </Badge>
                </div>
              </CardContent>
            </Card>
          )}

          {/* PDF File List */}
          {uploadedPdfs.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Uploaded PDFs ({uploadedPdfs.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {uploadedPdfs.map((pdf, index) => (
                    <div key={index} className="flex items-center justify-between p-2 border rounded">
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-red-500" />
                        <span className="font-mono text-sm truncate">{pdf.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">
                          {(pdf.size / 1024 / 1024).toFixed(1)} MB
                        </Badge>
                        <Button size="sm" variant="ghost" onClick={() => removePdf(index)}>
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Info Card */}
          <Card className="border-blue-200 bg-blue-50">
            <CardContent className="pt-4">
              <div className="flex items-start gap-2">
                <AlertCircle className="h-4 w-4 text-blue-500 mt-0.5" />
                <div className="text-sm text-blue-700">
                  <p className="font-medium mb-1">PDF Project Analysis</p>
                  <p>
                    PDF projects will be analyzed based on document structure, file organization, and content
                    estimation. This is perfect for submitting project documentation when source code is not available.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex justify-end gap-2 pt-4 border-t">
          <Button variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button
            onClick={handleCreatePdfProject}
            disabled={uploadedPdfs.length === 0}
            className="bg-red-600 hover:bg-red-700"
          >
            <FileText className="h-4 w-4 mr-2" />
            Create PDF Project
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
