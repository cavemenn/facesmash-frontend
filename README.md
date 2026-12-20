# FaceSmash – Frontend

FaceSmash is a full-stack social media application that allows users to create posts, connect with other users, and interact with their friends.

This repository contains the frontend of FaceSmash, built using React and Vite. It communicates with the backend REST API to handle authentication, user management, friendships, posts, and administrative functions.

![alt text](<Screenshot From 2026-12-21 06-08-54.png>)

![alt text](<Screenshot From 2026-12-21 06-09-19.png>)

![alt text](<Screenshot From 2026-12-21 06-09-28.png>)

## 🚀 Live Application

**Live Website:** https://facesmash-frontend.vercel.app/

**Backend API:** https://facesmash-backend-production.up.railway.app/

**Frontend Repository:** https://github.com/cavemenn/facesmash-frontend

**Backend Repository:** https://github.com/cavemenn/facesmash-backend

## 🛠️ Technologies Used

- **React** – JavaScript library for building user interfaces.
- **Vite** – Frontend development and build tool.
- **JavaScript (ES6+)** – Application logic and functionality.
- **React Router** – Client-side navigation and routing.
- **CSS** – Styling and responsive user interface.
- **Fetch API** – Communicates with the backend REST API.
- **LocalStorage** – Stores the authentication access token.
- **Vercel** – Frontend deployment and hosting.

## ✨ Features

### Authentication
- User registration with username, email, and password.
- User login and logout.
- JWT access token storage using LocalStorage.
- Automatic authentication token attachment to API requests.
- Protected routes for authenticated users.
- Automatic logout when an unauthorized response (401) is received.

### Feed
- View posts from users.
- Create new posts with a title and content.
- Choose between Public and Friends-only post visibility.
- Edit existing posts.
- Delete posts.
- Display post authors and timestamps.

### Friends
- Browse registered users.
- Search for other users.
- Add other users as friends.
- View existing friendship relationships.
- Remove friends.

### Administration
- Dedicated administrator page.
- View and manage user accounts.
- Ban and unban users.
- Delete user accounts.
- Administrative actions are restricted to users with administrator privileges.

## 🔐 Authentication and API Integration

The frontend uses an authentication context (`AuthProvider`) to manage the user's authentication state.

After a successful login, the JWT access token returned by the backend is stored in the browser's LocalStorage.

An `apiFetch` helper function is used to communicate with the backend API.

It automatically:
- Attaches the JWT access token to the Authorization header.
- Sends JSON requests to the backend.
- Handles API responses and errors.
- Logs out the user when the backend returns an unauthorized (401) response.

Protected routes ensure that unauthenticated users are redirected to the login page.

## ⚙️ Environment Variables

Create a `.env` file in the project root directory.

```env
VITE_API_URL=https://facesmash-backend-production.up.railway.app/v1
```

For local backend development, you can use:

```env
VITE_API_URL=http://localhost:3000/v1
```

Vite exposes environment variables prefixed with `VITE_` to the frontend.

Do not store secret keys, database credentials, or Supabase service-role keys in frontend environment variables.

## 💻 Running Locally

### 1. Clone the repository

```bash
git clone https://github.com/cavemenn/facesmash-frontend.git
```

### 2. Navigate into the project

```bash
cd facesmash-frontend
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file and configure `VITE_API_URL` to point to your backend API.

### 5. Start the development server

```bash
npm run dev
```

The frontend will be available at:

```text
http://localhost:5173
```

### 6. Build for production

```bash
npm run build
```

## 🚀 Deployment

The frontend is deployed using **Vercel**.

Vercel hosts the React application and handles production builds.

The frontend communicates with the backend deployed on Railway, which handles authentication, business logic, and database operations.

## 🔒 Security Considerations

- Protected routes restrict access to authenticated users.
- JWT access tokens are attached to protected API requests.
- Authentication and authorization are verified by the backend.
- Administrative permissions are enforced by the backend.
- No database credentials or Supabase secret keys are exposed in the frontend.
- CORS is configured on the backend to allow requests from the frontend origin.
