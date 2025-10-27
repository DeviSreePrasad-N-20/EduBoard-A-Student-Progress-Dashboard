# Project Analyzer

A comprehensive Object-Oriented Software Engineering Project Analysis System built with Next.js, TypeScript, and modern web technologies.

## 🚀 Features

### Core Functionality
- **Multi-Language Support**: Analyze React, Node.js, and Python projects
- **File Upload System**: Upload project files with comprehensive file type support
- **Code Analysis Engine**: Advanced metrics calculation and quality assessment
- **Interactive Dashboard**: Real-time project statistics and analytics
- **Project Management**: Create, analyze, and manage multiple projects

### Object-Oriented Architecture
- **Inheritance**: Abstract base classes with concrete implementations
- **Polymorphism**: Different analyzers for different project types
- **Encapsulation**: Private properties with controlled access
- **Abstraction**: Clean interfaces and separation of concerns

### Analysis Metrics
- **Quality Score**: Overall project health assessment
- **Complexity Analysis**: Code complexity measurement
- **Maintainability Index**: Code maintainability scoring
- **Technical Debt**: Estimation of technical debt
- **Duplicate Code Detection**: Identification of code duplication

## 🛠️ Technology Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: Shadcn/ui
- **Icons**: Lucide React
- **Architecture**: Object-Oriented Programming

## 📦 Installation

1. **Clone the repository**
   \`\`\`bash
   git clone <repository-url>
   cd project-analyzer
   \`\`\`

2. **Install dependencies**
   \`\`\`bash
   npm install
   \`\`\`

3. **Run development server**
   \`\`\`bash
   npm run dev
   \`\`\`

4. **Open in browser**
   \`\`\`
   http://localhost:3000
   \`\`\`

## 🏗️ Project Structure

\`\`\`
project-analyzer/
├── app/                    # Next.js app directory
│   ├── page.tsx           # Main dashboard
│   ├── layout.tsx         # App layout
│   └── globals.css        # Global styles
├── components/            # React components
│   ├── ui/               # Shadcn UI components
│   ├── project-card.tsx  # Project display cards
│   ├── upload-project-modal.tsx
│   └── project-details-modal.tsx
├── lib/                  # Core business logic
│   ├── models/           # OOP models
│   │   └── project.ts    # Project classes
│   ├── analyzers/        # Analysis engines
│   │   ├── base-analyzer.ts
│   │   ├── frontend-analyzer.ts
│   │   ├── backend-analyzer.ts
│   │   └── python-analyzer.ts
│   └── project-manager.ts # Main project manager
├── hooks/                # Custom React hooks
└── types/               # TypeScript type definitions
\`\`\`

## 🎯 Usage

### Upload a Project
1. Click "Upload Files" button
2. Select project folder or individual files
3. Configure project settings (auto-detected)
4. Click "Upload Project"

### Analyze Projects
1. Click "Analyze" on any project card
2. View quality metrics and health status
3. Check detailed analysis in project details modal

### Supported File Types
- **JavaScript/TypeScript**: `.js`, `.jsx`, `.ts`, `.tsx`
- **Python**: `.py`
- **Web**: `.html`, `.css`
- **Configuration**: `.json`, `.yml`, `.yaml`, `.env`
- **Documentation**: `.md`, `.txt`

## 🏛️ Architecture Patterns

### Factory Pattern
\`\`\`typescript
// AnalyzerFactory creates appropriate analyzer for each project type
const analyzer = AnalyzerFactory.createAnalyzer(project)
\`\`\`

### Template Method Pattern
\`\`\`typescript
// BaseAnalyzer defines analysis template, subclasses implement specifics
abstract class BaseAnalyzer {
  async analyze(): Promise<ProjectMetrics> {
    return await this.performAnalysis() // Template method
  }
  protected abstract performAnalysis(): Promise<ProjectMetrics>
}
\`\`\`

### Strategy Pattern
\`\`\`typescript
// Different analysis strategies for different project types
class FrontendAnalyzer extends BaseAnalyzer { /* React-specific analysis */ }
class BackendAnalyzer extends BaseAnalyzer { /* Node.js-specific analysis */ }
class PythonAnalyzer extends BaseAnalyzer { /* Python-specific analysis */ }
\`\`\`

## 📊 Quality Metrics

### Quality Score Calculation
- **Complexity Score** (25%): Based on code complexity
- **Maintainability Score** (35%): Code maintainability index
- **Test Coverage** (15%): Presence of test files
- **Duplicate Code** (15%): Code duplication detection
- **Technical Debt** (10%): Overall technical debt

### Health Status
- **Excellent**: 85%+ quality score
- **Good**: 70-84% quality score
- **Fair**: 50-69% quality score
- **Poor**: <50% quality score

## 🔧 Customization

### Adding New Project Types
1. Create new project class extending `Project`
2. Implement abstract methods
3. Create corresponding analyzer extending `BaseAnalyzer`
4. Update `AnalyzerFactory`

### Custom Analysis Metrics
1. Extend `ProjectMetrics` class
2. Update analyzer implementations
3. Modify quality score calculation

## 🚀 Deployment

### Vercel (Recommended)
\`\`\`bash
npm run build
vercel --prod
\`\`\`

### Docker
\`\`\`dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
\`\`\`

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Built with [Next.js](https://nextjs.org/)
- UI components from [Shadcn/ui](https://ui.shadcn.com/)
- Icons from [Lucide](https://lucide.dev/)
- Styled with [Tailwind CSS](https://tailwindcss.com/)

## 📞 Support

For support, email support@projectanalyzer.com or create an issue on GitHub.
