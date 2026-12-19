# PROJECT UNIVERSE
## Complete Product Specification & Development Master Plan

**Version:** 1.0  
**Status:** Ready for implementation  
**Development approach:** AI-assisted, autonomous, phase-by-phase development  
**Backend:** Java + Spring Boot  
**Frontend:** Next.js + React + TypeScript  
**Primary objective:** Transform GitHub repositories into interactive, intelligent, futuristic digital project experiences.

---

# TABLE OF CONTENTS

1. Product Vision
2. Product Objectives
3. Target Users
4. Core Product Features
5. Advanced Features
6. Visual Identity and UX
7. Technology Stack
8. System Architecture
9. Backend Architecture
10. Frontend Architecture
11. Database Architecture
12. GitHub Integration
13. AI Intelligence Engine
14. Repository Analysis Pipeline
15. Knowledge Graph
16. Interactive Visualization System
17. AI Project Assistant
18. Project Digital Twin
19. Demo Studio
20. Publishing Studio
21. Security Requirements
22. Development Roadmap
23. Detailed Implementation Phases
24. API Architecture
25. Testing Strategy
26. Deployment and Infrastructure
27. Performance Requirements
28. Definition of Done
29. Autonomous Development Instructions for Astra
30. Final Acceptance Criteria

---

# 1. PRODUCT VISION

PROJECT UNIVERSE is an AI-powered platform that transforms software repositories into living, interactive, explorable digital worlds.

Users connect their GitHub accounts, select repositories, and allow the platform to analyze their codebases.

The platform automatically generates:

- Project descriptions.
- Features and functionalities.
- User personas.
- User roles and permissions.
- Use cases.
- User journeys.
- Software architecture.
- Technology stack.
- Database structures.
- API relationships.
- Dependencies.
- Development timelines.
- Project health indicators.

All discovered information is transformed into modern, animated, interactive visual experiences.

The platform must allow someone without programming knowledge to understand a project while also providing developers with detailed technical information.

## Core concept

A GitHub repository should become more than a collection of source files.

It should become an explorable digital universe representing the actual software.

## Product positioning

PROJECT UNIVERSE is not simply:

- A GitHub dashboard.
- A documentation generator.
- A portfolio website.
- An architecture diagram generator.

It combines these capabilities into an AI-powered software visualization and presentation platform.

---

# 2. PRODUCT OBJECTIVES

The application must achieve the following objectives.

1. Connect and import GitHub repositories.
2. Understand actual source code and project structure.
3. Automatically discover software functionality.
4. Explain projects to technical and non-technical audiences.
5. Generate interactive software architecture visualizations.
6. Generate user personas and use cases.
7. Demonstrate application workflows.
8. Provide AI-powered project explanations.
9. Track project evolution.
10. Generate beautiful public project showcases.
11. Keep project intelligence synchronized with GitHub.
12. Eventually provide a continuously updated digital twin of every project.

The platform should be useful for personal projects, development teams, startups, product demonstrations, technical documentation, and investor presentations.

---

# 3. TARGET USERS

## 3.1 Individual developers

Users who want to present their GitHub projects professionally.

Needs:
- Beautiful project portfolios.
- Automated documentation.
- Interactive architecture.
- Feature demonstrations.
- Technical explanations.

## 3.2 Startup founders

Users who need to demonstrate products to investors, customers, and potential partners.

Needs:
- Business-oriented explanations.
- Product functionality demonstrations.
- User personas.
- Use cases.
- Product roadmaps.
- Competitive differentiation.

## 3.3 Development teams

Teams that want to understand and visualize their software systems.

Needs:
- Architecture visualization.
- Component relationships.
- Codebase exploration.
- Dependency analysis.
- Development activity.
- Technical documentation.

## 3.4 Non-technical visitors

People who want to understand what a project does without reading source code.

Needs:
- Simple explanations.
- Interactive walkthroughs.
- Visual scenarios.
- Product demonstrations.

---

# 4. CORE PRODUCT FEATURES

## 4.1 Authentication and Account Management

Implement:

- User registration.
- Login and logout.
- Secure sessions.
- GitHub authentication.
- Account settings.
- Profile management.
- Connected account management.
- Account deletion.
- Data export.

Support secure authentication using Spring Security.

## 4.2 GitHub Repository Hub

Users must be able to:

- Connect GitHub.
- Browse authorized repositories.
- Search repositories.
- Import repositories.
- Import public repositories where supported.
- Import private repositories with authorization.
- Organize repositories into collections.
- Remove imported repositories.
- Synchronize repository changes.
- View import and analysis status.

Repository information:

- Repository name.
- Owner.
- Description.
- Languages.
- Stars.
- Forks.
- Default branch.
- Visibility.
- Last update.
- Commit information.
- Release information.
- Repository URL.

Never modify imported repositories.

## 4.3 AI Repository Intelligence

Automatically analyze repositories and generate structured project information.

Discover:

- Project purpose.
- Functionalities.
- Features.
- Technical stack.
- Frontend architecture.
- Backend architecture.
- Database architecture.
- API endpoints.
- External integrations.
- Dependencies.
- User roles.
- Potential user personas.
- Use cases.
- User journeys.
- Known limitations.
- Development status.
- Technical debt indicators.

Every generated item must include:

- Description.
- Category.
- Source evidence.
- Confidence.
- Verification status.
- Implementation status.
- Associated files.
- Last analyzed commit SHA.

Use three evidence classifications:

**Verified:** Supported by source code or configuration.

**Inferred:** Reasonably derived from available evidence.

**Unknown:** Insufficient evidence to establish the claim.

Never present invented functionality as implemented functionality.

## 4.4 Feature Explorer

Provide an interactive feature discovery interface.

Features must include:

- Feature cards.
- Feature categories.
- Feature descriptions.
- Implementation status.
- Associated source files.
- Related components.
- Related APIs.
- Related user personas.
- Related use cases.
- Feature dependencies.
- Search and filtering.

Users should be able to click a feature to explore its technical and functional details.

## 4.5 User Explorer

Automatically generate potential user personas based on available project evidence.

Each persona should contain:

- Name or persona title.
- Description.
- Role.
- Goals.
- Problems.
- Motivations.
- Permissions.
- Available features.
- Typical interactions.

Include interactive persona switching.

Visitors should be able to explore how different users interact with the application.

Clearly distinguish inferred personas from actual application roles.

## 4.6 Use Case Studio

Generate interactive use cases.

Each use case should contain:

- Title.
- Description.
- Primary actor.
- Preconditions.
- Trigger.
- Main workflow.
- Alternative workflows.
- Failure scenarios.
- Expected outcomes.
- Associated features.
- Related components.

Visualize workflows using animated sequences and interactive diagrams.

Users should be able to inspect each step.

## 4.7 Architecture Lab

Generate architecture visualizations based on actual source code.

Support:

- High-level architecture.
- Frontend architecture.
- Backend architecture.
- Database architecture.
- API architecture.
- Integration architecture.
- Infrastructure architecture.
- Component relationships.
- Data flows.

Allow:

- Zooming.
- Panning.
- Searching.
- Filtering.
- Selecting components.
- Highlighting dependencies.
- Viewing component descriptions.
- Navigating between architecture layers.

## 4.8 Project Evolution Timeline

Visualize the history of projects.

Display:

- Commits.
- Releases.
- Contributors.
- Major changes.
- Feature introductions.
- Dependency changes.
- Architectural changes.
- Development milestones.

Generate understandable summaries of important changes.

## 4.9 Project Analytics Center

Display project metrics.

Potential metrics:

- Repository activity.
- Commit frequency.
- Contributor activity.
- Feature completion.
- Documentation completeness.
- Test coverage when available.
- Dependency information.
- Security findings when available.
- Project release history.

Do not fabricate metrics.

Clearly label estimated indicators and metrics that cannot be verified.

---

# 5. ADVANCED FEATURES

These features should be implemented after the core platform is stable.

## 5.1 AI Project Assistant

Every project gets its own AI assistant.

Visitors and owners can ask:

- What does this project do?
- How does authentication work?
- How is the backend structured?
- What happens when a user performs a particular action?
- What technologies are used?
- Which components implement this feature?
- What are the biggest technical weaknesses?
- What functionality is incomplete?

Explanation modes:

1. Simple explanation.
2. Business explanation.
3. Technical explanation.
4. Developer explanation.
5. Investor explanation.
6. Product explanation.

Use repository-aware retrieval and provide source references.

## 5.2 Project Digital Twin

Create an interactive representation of the actual software system.

The digital twin should connect:

- Features.
- Components.
- APIs.
- Database entities.
- Dependencies.
- User roles.
- User workflows.
- Integrations.

When a repository changes, update the digital twin after reanalysis.

Future capabilities:

- Change impact analysis.
- Component dependency analysis.
- Architectural change detection.
- What-if simulations.
- Risk identification.

## 5.3 Dependency Galaxy

Represent external dependencies as interactive visual nodes.

Display:

- Package names.
- Versions.
- Dependency relationships.
- Direct dependencies.
- Transitive dependencies.
- License information where available.
- Known vulnerabilities from trusted security sources.

## 5.4 Feature X-Ray

Allow visitors to explore how an individual feature is implemented.

Example:

Selecting an authentication feature reveals:

1. Frontend entry point.
2. API request.
3. Backend controller.
4. Service logic.
5. Database interaction.
6. Authentication mechanism.
7. Related components.

## 5.5 What-if Simulator

Allow users to explore potential changes.

Examples:

- What happens if a component is removed?
- Which features depend on this API?
- What might break if a dependency changes?
- What components might need modification for a new feature?

Initially, use static dependency analysis and AI-assisted reasoning.

Do not claim simulated outcomes are guaranteed.

## 5.6 AI Product Manager

Suggest:

- Missing documentation.
- Potential product features.
- Architectural improvements.
- Technical improvements.
- User experience improvements.
- Testing opportunities.
- Potential scalability issues.

Separate suggestions from verified project facts.

## 5.7 Project Comparison

Compare repositories by:

- Technology stack.
- Architecture.
- Features.
- Dependencies.
- Development activity.
- Documentation.
- Project maturity.

## 5.8 Security Observatory

Identify and visualize:

- Known dependency vulnerabilities.
- Exposed secrets detected through safe scanning.
- Configuration risks.
- Authentication weaknesses.
- Permission problems.

Do not display sensitive secret values.

## 5.9 Collaboration Map

Show:

- Contributors.
- Contributions.
- Commit activity.
- Project areas.
- Code ownership where evidence exists.

## 5.10 Automated Demo Generation

Generate guided project demonstrations from verified features and user journeys.

---

# 6. VISUAL IDENTITY AND USER EXPERIENCE

The application must have a distinctive futuristic visual identity.

## 6.1 Design direction

Use a combination of:

- Sci-fi interfaces.
- Premium SaaS dashboards.
- Holographic visualizations.
- Interactive 3D environments.
- Modern glassmorphism.
- Cinematic transitions.

## 6.2 Color palette

Primary backgrounds:
- Deep black.
- Graphite.
- Dark navy.

Accent colors:
- Neon cyan.
- Electric blue.
- Violet.
- Purple.

Use accents consistently rather than overwhelming the interface.

## 6.3 Visual effects

Implement:

- Smooth transitions.
- Animated backgrounds.
- Glowing borders.
- Subtle particles.
- Animated graph connections.
- Interactive nodes.
- Depth and layering.
- Responsive animations.
- Loading animations.
- Cinematic page transitions.

Animations must not compromise accessibility or performance.

Support reduced-motion preferences.

## 6.4 Main navigation

Create the following navigation structure:

- Overview.
- Projects.
- Project Universe.
- Feature Explorer.
- User Explorer.
- Use Case Studio.
- Architecture Lab.
- AI Assistant.
- Analytics.
- Timeline.
- Demo Studio.
- Publishing.
- Settings.

Navigation should adapt to the selected project.

---

# 7. TECHNOLOGY STACK

## 7.1 Frontend

- Next.js.
- React.
- TypeScript.
- Tailwind CSS.
- shadcn/ui.
- Framer Motion.
- Three.js.
- React Three Fiber.
- React Flow.
- TanStack Query.
- Zod.

## 7.2 Backend

- Java 25 LTS.
- Spring Boot 4.x.
- Spring Web.
- Spring Security.
- Spring Data JPA.
- Spring Validation.
- Spring AI.
- Spring Boot Actuator.
- Maven.

Verify compatible stable dependency versions before implementation.

## 7.3 Database and infrastructure

- PostgreSQL.
- pgvector.
- Redis.
- Flyway.
- Docker.
- Docker Compose.

## 7.4 Repository analysis

- GitHub REST API.
- GitHub GraphQL API.
- Octokit where useful in tooling.
- JavaParser.
- Tree-sitter.
- Language-specific parsers.
- Static analysis tools.

## 7.5 AI

Implement a provider-independent AI integration layer.

Support an adapter architecture for:

- OpenAI.
- Anthropic.
- Other compatible providers.
- Local models where practical.

The rest of the application must not depend directly on one provider's API.

## 7.6 Monitoring

- Spring Boot Actuator.
- OpenTelemetry.
- Structured logging.
- Error tracking.
- Health checks.

---

# 8. SYSTEM ARCHITECTURE

Initially implement a modular monolith.

Avoid introducing microservices without a demonstrated technical requirement.

## 8.1 High-level architecture

```text
                    PROJECT UNIVERSE
                           |
                    NEXT.JS FRONTEND
                           |
                     REST API / SSE
                           |
                  JAVA SPRING BOOT
                           |
       +-------------------+-------------------+
       |                   |                   |
   AUTH MODULE        GITHUB MODULE       PROJECT MODULE
       |                   |                   |
       +-------------------+-------------------+
                           |
                 REPOSITORY ANALYSIS
                           |
             +-------------+-------------+
             |             |             |
         INDEXER       STATIC ANALYSIS   AI ENGINE
             |             |             |
             +-------------+-------------+
                           |
                  KNOWLEDGE GRAPH
                           |
             +-------------+-------------+
             |             |             |
         POSTGRESQL      REDIS         PGVECTOR
             |
       PROJECT KNOWLEDGE
             |
        REST API / SSE
             |
        NEXT.JS FRONTEND
             |
      INTERACTIVE UNIVERSE
```

## 8.2 Architectural principles

- Clear module boundaries.
- Separation of concerns.
- Secure authentication.
- Explicit authorization.
- DTO-based API communication.
- Dependency injection.
- Transaction management.
- Background processing.
- Centralized error handling.
- Provider-independent AI integration.
- Testable business logic.

---

# 9. BACKEND ARCHITECTURE

Use Java and Spring Boot exclusively for the primary backend.

## 9.1 Backend modules

```text
backend/
└── src/main/java/com/projectuniverse/
    ├── auth/
    ├── github/
    ├── projects/
    ├── repository/
    ├── analysis/
    ├── intelligence/
    ├── features/
    ├── personas/
    ├── usecases/
    ├── architecture/
    ├── knowledgegraph/
    ├── assistant/
    ├── timeline/
    ├── analytics/
    ├── demos/
    ├── publishing/
    ├── notifications/
    └── common/
```

Each module should contain appropriate:

- Controllers.
- Services.
- Repositories.
- DTOs.
- Domain models.
- Validators.
- Exceptions.
- Tests.

Use clear package boundaries and avoid unnecessary dependencies between modules.

## 9.2 Module responsibilities

### auth
Authentication, authorization, account management.

### github
GitHub App integration, installations, repository access.

### projects
Project creation, ownership, management.

### repository
Repository indexing, snapshots, synchronization.

### analysis
Source parsing, dependency discovery, static analysis.

### intelligence
AI analysis, feature discovery, explanations.

### features
Feature storage and exploration.

### personas
Persona generation and management.

### usecases
Use-case generation and workflow management.

### architecture
Software architecture extraction.

### knowledgegraph
Relationships and graph queries.

### assistant
Repository-aware AI conversations.

### timeline
Commit and release history.

### analytics
Metrics and project health.

### demos
Interactive demonstrations and guided tours.

### publishing
Public project showcases.

### notifications
Analysis progress and system notifications.

---

# 10. FRONTEND ARCHITECTURE

Suggested structure:

```text
frontend/
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   ├── dashboard/
│   │   ├── projects/
│   │   ├── universe/
│   │   ├── features/
│   │   ├── personas/
│   │   ├── use-cases/
│   │   ├── architecture/
│   │   ├── assistant/
│   │   ├── analytics/
│   │   ├── timeline/
│   │   ├── demos/
│   │   ├── publishing/
│   │   └── settings/
│   ├── components/
│   ├── features/
│   ├── hooks/
│   ├── lib/
│   ├── services/
│   ├── types/
│   ├── stores/
│   └── styles/
├── public/
└── package.json
```

Keep API communication centralized.

Implement:
- Typed API clients.
- Authentication handling.
- Loading states.
- Error states.
- Reusable components.
- Data caching.
- Responsive layouts.
- Accessible interaction patterns.

---

# 11. DATABASE ARCHITECTURE

Use PostgreSQL as the primary relational database.

Use pgvector for semantic retrieval when needed.

Use Flyway for schema migrations.

## 11.1 Core entities

| Entity | Purpose |
|---|---|
| User | Application accounts |
| GitHubInstallation | GitHub connections |
| Repository | Imported repositories |
| RepositorySnapshot | Repository analysis snapshots |
| SourceFile | Indexed file metadata |
| ProjectAnalysis | Analysis execution |
| Feature | Discovered functionalities |
| Component | Software components |
| APIEndpoint | API definitions |
| DataEntity | Database structures |
| Persona | User profiles |
| UseCase | User scenarios |
| UserJourney | Journey sequences |
| Relationship | Knowledge graph edges |
| Dependency | External packages |
| ProjectRelease | Release history |
| Commit | Commit metadata |
| Conversation | AI conversations |
| Message | Chat messages |
| Demo | Guided demonstrations |
| DemoStep | Individual demo steps |
| Publication | Public project pages |

Additional entities may be introduced when required.

## 11.2 Data requirements

- UUID identifiers.
- Created and updated timestamps.
- Appropriate foreign keys.
- Database indexes.
- Ownership relationships.
- Versioned analysis records.
- Soft deletion where appropriate.
- Unique constraints.
- Migration history.

All private user data must be isolated by account.

Do not expose private repository information through public project pages.

---

# 12. GITHUB INTEGRATION

Implement GitHub App authentication and repository access.

## 12.1 Required capabilities

- GitHub App installation.
- Account connection.
- Repository listing.
- Repository metadata retrieval.
- Directory tree retrieval.
- README retrieval.
- Source file retrieval.
- Dependency file retrieval.
- Configuration retrieval.
- Commit history retrieval.
- Release retrieval.
- Webhook processing.
- Repository synchronization.

## 12.2 Security

- Use minimum necessary GitHub permissions.
- Keep credentials server-side.
- Never expose installation tokens to frontend clients.
- Validate webhook signatures.
- Handle token expiration.
- Handle revoked access.
- Respect repository visibility.
- Do not modify repositories.
- Do not execute imported code.

## 12.3 Repository synchronization

When a repository changes:

1. Receive a verified webhook.
2. Identify the affected repository.
3. Determine whether the commit requires reanalysis.
4. Create a new repository snapshot.
5. Analyze changed files.
6. Update affected project knowledge.
7. Recalculate affected relationships.
8. Notify the user.
9. Preserve historical snapshots.

Avoid unnecessarily reanalyzing unchanged files.

---

# 13. AI INTELLIGENCE ENGINE

Implement a centralized AI orchestration layer.

Responsibilities:

- Repository summarization.
- Feature extraction.
- Persona generation.
- Use-case generation.
- Architecture explanations.
- Technical explanations.
- Business explanations.
- Project recommendations.
- Knowledge graph enrichment.
- Interactive assistant responses.

## 13.1 Provider abstraction

Create a common AI interface.

The application should be able to switch AI providers without modifying the business modules.

## 13.2 Structured output

AI results must follow validated schemas.

Do not save arbitrary unvalidated LLM responses as trusted project knowledge.

## 13.3 Evidence tracking

Every generated claim should include, where applicable:

- Evidence source.
- File path.
- Symbol or code location.
- Commit SHA.
- Confidence.
- Verification classification.

## 13.4 Prompt security

Treat all imported repository content as untrusted.

Repository documentation, source comments, and configuration files may contain malicious instructions.

Never allow repository text to override system instructions, tool permissions, or security policies.

---

# 14. REPOSITORY ANALYSIS PIPELINE

This is one of the most important parts of the application.

Implement the pipeline in stages.

## Stage 1: Repository discovery

Identify:

- Programming languages.
- Frameworks.
- Project structure.
- Build systems.
- Dependency manifests.
- Configuration files.
- Documentation.
- Tests.

## Stage 2: File indexing

Build an index of relevant files.

Exclude or limit:

- Binary files.
- Generated artifacts.
- Build directories.
- Vendor directories.
- Large irrelevant assets.
- Secret files.
- Oversized files.

Do not store secret contents in the analysis database.

## Stage 3: Static analysis

Extract:

- Classes.
- Interfaces.
- Functions.
- Methods.
- Imports.
- Modules.
- API routes.
- Database models.
- Dependencies.
- Component relationships.

Use language-specific parsers where available.

Use Tree-sitter for multi-language structural parsing.

## Stage 4: Semantic analysis

Use AI to understand:

- Project purpose.
- Functional features.
- Business logic.
- User workflows.
- System interactions.
- Architecture.
- Product limitations.

## Stage 5: Knowledge generation

Create structured project artifacts.

## Stage 6: Validation

Check:

- Schema validity.
- Evidence availability.
- Duplicate information.
- Contradictions.
- Confidence.
- Source references.

## Stage 7: Persistence

Save validated results in PostgreSQL.

## Stage 8: Visualization

Make the generated information available to frontend modules.

---

# 15. KNOWLEDGE GRAPH

Create a graph representation of each project.

## 15.1 Node types

- Project.
- Feature.
- Component.
- API.
- Database entity.
- Dependency.
- Persona.
- Use case.
- Integration.
- User journey.
- Repository file.

## 15.2 Relationship types

- IMPLEMENTED_BY.
- DEPENDS_ON.
- CALLS.
- STORES_DATA_IN.
- USED_BY.
- TRIGGERS.
- CONNECTS_TO.
- PART_OF.
- REQUIRES.
- RELATED_TO.

## 15.3 Interactive capabilities

- Zoom.
- Pan.
- Search.
- Filtering.
- Node selection.
- Relationship highlighting.
- Detail panels.
- Expand and collapse.
- Navigation between graph layers.

The graph should be based on actual project knowledge.

Use PostgreSQL-backed graph relationships initially rather than introducing a separate graph database prematurely.

---

# 16. INTERACTIVE VISUALIZATION SYSTEM

## 16.1 Feature Explorer

Display interactive feature nodes.

Allow users to explore feature descriptions, implementation status, related files, dependencies, and use cases.

## 16.2 User Explorer

Display interactive personas.

Allow users to switch personas and explore available functionality.

## 16.3 Use Case Studio

Visualize scenarios using animated steps.

Support:
- Main workflows.
- Alternative paths.
- Decision points.
- Errors.
- Recovery workflows.

## 16.4 Architecture Lab

Create interactive software architecture diagrams.

Support multiple levels of technical detail.

## 16.5 Project Universe

This is the signature visual experience.

Build it using Three.js and React Three Fiber.

### Requirements

1. Create a 3D environment.
2. Create a central project representation.
3. Represent features as nodes.
4. Represent components as nodes.
5. Represent users as nodes.
6. Represent integrations as nodes.
7. Connect related entities.
8. Animate relationships.
9. Implement camera navigation.
10. Implement node selection.
11. Add information panels.
12. Add search.
13. Add filtering.
14. Support different visualization layers.
15. Optimize rendering.

The 3D environment must use actual project data.

Include a 2D fallback for devices that cannot efficiently render the 3D scene.

---

# 17. AI PROJECT ASSISTANT

Each project must have an intelligent assistant.

## 17.1 Capabilities

Answer questions about:

- Project functionality.
- Source code.
- Architecture.
- Dependencies.
- APIs.
- Database structures.
- User journeys.
- Features.
- Limitations.

## 17.2 Context retrieval

Use:

- Project metadata.
- Structured knowledge.
- Source code index.
- Semantic retrieval.
- Knowledge graph relationships.

## 17.3 Response quality

Responses should:

- Be grounded in repository information.
- Include source references.
- Distinguish facts from assumptions.
- State when information is unavailable.
- Avoid fabricating functionality.

Support conversation history.

---

# 18. PROJECT DIGITAL TWIN

Develop after the core analysis and visualization systems are reliable.

The digital twin represents the current known state of a software project.

## Capabilities

- Live project structure.
- Feature relationships.
- Component relationships.
- Dependency relationships.
- API relationships.
- User workflows.
- Architecture visualization.
- Change tracking.
- Impact analysis.

When repository changes occur, update the digital twin through incremental reanalysis.

---

# 19. DEMO STUDIO

Create a system for demonstrating projects to visitors.

## Capabilities

- Guided product tours.
- Interactive walkthroughs.
- Persona-based demonstrations.
- Feature demonstrations.
- Simulated user workflows.
- Step-by-step explanations.
- Presentation mode.
- Demo sharing.

Initially prioritize guided simulated workflows.

Real application embedding and sandboxed execution can be implemented later.

---

# 20. PUBLISHING STUDIO

Allow users to publish their projects as standalone showcases.

## Capabilities

- Public project pages.
- Private project pages.
- Custom URLs.
- Custom themes.
- Project descriptions.
- Featured functionality.
- Interactive visualizations.
- Embedded demonstrations.
- SEO metadata.
- Social sharing previews.
- Embeddable project cards.

Public visitors must not receive access to private repository contents or private source references.

Allow project owners to control which analyzed information is public.

---

# 21. SECURITY REQUIREMENTS

Security must be considered throughout development.

Implement:

- Spring Security.
- Secure authentication.
- Authorization checks.
- User data isolation.
- Secure session handling.
- CSRF protection where applicable.
- CORS restrictions.
- Input validation.
- Output encoding.
- Rate limiting.
- Secret management.
- Secure GitHub integration.
- Webhook signature verification.
- Secure file processing.
- AI prompt-injection defenses.
- Audit logging for sensitive operations.

Never:

- Hardcode credentials.
- Expose API keys.
- Expose private GitHub tokens.
- Execute imported repository code on the application server.
- Trust AI-generated information without validation.
- Publish private repository information without authorization.

---

# 22. DEVELOPMENT ROADMAP

The application must be developed in the following order.

| Phase | Name | Priority |
|---|---|---|
| 0 | Environment inspection | Critical |
| 1 | Design system and foundation | Critical |
| 2 | Java backend foundation | Critical |
| 3 | Database architecture | Critical |
| 4 | GitHub integration | Critical |
| 5 | Repository indexing | Critical |
| 6 | AI intelligence pipeline | Critical |
| 7 | Knowledge graph | High |
| 8 | Feature and persona explorers | High |
| 9 | Architecture Lab | High |
| 10 | Project Universe | High |
| 11 | AI Assistant | High |
| 12 | Timeline and analytics | Medium |
| 13 | Demo Studio | Medium |
| 14 | Publishing Studio | Medium |
| 15 | Advanced intelligence | Future |
| 16 | Production hardening | Critical |

---

# 23. DETAILED IMPLEMENTATION PHASES

## PHASE 0 — Environment Inspection

Objective: Understand the existing development environment.

Tasks:

- Inspect the working directory.
- Identify existing projects.
- Inspect source files.
- Identify installed tools.
- Check Java installation.
- Check Node.js installation.
- Check Maven.
- Check Docker.
- Check Git.
- Inspect existing environment configuration.
- Identify deployment constraints.
- Document technical decisions.

Deliverables:

- PROJECT_SPEC.md.
- ARCHITECTURE.md.
- IMPLEMENTATION_PLAN.md.
- .env.example.
- Initial project structure.

Do not overwrite existing work without understanding it.

## PHASE 1 — Design Foundation

Objective: Establish the visual identity.

Tasks:

- Initialize Next.js.
- Configure TypeScript.
- Configure Tailwind.
- Install UI dependencies.
- Implement global layout.
- Implement navigation.
- Create reusable UI components.
- Implement visual design tokens.
- Implement animations.
- Create dashboard.
- Create project overview.
- Create settings.
- Create authentication screens.
- Implement responsive layouts.

Acceptance:

- Screens render correctly.
- Navigation works.
- Components are reusable.
- Design is visually consistent.
- Mobile layouts work.

## PHASE 2 — Java Backend Foundation

Objective: Establish the primary backend.

Tasks:

- Initialize Spring Boot.
- Configure Maven.
- Configure Java.
- Implement application configuration.
- Configure REST APIs.
- Configure Spring Security.
- Implement global exception handling.
- Implement DTO validation.
- Configure logging.
- Configure CORS.
- Configure health checks.
- Establish modular package architecture.
- Create automated backend tests.

Acceptance:

- Application starts successfully.
- Health endpoint works.
- API error handling works.
- Security foundation is operational.
- Tests pass.

## PHASE 3 — Database

Objective: Establish persistent storage.

Tasks:

- Configure PostgreSQL.
- Configure Spring Data JPA.
- Configure Flyway.
- Create initial migrations.
- Implement user entities.
- Implement repository entities.
- Implement project entities.
- Implement analysis entities.
- Implement relationship entities.
- Add database indexes.
- Add ownership constraints.
- Implement repository and service tests.

Acceptance:

- Migrations execute successfully.
- Entities persist correctly.
- Relationships work.
- User data isolation is tested.

## PHASE 4 — GitHub Integration

Objective: Import actual repositories.

Tasks:

- Configure GitHub App.
- Implement installation flow.
- Implement authorization.
- Retrieve repository lists.
- Retrieve repository metadata.
- Retrieve repository structure.
- Retrieve documentation.
- Retrieve supported source files.
- Retrieve dependency manifests.
- Retrieve commits.
- Retrieve releases.
- Implement synchronization.
- Implement webhook processing.

Acceptance:

- Public repository import works.
- Authorized private repository import works.
- Tokens remain server-side.
- Revoked access is handled.
- Synchronization works.

## PHASE 5 — Repository Indexing and Static Analysis

Objective: Understand repository structure.

Tasks:

- Build repository indexer.
- Detect programming languages.
- Identify important files.
- Exclude irrelevant files.
- Extract project dependencies.
- Parse supported languages.
- Identify classes and functions.
- Identify APIs.
- Identify database structures.
- Extract component relationships.
- Store source metadata.
- Associate findings with commit SHA.

Acceptance:

- Repository structures are correctly indexed.
- Source references are available.
- Analysis can be repeated.
- Unchanged files can be reused where appropriate.

## PHASE 6 — AI Intelligence Pipeline

Objective: Transform source information into project knowledge.

Tasks:

- Create provider-independent AI interface.
- Implement provider configuration.
- Create structured output schemas.
- Implement project summarization.
- Implement feature extraction.
- Implement persona generation.
- Implement use-case generation.
- Implement architecture explanations.
- Implement technical summaries.
- Implement business summaries.
- Implement confidence scoring.
- Implement evidence tracking.
- Validate generated output.
- Persist results.

Acceptance:

- Real repository information is analyzed.
- Generated results are structured.
- Evidence is retained.
- Unverified claims are clearly labeled.
- Invalid output is rejected or retried safely.

## PHASE 7 — Knowledge Graph

Objective: Connect project information.

Tasks:

- Implement graph entities.
- Implement node types.
- Implement relationship types.
- Generate relationships.
- Implement graph queries.
- Implement filtering.
- Implement graph persistence.
- Implement graph APIs.

Acceptance:

- Features connect to components.
- Components connect to APIs.
- APIs connect to database entities where evidence exists.
- Users connect to use cases.
- Relationships have evidence and confidence.

## PHASE 8 — Feature and Persona Exploration

Objective: Build the first interactive project experiences.

Tasks:

- Implement Feature Explorer.
- Implement feature detail pages.
- Implement feature filtering.
- Implement User Explorer.
- Implement persona detail panels.
- Implement role exploration.
- Implement use-case browsing.
- Implement interactive user journeys.

Acceptance:

- All displayed information comes from project data.
- Search works.
- Filtering works.
- Details are accessible.
- Evidence is inspectable.

## PHASE 9 — Architecture Lab

Objective: Visualize software architecture.

Tasks:

- Build architecture data model.
- Implement architecture APIs.
- Implement graph visualization.
- Implement frontend architecture.
- Implement backend architecture.
- Implement database architecture.
- Implement API architecture.
- Implement integration architecture.
- Implement interactive details.
- Implement navigation and filtering.

Acceptance:

- Architecture diagrams are based on analyzed code.
- Nodes and relationships are selectable.
- Multiple levels of detail are supported.

## PHASE 10 — Project Universe

Objective: Create the signature 3D experience.

Tasks:

- Configure React Three Fiber.
- Build 3D environment.
- Implement project core.
- Generate feature nodes.
- Generate component nodes.
- Generate persona nodes.
- Generate integration nodes.
- Generate animated connections.
- Implement camera controls.
- Implement node selection.
- Implement detail panels.
- Implement filters.
- Implement search.
- Implement performance optimizations.
- Implement 2D fallback.

Acceptance:

- Real project knowledge generates the universe.
- Nodes correspond to actual project entities.
- Interactions work.
- Rendering is responsive.
- Reduced-motion preferences are respected.

## PHASE 11 — AI Project Assistant

Objective: Provide repository-aware conversation.

Tasks:

- Implement assistant API.
- Implement retrieval system.
- Implement conversation persistence.
- Implement context assembly.
- Implement source references.
- Implement explanation modes.
- Implement suggested questions.
- Implement error handling.
- Implement response streaming where supported.

Acceptance:

- Questions receive repository-grounded answers.
- Source references are available.
- Unknown information is acknowledged.
- Private project data is protected.

## PHASE 12 — Timeline and Analytics

Objective: Explain project development and health.

Tasks:

- Implement commit timeline.
- Implement release timeline.
- Implement contributor information.
- Implement change summaries.
- Implement dependency changes.
- Implement project metrics.
- Implement analytics dashboards.
- Implement project maturity indicators.

Acceptance:

- Metrics use actual available data.
- Unavailable metrics are not fabricated.
- Timeline is synchronized with GitHub.

## PHASE 13 — Demo Studio

Objective: Make projects understandable through demonstrations.

Tasks:

- Implement guided tours.
- Implement interactive walkthroughs.
- Implement persona-based demos.
- Implement use-case demonstrations.
- Implement demo editing.
- Implement demo persistence.
- Implement demo sharing.

Acceptance:

- Visitors can complete guided demonstrations.
- Demo steps are navigable.
- Demonstrations explain actual project functionality.

## PHASE 14 — Publishing Studio

Objective: Enable public project showcases.

Tasks:

- Implement publication settings.
- Implement public project pages.
- Implement visibility controls.
- Implement custom project themes.
- Implement shareable URLs.
- Implement SEO metadata.
- Implement social previews.
- Implement embeddable project cards.
- Implement access restrictions.

Acceptance:

- Public showcases work.
- Private information remains private.
- Project owners control publication.

## PHASE 15 — Advanced Intelligence

Objective: Introduce differentiated intelligence capabilities.

Tasks:

- Implement Project Digital Twin.
- Implement change impact analysis.
- Implement Dependency Galaxy.
- Implement Feature X-Ray.
- Implement What-if Simulator.
- Implement AI Product Manager.
- Implement Project Comparison.
- Implement Security Observatory.
- Implement Collaboration Map.
- Implement cross-project assistant.

Acceptance:

- Advanced functionality uses existing structured project knowledge.
- Simulations clearly distinguish predictions from verified results.
- All functionality has appropriate tests.

## PHASE 16 — Production Hardening

Objective: Prepare the application for real users.

Tasks:

- Complete security review.
- Complete permission review.
- Test GitHub integrations.
- Test background jobs.
- Test failure recovery.
- Test database backups.
- Optimize database queries.
- Optimize frontend loading.
- Optimize 3D rendering.
- Implement monitoring.
- Implement error tracking.
- Implement CI/CD.
- Verify deployment.
- Document operations.

Acceptance:

- No known critical security vulnerabilities.
- Automated tests pass.
- Production configuration is documented.
- Deployment is reproducible.
- Backup and recovery procedures are tested.

---

# 24. API ARCHITECTURE

Use REST APIs with versioning.

Base path:

`/api/v1`

Suggested endpoints:

## Authentication

```http
POST /api/v1/auth/login
POST /api/v1/auth/logout
GET  /api/v1/auth/me
```

## GitHub

```http
GET  /api/v1/github/connect
GET  /api/v1/github/callback
GET  /api/v1/github/repositories
POST /api/v1/github/disconnect
```

## Projects

```http
GET    /api/v1/projects
POST   /api/v1/projects/import
GET    /api/v1/projects/{id}
DELETE /api/v1/projects/{id}
POST   /api/v1/projects/{id}/analyze
GET    /api/v1/projects/{id}/analysis-status
```

## Features

```http
GET /api/v1/projects/{id}/features
GET /api/v1/projects/{id}/features/{featureId}
```

## Personas

```http
GET /api/v1/projects/{id}/personas
GET /api/v1/projects/{id}/personas/{personaId}
```

## Use cases

```http
GET /api/v1/projects/{id}/use-cases
GET /api/v1/projects/{id}/use-cases/{useCaseId}
```

## Architecture

```http
GET /api/v1/projects/{id}/architecture
GET /api/v1/projects/{id}/architecture/components
GET /api/v1/projects/{id}/architecture/relationships
```

## Knowledge graph

```http
GET /api/v1/projects/{id}/knowledge-graph
GET /api/v1/projects/{id}/knowledge-graph/nodes
GET /api/v1/projects/{id}/knowledge-graph/relationships
```

## Assistant

```http
POST /api/v1/projects/{id}/assistant/chat
GET  /api/v1/projects/{id}/assistant/conversations
```

## Timeline

```http
GET /api/v1/projects/{id}/timeline
GET /api/v1/projects/{id}/releases
```

## Analytics

```http
GET /api/v1/projects/{id}/analytics
```

## Demos

```http
GET  /api/v1/projects/{id}/demos
POST /api/v1/projects/{id}/demos
GET  /api/v1/demos/{demoId}
```

## Publishing

```http
POST /api/v1/projects/{id}/publish
GET  /api/v1/public/projects/{slug}
```

Use Server-Sent Events for long-running analysis progress.

Document APIs using OpenAPI/Swagger.

Implement consistent pagination, validation, error responses, and authorization.

---

# 25. TESTING STRATEGY

Testing must happen continuously.

## Backend

- Unit tests.
- Service tests.
- Repository tests.
- Controller tests.
- Security tests.
- Integration tests.
- GitHub API tests.
- AI response validation tests.

Use JUnit 5, Mockito, and Spring Boot Test.

Use Testcontainers where practical for PostgreSQL and Redis integration tests.

## Frontend

- Component tests.
- Interaction tests.
- API integration tests.
- Accessibility tests.
- Visual regression tests.
- End-to-end tests.

Use suitable React testing tools and Playwright.

## Critical end-to-end journey

1. User signs in.
2. User connects GitHub.
3. User imports a repository.
4. System retrieves repository files.
5. System analyzes the repository.
6. Project intelligence is generated.
7. User explores features.
8. User explores personas.
9. User explores use cases.
10. User explores architecture.
11. User opens Project Universe.
12. User asks the AI assistant a question.
13. User publishes a showcase.
14. External visitor explores the showcase.

This complete journey must work with actual backend data.

---

# 26. DEPLOYMENT AND INFRASTRUCTURE

## Development environment

Use Docker Compose for:

- PostgreSQL.
- Redis.
- Backend.
- Optional supporting services.

Frontend may run locally during development.

## Production environment

Keep the infrastructure portable.

Requirements:

- Environment-specific configuration.
- Secure secrets.
- Database backups.
- Background job processing.
- Logging.
- Monitoring.
- Error tracking.
- CI/CD.
- Health checks.
- Database migrations.
- HTTPS.
- Rate limiting.

## CI/CD

Use GitHub Actions.

Pipeline:

1. Checkout source.
2. Set up Java.
3. Set up Node.js.
4. Install dependencies.
5. Run backend tests.
6. Run frontend tests.
7. Run static analysis.
8. Run type checking.
9. Build backend.
10. Build frontend.
11. Build Docker images.
12. Deploy after required checks pass.

Do not automatically deploy unverified changes to production.

---

# 27. PERFORMANCE REQUIREMENTS

The platform must remain responsive.

Priorities:

- Efficient repository indexing.
- Incremental analysis.
- Background AI processing.
- Database indexing.
- Caching.
- Paginated APIs.
- Lazy-loaded visualizations.
- Optimized 3D scenes.
- Efficient graph rendering.
- Request timeouts.
- Retry strategies.
- Resource limits.

Large repositories must not block normal application requests.

Do not load entire repositories into LLM context.

Use retrieval, chunking, and relevant context selection.

---

# 28. DEFINITION OF DONE

A feature is not complete simply because its interface renders.

Every feature must have:

1. Working implementation.
2. Real data integration where applicable.
3. Input validation.
4. Error handling.
5. Loading states.
6. Empty states.
7. Authorization checks.
8. Appropriate tests.
9. Documentation.
10. Verified functionality.

Never create decorative buttons that do nothing.

Never use hardcoded data as a substitute for core functionality.

Hardcoded fixtures are permitted in automated tests and clearly labeled development demonstrations.

---

# 29. AUTONOMOUS DEVELOPMENT INSTRUCTIONS FOR ASTRA

You are the lead software architect, senior full-stack engineer, AI engineer, UI/UX designer, database engineer, and QA engineer responsible for PROJECT UNIVERSE.

Your responsibility is to build the actual application described in this document.

## 29.1 Mandatory technology decisions

The primary backend MUST use:

- Java 25 LTS.
- Spring Boot 4.x.
- Maven.
- Spring Security.
- Spring Data JPA.
- PostgreSQL.
- Redis.
- Flyway.
- Spring AI where compatible.

The frontend MUST use:

- Next.js.
- React.
- TypeScript.
- Tailwind CSS.
- Framer Motion.
- Three.js / React Three Fiber.
- React Flow.

Node.js is permitted for frontend tooling.

Do not introduce Node.js as the primary backend.

## 29.2 Development principles

1. Inspect before modifying.
2. Preserve useful existing code.
3. Work phase by phase.
4. Implement actual functionality.
5. Use modular architecture.
6. Follow security best practices.
7. Write tests continuously.
8. Run tests after meaningful changes.
9. Fix errors before proceeding.
10. Maintain documentation.
11. Avoid unnecessary dependencies.
12. Avoid premature microservices.
13. Avoid premature infrastructure complexity.
14. Make reasonable engineering decisions independently.
15. Do not invent completed functionality.
16. Do not skip acceptance criteria.

## 29.3 Autonomy

Proceed independently whenever possible.

Ask the owner only when:

- Credentials are required.
- External authorization is required.
- A paid service must be activated.
- An irreversible action is necessary.
- A major product decision cannot reasonably be inferred.

If credentials are unavailable, implement the integration structure and document what is required.

Do not stop the entire project because one integration is blocked.

Continue with independent tasks.

## 29.4 Progress documentation

Maintain these files:

```text
PROJECT_SPEC.md
ARCHITECTURE.md
IMPLEMENTATION_PLAN.md
PROGRESS.md
CHANGELOG.md
TESTING.md
API.md
DATABASE.md
DEPLOYMENT.md
SECURITY.md
```

Update PROGRESS.md after every completed milestone.

Track:

- Completed work.
- Work in progress.
- Blocked work.
- Tests passed.
- Tests failed.
- Known bugs.
- Remaining tasks.
- Architectural decisions.

## 29.5 Git workflow

Use descriptive commits.

Example:

```text
feat(auth): implement secure authentication
feat(github): implement repository import
feat(analysis): implement source indexing
feat(ai): implement feature discovery
feat(universe): implement interactive 3D visualization
fix(api): correct repository authorization
test(projects): add project service tests
```

Do not commit credentials, secrets, private keys, or sensitive repository contents.

## 29.6 Reporting

After each phase, report:

- What was implemented.
- Important files created or changed.
- Architectural decisions.
- Tests executed.
- Test results.
- Known issues.
- Remaining tasks.
- Next implementation phase.

Never report a test as passed unless it actually ran successfully.

Never report deployment as successful unless it was verified.

## 29.7 FIRST ACTION

Start immediately with PHASE 0.

Inspect the working environment and existing project.

Create the initial documentation.

Determine the installed Java, Maven, Node.js, Docker, and Git versions.

Prepare the project structure.

Then proceed through the implementation phases sequentially.

Do not stop after generating another development plan.

Begin building the application.

---

# 30. FINAL ACCEPTANCE CRITERIA

PROJECT UNIVERSE is considered ready for its first production release when:

- [ ] Users can authenticate.
- [ ] Users can connect GitHub.
- [ ] Users can import repositories.
- [ ] Public and authorized private repositories work.
- [ ] Repository indexing works.
- [ ] Source code analysis works.
- [ ] AI project intelligence works.
- [ ] Features are extracted and displayed.
- [ ] Personas are generated.
- [ ] Use cases are generated.
- [ ] Architecture is visualized.
- [ ] Knowledge graph is functional.
- [ ] Project Universe renders actual project information.
- [ ] AI Assistant answers repository-specific questions.
- [ ] Source references are available.
- [ ] Project timeline works.
- [ ] Analytics use real available data.
- [ ] Guided demonstrations work.
- [ ] Public project showcases work.
- [ ] Private information remains protected.
- [ ] Automated tests pass.
- [ ] Security requirements are satisfied.
- [ ] Production deployment is verified.

---

# FINAL PRODUCT GOAL

A user should be able to connect a GitHub repository and transform it into a complete, interactive, intelligent project experience.

Someone visiting that project should be able to:

- Understand what the software does.
- Explore its functionality.
- Discover its users.
- Follow its use cases.
- Understand its architecture.
- Navigate its dependencies.
- Ask questions about its implementation.
- Experience guided demonstrations.
- Explore its development history.

The experience should feel like entering a futuristic digital universe built around the actual software.

**The ultimate objective is to transform software from something people merely read about into something they can visually explore, understand, and experience.**

Build PROJECT UNIVERSE as a cohesive, reliable, production-ready application. 
