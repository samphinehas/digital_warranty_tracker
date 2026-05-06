# Deploying Digital Warranty Tracker on Render

This app should be deployed as three Render resources:

1. Render Postgres database
2. Spring Boot backend as a Docker Web Service
3. React frontend as a Static Site

## 1. Push Your Code

Push this repository to GitHub, GitLab, or Bitbucket. Render deploys from a Git repo.

## 2. Create the Database

In Render Dashboard:

1. Click **New > Postgres**.
2. Name it something like `warranty-tracker-db`.
3. Choose the same region you will use for the backend.
4. Create the database.
5. Open the database **Connect** menu and copy:
   - Internal Host
   - Port
   - Database
   - User
   - Password

Build the JDBC URL like this:

```text
jdbc:postgresql://INTERNAL_HOST:5432/DATABASE
```

## 3. Create the Backend Web Service

In Render Dashboard:

1. Click **New > Web Service**.
2. Connect your repo.
3. Set **Root Directory** to `backend`.
4. Set **Language** to `Docker`.
5. Add these environment variables:

```text
SPRING_DATASOURCE_URL=jdbc:postgresql://INTERNAL_HOST:5432/DATABASE
SPRING_DATASOURCE_USERNAME=DATABASE_USER
SPRING_DATASOURCE_PASSWORD=DATABASE_PASSWORD
APP_JWT_SECRET=use-a-long-random-secret-here
APP_CORS_ALLOWED_ORIGINS=http://localhost:3000
APP_LOG_LEVEL=INFO
SPRING_SECURITY_LOG_LEVEL=WARN
```

6. Deploy the service.
7. Copy the backend URL, for example:

```text
https://warranty-tracker-api.onrender.com
```

## 4. Create the Frontend Static Site

In Render Dashboard:

1. Click **New > Static Site**.
2. Connect the same repo.
3. Set **Root Directory** to `frontend`.
4. Set **Build Command** to:

```text
npm ci && npm run build
```

5. Set **Publish Directory** to:

```text
build
```

6. Add this environment variable:

```text
REACT_APP_API_URL=https://YOUR-BACKEND-SERVICE.onrender.com
```

7. Add a rewrite rule for React Router:

```text
Source: /*
Destination: /index.html
Action: Rewrite
```

8. Deploy the static site.
9. Copy the frontend URL, for example:

```text
https://warranty-tracker.onrender.com
```

## 5. Update Backend CORS

Go back to the backend Web Service environment variables and update:

```text
APP_CORS_ALLOWED_ORIGINS=https://YOUR-FRONTEND-SITE.onrender.com
```

For local + production access, use a comma-separated value:

```text
APP_CORS_ALLOWED_ORIGINS=http://localhost:3000,https://YOUR-FRONTEND-SITE.onrender.com
```

Save and redeploy the backend.

## Notes

- Render static sites do not use the local `package.json` proxy, so `REACT_APP_API_URL` is required.
- The backend Dockerfile builds the Spring Boot app with Maven inside Render, so Maven does not need to be installed on your laptop.
- Uploaded invoice files are stored on the backend container filesystem. On Render free/starter services, that filesystem is ephemeral unless you attach a persistent disk or move uploads to object storage.
