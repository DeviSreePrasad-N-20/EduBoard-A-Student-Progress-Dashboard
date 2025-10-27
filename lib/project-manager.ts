"use client"

import { ReactProject, NodeProject, PythonProject, ProjectFile, Dependency } from "./models/project"
import { AnalyzerFactory } from "./analyzers/analyzer-factory"
import type { Project } from "./models/project"

export interface AnalysisRecord {
  projectId: string
  projectName: string
  analyzedAt: Date
  qualityScore: number
  healthStatus: string
}

export class ProjectManager {
  private projects: Map<string, Project> = new Map()
  private analysisHistory: AnalysisRecord[] = []

  // Factory methods for creating different types of projects
  createReactProject(name: string, description: string, framework: "React" | "Next.js" | "Vite"): ReactProject {
    const id = this.generateId()
    const project = new ReactProject(id, name, description, framework)
    this.projects.set(id, project)
    return project
  }

  createNodeProject(name: string, description: string, runtime: "Node.js" | "Deno" | "Bun" = "Node.js"): NodeProject {
    const id = this.generateId()
    const project = new NodeProject(id, name, description, runtime)
    this.projects.set(id, project)
    return project
  }

  createPythonProject(name: string, description: string): PythonProject {
    const id = this.generateId()
    const project = new PythonProject(id, name, description)
    this.projects.set(id, project)
    return project
  }

  // Alias methods for backward compatibility
  createCodeProject(name: string, description: string, framework: "React" | "Next.js" | "Vite"): ReactProject {
    return this.createReactProject(name, description, framework)
  }

  // Project management methods
  getProject(id: string): Project | undefined {
    return this.projects.get(id)
  }

  getAllProjects(): Project[] {
    return Array.from(this.projects.values())
  }

  removeProject(id: string): boolean {
    return this.projects.delete(id)
  }

  // Analysis methods
  async analyzeProject(projectId: string): Promise<void> {
    const project = this.projects.get(projectId)
    if (!project) {
      throw new Error(`Project with id ${projectId} not found`)
    }

    const analyzer = AnalyzerFactory.createAnalyzer(project)
    const metrics = await analyzer.analyze()

    // Record analysis history
    this.analysisHistory.push({
      projectId: project.id,
      projectName: project.name,
      analyzedAt: new Date(),
      qualityScore: metrics.qualityScore,
      healthStatus: metrics.healthStatus,
    })
  }

  async analyzeAllProjects(): Promise<void> {
    const analysisPromises = Array.from(this.projects.keys()).map((id) => this.analyzeProject(id))
    await Promise.all(analysisPromises)
  }

  // Query methods
  getProjectsByType(type: string): Project[] {
    return this.getAllProjects().filter((project) => project.getProjectType().includes(type))
  }

  getProjectsWithIssues(): Project[] {
    return this.getAllProjects().filter((project) => {
      const metrics = project.metrics
      return metrics && (metrics.qualityScore < 70 || metrics.technicalDebt > 50)
    })
  }

  getAnalysisHistory(): AnalysisRecord[] {
    return [...this.analysisHistory]
  }

  // Utility methods
  private generateId(): string {
    return `project_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }

  // Sample data generation for demonstration
  generateSampleProjects(): void {
    // React E-commerce Project
    const reactProject = this.createReactProject(
      "E-commerce Frontend",
      "Modern React e-commerce application with TypeScript and Next.js",
      "Next.js",
    )

    reactProject.addFile(
      new ProjectFile(
        "src/components/ProductCard.tsx",
        "ProductCard.tsx",
        ".tsx",
        2048,
        85,
        `import React from 'react'
import { Product } from '../types/Product'

interface ProductCardProps {
  product: Product
  onAddToCart: (id: string) => void
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onAddToCart }) => {
  return (
    <div className="product-card">
      <img src={product.image || "/placeholder.svg"} alt={product.name} />
      <h3>{product.name}</h3>
      <p className="price">\${product.price}</p>
      <button onClick={() => onAddToCart(product.id)}>
        Add to Cart
      </button>
    </div>
  )
}`,
        new Date(),
      ),
    )

    reactProject.addFile(
      new ProjectFile(
        "src/pages/api/products.ts",
        "products.ts",
        ".ts",
        1536,
        65,
        `import { NextApiRequest, NextApiResponse } from 'next'
import { Product } from '../../types/Product'

const products: Product[] = [
  { id: '1', name: 'Laptop', price: 999, image: '/laptop.jpg' },
  { id: '2', name: 'Phone', price: 599, image: '/phone.jpg' },
]

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'GET') {
    res.status(200).json(products)
  } else {
    res.setHeader('Allow', ['GET'])
    res.status(405).end(\`Method \${req.method} Not Allowed\`)
  }
}`,
        new Date(),
      ),
    )

    reactProject.addDependency(new Dependency("react", "18.2.0", "production"))
    reactProject.addDependency(new Dependency("next", "13.4.0", "production"))
    reactProject.addDependency(new Dependency("typescript", "5.0.0", "development"))
    reactProject.addDependency(new Dependency("@types/react", "18.2.0", "development"))

    // Node.js API Project
    const nodeProject = this.createNodeProject(
      "REST API Server",
      "Express.js REST API with MongoDB integration and JWT authentication",
      "Node.js",
    )

    nodeProject.addFile(
      new ProjectFile(
        "src/server.js",
        "server.js",
        ".js",
        3072,
        120,
        `const express = require('express')
const mongoose = require('mongoose')
const cors = require('cors')
const helmet = require('helmet')
const rateLimit = require('express-rate-limit')
const jwt = require('jsonwebtoken')
const bcrypt = require('bcryptjs')

const app = express()
const PORT = process.env.PORT || 3000

// Security middleware
app.use(helmet())
app.use(cors())
app.use(express.json())

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
})
app.use(limiter)

// Database connection
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})

// Routes
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() })
})

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body
    // Authentication logic here
    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET)
    res.json({ token })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

app.listen(PORT, () => {
  console.log(\`Server running on port \${PORT}\`)
})`,
        new Date(),
      ),
    )

    nodeProject.addFile(
      new ProjectFile(
        "src/models/User.js",
        "User.js",
        ".js",
        1024,
        45,
        `const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
  },
  password: {
    type: String,
    required: true,
    minlength: 6,
  },
  name: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user',
  },
}, {
  timestamps: true,
})

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next()
  this.password = await bcrypt.hash(this.password, 12)
  next()
})

module.exports = mongoose.model('User', userSchema)`,
        new Date(),
      ),
    )

    nodeProject.addDependency(new Dependency("express", "4.18.0", "production"))
    nodeProject.addDependency(new Dependency("mongoose", "7.0.0", "production"))
    nodeProject.addDependency(new Dependency("cors", "2.8.5", "production"))
    nodeProject.addDependency(new Dependency("helmet", "6.0.0", "production"))
    nodeProject.addDependency(new Dependency("jsonwebtoken", "9.0.0", "production"))
    nodeProject.addDependency(new Dependency("bcryptjs", "2.4.3", "production"))

    // Python Data Analysis Project
    const pythonProject = this.createPythonProject(
      "Data Analytics Dashboard",
      "Python data analysis and visualization dashboard using FastAPI and pandas",
    )

    pythonProject.addFile(
      new ProjectFile(
        "main.py",
        "main.py",
        ".py",
        2560,
        95,
        `#!/usr/bin/env python3
"""
Data Analytics Dashboard
FastAPI application for data analysis and visualization
"""

from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
import pandas as pd
import numpy as np
from typing import List, Optional
from datetime import datetime
import uvicorn

app = FastAPI(
    title="Data Analytics API",
    description="API for data analysis and visualization",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class DataProcessor:
    """Main data processing class"""
    
    def __init__(self):
        self.data: Optional[pd.DataFrame] = None
        
    def load_data(self, file_path: str) -> bool:
        """Load data from CSV file"""
        try:
            self.data = pd.read_csv(file_path)
            return True
        except Exception as e:
            print(f"Error loading data: {e}")
            return False
            
    def get_statistics(self) -> dict:
        """Calculate basic statistics"""
        if self.data is None:
            return {}
            
        return {
            "total_rows": len(self.data),
            "total_columns": len(self.data.columns),
            "memory_usage": self.data.memory_usage(deep=True).sum(),
            "null_values": self.data.isnull().sum().to_dict(),
        }

processor = DataProcessor()

@app.get("/")
async def root():
    return {"message": "Data Analytics API", "timestamp": datetime.now()}

@app.get("/api/stats")
async def get_statistics():
    """Get data statistics"""
    stats = processor.get_statistics()
    if not stats:
        raise HTTPException(status_code=404, detail="No data loaded")
    return stats

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)`,
        new Date(),
      ),
    )

    pythonProject.addFile(
      new ProjectFile(
        "utils/data_cleaner.py",
        "data_cleaner.py",
        ".py",
        1792,
        68,
        `"""
Data cleaning utilities
"""

import pandas as pd
import numpy as np
from typing import List, Dict, Any

class DataCleaner:
    """Utility class for data cleaning operations"""
    
    @staticmethod
    def remove_duplicates(df: pd.DataFrame) -> pd.DataFrame:
        """Remove duplicate rows from dataframe"""
        return df.drop_duplicates()
    
    @staticmethod
    def handle_missing_values(df: pd.DataFrame, strategy: str = 'forward') -> pd.DataFrame:
        """Handle missing values in dataframe"""
        if strategy == 'forward':
            return df.fillna(method='ffill')
        elif strategy == 'backward':
            return df.fillna(method='bfill')
        elif strategy == 'mean':
            return df.fillna(df.mean())
        else:
            return df.dropna()
    
    @staticmethod
    def normalize_columns(df: pd.DataFrame, columns: List[str]) -> pd.DataFrame:
        """Normalize specified columns"""
        df_normalized = df.copy()
        for col in columns:
            if col in df.columns:
                df_normalized[col] = (df[col] - df[col].mean()) / df[col].std()
        return df_normalized
    
    @staticmethod
    def detect_outliers(df: pd.DataFrame, column: str, threshold: float = 3.0) -> pd.Series:
        """Detect outliers using z-score method"""
        z_scores = np.abs((df[column] - df[column].mean()) / df[column].std())
        return z_scores > threshold`,
        new Date(),
      ),
    )

    pythonProject.addDependency(new Dependency("fastapi", "0.100.0", "production"))
    pythonProject.addDependency(new Dependency("pandas", "2.0.0", "production"))
    pythonProject.addDependency(new Dependency("numpy", "1.24.0", "production"))
    pythonProject.addDependency(new Dependency("uvicorn", "0.22.0", "production"))
    pythonProject.addDependency(new Dependency("pytest", "7.3.0", "development"))
  }
}
