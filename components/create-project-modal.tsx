"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { toast } from "@/hooks/use-toast"
import { Plus, FileText, X } from "lucide-react"
import type { ProjectManager } from "@/lib/project-manager"
import { ProjectFile, Dependency } from "@/lib/models/project"

interface CreateProjectModalProps {
  isOpen: boolean
  onClose: () => void
  projectManager: ProjectManager
  onProjectCreated: () => void
}

interface FileInput {
  path: string
  name: string
  content: string
  size: number
}

interface DependencyInput {
  name: string
  version: string
  type: "production" | "development" | "peer"
}

export function CreateProjectModal({ isOpen, onClose, projectManager, onProjectCreated }: CreateProjectModalProps) {
  const [projectName, setProjectName] = useState("")
  const [projectDescription, setProjectDescription] = useState("")
  const [projectType, setProjectType] = useState<"react" | "node" | "python">("react")
  const [framework, setFramework] = useState<"React" | "Next.js" | "Vite">("Next.js")
  const [runtime, setRuntime] = useState<"Node.js" | "Deno" | "Bun">("Node.js")

  const [files, setFiles] = useState<FileInput[]>([])
  const [dependencies, setDependencies] = useState<DependencyInput[]>([])

  const [newFile, setNewFile] = useState<FileInput>({ path: "", name: "", content: "", size: 0 })
  const [newDependency, setNewDependency] = useState<DependencyInput>({ name: "", version: "", type: "production" })

  const resetForm = () => {
    setProjectName("")
    setProjectDescription("")
    setProjectType("react")
    setFramework("Next.js")
    setRuntime("Node.js")
    setFiles([])
    setDependencies([])
    setNewFile({ path: "", name: "", content: "", size: 0 })
    setNewDependency({ name: "", version: "", type: "production" })
  }

  const handleClose = () => {
    resetForm()
    onClose()
  }

  const addFile = () => {
    if (!newFile.path || !newFile.name) {
      toast({
        title: "Error",
        description: "Please provide both file path and name",
        variant: "destructive",
      })
      return
    }

    const fileSize = new Blob([newFile.content]).size
    const lineCount = newFile.content.split("\n").length

    setFiles([...files, { ...newFile, size: fileSize }])
    setNewFile({ path: "", name: "", content: "", size: 0 })
  }

  const removeFile = (index: number) => {
    setFiles(files.filter((_, i) => i !== index))
  }

  const addDependency = () => {
    if (!newDependency.name || !newDependency.version) {
      toast({
        title: "Error",
        description: "Please provide both dependency name and version",
        variant: "destructive",
      })
      return
    }

    setDependencies([...dependencies, newDependency])
    setNewDependency({ name: "", version: "", type: "production" })
  }

  const removeDependency = (index: number) => {
    setDependencies(dependencies.filter((_, i) => i !== index))
  }

  const handleCreateProject = () => {
    if (!projectName.trim()) {
      toast({
        title: "Error",
        description: "Project name is required",
        variant: "destructive",
      })
      return
    }

    try {
      let project

      // Create project based on type
      switch (projectType) {
        case "react":
          project = projectManager.createReactProject(projectName, projectDescription, framework)
          break
        case "node":
          project = projectManager.createNodeProject(projectName, projectDescription, runtime)
          break
        case "python":
          project = projectManager.createPythonProject(projectName, projectDescription)
          break
        default:
          throw new Error("Invalid project type")
      }

      // Add files
      files.forEach((file) => {
        const extension = file.name.includes(".") ? "." + file.name.split(".").pop() : ""
        const lineCount = file.content.split("\n").length

        project.addFile(
          new ProjectFile(file.path, file.name, extension, file.size, lineCount, file.content, new Date()),
        )
      })

      // Add dependencies
      dependencies.forEach((dep) => {
        project.addDependency(new Dependency(dep.name, dep.version, dep.type))
      })

      toast({
        title: "Success",
        description: `Project "${projectName}" created successfully!`,
      })

      onProjectCreated()
      handleClose()
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create project",
        variant: "destructive",
      })
    }
  }

  const loadSampleFiles = () => {
    switch (projectType) {
      case "react":
        setFiles([
          {
            path: "src/App.tsx",
            name: "App.tsx",
            content: `import React from 'react'
import './App.css'

function App() {
  const [count, setCount] = React.useState(0)

  return (
    <div className="App">
      <header className="App-header">
        <h1>My React App</h1>
        <button onClick={() => setCount(count + 1)}>
          Count: {count}
        </button>
      </header>
    </div>
  )
}

export default App`,
            size: 0,
          },
          {
            path: "src/components/Header.tsx",
            name: "Header.tsx",
            content: `import React from 'react'

interface HeaderProps {
  title: string
}

export const Header: React.FC<HeaderProps> = ({ title }) => {
  return (
    <header className="header">
      <h1>{title}</h1>
    </header>
  )
}`,
            size: 0,
          },
        ])
        setDependencies([
          { name: "react", version: "18.2.0", type: "production" },
          { name: "react-dom", version: "18.2.0", type: "production" },
          { name: "@types/react", version: "18.2.0", type: "development" },
          { name: "typescript", version: "5.0.0", type: "development" },
        ])
        break

      case "node":
        setFiles([
          {
            path: "src/server.js",
            name: "server.js",
            content: `const express = require('express')
const cors = require('cors')
const helmet = require('helmet')

const app = express()
const PORT = process.env.PORT || 3000

// Middleware
app.use(helmet())
app.use(cors())
app.use(express.json())

// Routes
app.get('/', (req, res) => {
  res.json({ message: 'Hello World!' })
})

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() })
})

app.listen(PORT, () => {
  console.log(\`Server running on port \${PORT}\`)
})`,
            size: 0,
          },
          {
            path: "src/routes/users.js",
            name: "users.js",
            content: `const express = require('express')
const router = express.Router()

// GET /api/users
router.get('/', async (req, res) => {
  try {
    // Mock users data
    const users = [
      { id: 1, name: 'John Doe', email: 'john@example.com' },
      { id: 2, name: 'Jane Smith', email: 'jane@example.com' }
    ]
    res.json(users)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

module.exports = router`,
            size: 0,
          },
        ])
        setDependencies([
          { name: "express", version: "4.18.0", type: "production" },
          { name: "cors", version: "2.8.5", type: "production" },
          { name: "helmet", version: "6.0.0", type: "production" },
          { name: "nodemon", version: "2.0.20", type: "development" },
        ])
        break

      case "python":
        setFiles([
          {
            path: "main.py",
            name: "main.py",
            content: `#!/usr/bin/env python3
"""
Main application entry point
"""

import pandas as pd
import numpy as np
from datetime import datetime

class DataProcessor:
    def __init__(self, data_path=None):
        self.data_path = data_path
        self.data = None
        
    def load_data(self, file_path):
        """Load data from CSV file"""
        try:
            self.data = pd.read_csv(file_path)
            print(f"Loaded {len(self.data)} records")
            return True
        except Exception as e:
            print(f"Error loading data: {e}")
            return False
            
    def process_data(self):
        """Process the loaded data"""
        if self.data is None:
            print("No data loaded")
            return None
            
        # Basic processing
        processed = self.data.copy()
        processed['processed_at'] = datetime.now()
        
        return processed

if __name__ == "__main__":
    processor = DataProcessor()
    print("Data Processor initialized")`,
            size: 0,
          },
          {
            path: "utils/helpers.py",
            name: "helpers.py",
            content: `"""
Utility functions for data processing
"""

import pandas as pd
import numpy as np

def clean_data(df):
    """Clean the input dataframe"""
    # Remove duplicates
    df_clean = df.drop_duplicates()
    
    # Handle missing values
    df_clean = df_clean.fillna(method='forward')
    
    return df_clean

def calculate_statistics(df, column):
    """Calculate basic statistics for a column"""
    stats = {
        'mean': df[column].mean(),
        'median': df[column].median(),
        'std': df[column].std(),
        'min': df[column].min(),
        'max': df[column].max()
    }
    return stats`,
            size: 0,
          },
        ])
        setDependencies([
          { name: "pandas", version: "2.0.0", type: "production" },
          { name: "numpy", version: "1.24.0", type: "production" },
          { name: "matplotlib", version: "3.7.0", type: "production" },
          { name: "pytest", version: "7.3.0", type: "development" },
        ])
        break
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5" />
            Create New Project
          </DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="basic" className="space-y-4">
          <TabsList>
            <TabsTrigger value="basic">Basic Info</TabsTrigger>
            <TabsTrigger value="files">Files</TabsTrigger>
            <TabsTrigger value="dependencies">Dependencies</TabsTrigger>
          </TabsList>

          <TabsContent value="basic" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="project-name">Project Name *</Label>
                <Input
                  id="project-name"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  placeholder="Enter project name"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="project-type">Project Type *</Label>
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
                  <Label htmlFor="framework">Framework</Label>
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
                  <Label htmlFor="runtime">Runtime</Label>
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

            <div className="space-y-2">
              <Label htmlFor="project-description">Description</Label>
              <Textarea
                id="project-description"
                value={projectDescription}
                onChange={(e) => setProjectDescription(e.target.value)}
                placeholder="Enter project description"
                rows={3}
              />
            </div>

            <div className="flex gap-2">
              <Button onClick={loadSampleFiles} variant="outline">
                Load Sample Files
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="files" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Add Files</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="file-path">File Path</Label>
                    <Input
                      id="file-path"
                      value={newFile.path}
                      onChange={(e) => setNewFile({ ...newFile, path: e.target.value })}
                      placeholder="src/components/Button.tsx"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="file-name">File Name</Label>
                    <Input
                      id="file-name"
                      value={newFile.name}
                      onChange={(e) => setNewFile({ ...newFile, name: e.target.value })}
                      placeholder="Button.tsx"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="file-content">File Content</Label>
                  <Textarea
                    id="file-content"
                    value={newFile.content}
                    onChange={(e) => setNewFile({ ...newFile, content: e.target.value })}
                    placeholder="Enter file content..."
                    rows={6}
                    className="font-mono text-sm"
                  />
                </div>

                <Button onClick={addFile} className="w-full">
                  <Plus className="h-4 w-4 mr-2" />
                  Add File
                </Button>
              </CardContent>
            </Card>

            {files.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Project Files ({files.length})</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {files.map((file, index) => (
                      <div key={index} className="flex items-center justify-between p-2 border rounded">
                        <div className="flex items-center gap-2">
                          <FileText className="h-4 w-4 text-muted-foreground" />
                          <span className="font-mono text-sm">{file.path}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-xs">
                            {file.content.split("\n").length} lines
                          </Badge>
                          <Button size="sm" variant="ghost" onClick={() => removeFile(index)}>
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="dependencies" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Add Dependencies</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="dep-name">Package Name</Label>
                    <Input
                      id="dep-name"
                      value={newDependency.name}
                      onChange={(e) => setNewDependency({ ...newDependency, name: e.target.value })}
                      placeholder="react"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="dep-version">Version</Label>
                    <Input
                      id="dep-version"
                      value={newDependency.version}
                      onChange={(e) => setNewDependency({ ...newDependency, version: e.target.value })}
                      placeholder="18.2.0"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="dep-type">Type</Label>
                    <Select
                      value={newDependency.type}
                      onValueChange={(value: "production" | "development" | "peer") =>
                        setNewDependency({ ...newDependency, type: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="production">Production</SelectItem>
                        <SelectItem value="development">Development</SelectItem>
                        <SelectItem value="peer">Peer</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <Button onClick={addDependency} className="w-full">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Dependency
                </Button>
              </CardContent>
            </Card>

            {dependencies.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Project Dependencies ({dependencies.length})</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {dependencies.map((dep, index) => (
                      <div key={index} className="flex items-center justify-between p-2 border rounded">
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{dep.name}</span>
                          <span className="font-mono text-sm text-muted-foreground">{dep.version}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant={dep.type === "production" ? "default" : "secondary"}>{dep.type}</Badge>
                          <Button size="sm" variant="ghost" onClick={() => removeDependency(index)}>
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>

        <div className="flex justify-end gap-2 pt-4 border-t">
          <Button variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button onClick={handleCreateProject}>Create Project</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
