# Project Universe

Open [the workspace](http://127.0.0.1:3000) after starting both services. Guest mode opens a labeled example. Select **Import project**, register with an email and a password of at least ten characters, and paste a GitHub repository URL. Public repositories work without a GitHub App. Select **Sync** to update a snapshot and **Settings** to export or remove projects.

## Run locally

Use JDK 25, Maven 3.9 and Node 22. In PowerShell from the repository root, use the workspace JDK when available.

```powershell
if (Test-Path .tools/jdk-25.0.5.1) { $env:JAVA_HOME = (Resolve-Path .tools/jdk-25.0.5.1).Path }
mvn -f backend/pom.xml clean package
& "$env:JAVA_HOME/bin/java.exe" -jar backend/target/universe-0.1.0.jar
```

In another terminal from the repository root run

```powershell
Set-Location frontend
npm ci
npm run build
node node_modules/next/dist/bin/next start -H 127.0.0.1
```

Use **Projects** to compare indexed repositories. In **Settings** assign a collection to the selected repository. **Analytics** includes dependency details, review indicators and recommendations. **Publishing** previews the selected public content and generates a card embed. Existing imports from the first preview require one sync to record their GitHub repository ID before publishing or reading private reports.

Local mode runs on loopback with an H2 file in the launch directory's data folder and in-memory sessions. Stop existing listeners before restarting. For development, substitute `npm run dev` for the frontend build and start commands.

See [deployment](DEPLOYMENT.md) for Postgres, Redis, GitHub App and optional Spring AI configuration. Review [progress](PROGRESS.md) and [security](SECURITY.md) before hosting. The [master plan](PROJECT_UNIVERSE_MASTER_PLAN.MD) remains the product specification.
