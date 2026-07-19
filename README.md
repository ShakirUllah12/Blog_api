# Blog API

A robust, production-ready RESTful API for a blogging platform built using Node.js, Express, and MongoDB. It features user authentication (JWT), role-based access control, post management with category/author filtering, and nested commenting systems.

## Features

- **User Authentication**: Secure signup and login using `bcryptjs` for password hashing and `jsonwebtoken` for stateless token-based authorization.
- **Role-Based Authorization**: Differentiates between standard `user` and `admin` roles to protect admin-specific workflows.
- **Blog Post Management**:
  - Full CRUD capabilities (create, read, update, delete).
  - Advanced query filters for case-insensitive search (`keyword`), exact `category` match, and `author` ID filter.
  - Pagination (`page`, `limit`) and sorting (`createdAt`, `views`).
  - Automatic incrementation of views on post retrieval.
- **Nested Comments**: Users can view all comments under specific posts, add new comments, and delete comments they own (or if they have an admin role).
- **Production Security & Optimizations**:
  - `helmet` for HTTP header security.
  - `cors` for cross-origin request configuration.
  - `express-rate-limit` to prevent brute-force attacks (limit 100 requests per 10 minutes).
  - `express-mongo-sanitize` to prevent NoSQL query injection.
  - `xss-clean` to sanitize user inputs from malicious scripts.
  - `compression` to optimize server response size.
  - Centralized error handling middleware.

---

## Tech Stack

- **Runtime Environment**: Node.js
- **Web Framework**: Express.js
- **Database**: MongoDB (Object Data Modeling via Mongoose)
- **Authentication**: JWT (JSON Web Tokens)
- **Hashing**: bcryptjs
- **Validation**: express-validator

---

## Folder Structure

```text
blog-api/
├── config/
│   └── db.js                 # MongoDB database connection
├── controllers/
│   ├── authController.js     # User registration, login, profile retrieval
│   ├── commentController.js  # Comment creation, fetching, and deletion
│   └── postController.js     # Post creation, retrieval, updates, and deletion
├── middleware/
│   ├── adminMiddleware.js    # Checks for admin role privileges
│   ├── authMiddleware.js     # Checks and verifies JWT bearer tokens
│   └── errorMiddleware.js    # Centralized API error formatter
├── models/
│   ├── Comment.js            # Comment database schema
│   ├── Post.js               # Blog post database schema
│   └── User.js               # User account database schema
├── routes/
│   ├── authRoutes.js         # /api/auth/* endpoints
│   ├── commentRoutes.js      # /api/posts/:postId/comments and /api/comments/*
│   └── postRoutes.js         # /api/posts/* endpoints
├── utils/
│   └── generateToken.js      # Signed JWT generator utility
├── .env                      # Application environment variables (git-ignored)
├── .gitignore                # Files excluded from version control
├── package.json              # App manifest and npm scripts
└── server.js                 # App initialization and middleware pipeline
```

---

## Setup Instructions

### 1. Prerequisites
Ensure you have [Node.js](https://nodejs.org/) (v16+) and [MongoDB](https://www.mongodb.com/) installed and running locally, or access to a MongoDB Atlas cluster.

### 2. Installation
Clone the repository and install the dependencies:
```bash
npm install
```

### 3. Environment Configuration
Create a `.env` file in the project root directory and add the following variables:
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_signature_secret
JWT_EXPIRE=30d
```

### 4. Running the Server
To run in development mode (with hot-reloading via nodemon):
```bash
npm run dev
```

To run in production mode:
```bash
npm start
```

---

## API Documentation

### System Routes
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Returns server health status and timestamp |

### Authentication Routes
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new user and retrieve a JWT |
| `POST` | `/api/auth/login` | Public | Authenticate a user and retrieve a JWT |
| `GET` | `/api/auth/me` | Private | Retrieve logged-in user profile details |

### Blog Post Routes
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/posts` | Public | Get all published posts (with filters & pagination) |
| `GET` | `/api/posts/categories` | Public | Get a list of all distinct post categories |
| `GET` | `/api/posts/:id` | Public | Get a single post by ID (increments view count) |
| `POST` | `/api/posts` | Private | Create a new blog post |
| `PUT` | `/api/posts/:id` | Private | Update a post by ID (Author or Admin only) |
| `DELETE` | `/api/posts/:id` | Private | Delete a post by ID (Author or Admin only) |

### Comment Routes
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/posts/:postId/comments` | Public | Get all comments belonging to a specific post |
| `POST` | `/api/posts/:postId/comments`| Private | Write a new comment on a specific post |
| `DELETE` | `/api/comments/:id` | Private | Delete a comment (Comment owner or Admin only) |

---

## Payload Examples

### 1. User Registration (`POST /api/auth/register`)
**Request Body**:
```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "password": "securepassword123",
  "bio": "Writer and technology enthusiast."
}
```

**Response (201 Created)**:
```json
{
  "success": true,
  "data": {
    "_id": "60c72b2f9b1d8a23d4e8c111",
    "name": "Jane Doe",
    "email": "jane@example.com",
    "role": "user",
    "bio": "Writer and technology enthusiast.",
    "createdAt": "2026-07-18T18:00:00.000Z",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### 2. User Login (`POST /api/auth/login`)
**Request Body**:
```json
{
  "email": "jane@example.com",
  "password": "securepassword123"
}
```

**Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "_id": "60c72b2f9b1d8a23d4e8c111",
    "name": "Jane Doe",
    "email": "jane@example.com",
    "role": "user",
    "bio": "Writer and technology enthusiast.",
    "createdAt": "2026-07-18T18:00:00.000Z",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### 3. Create a Post (`POST /api/posts`)
**Headers**:
`Authorization: Bearer <JWT_TOKEN>`

**Request Body**:
```json
{
  "title": "Introduction to Node.js & Express",
  "content": "Node.js is an open-source, cross-platform JavaScript runtime environment...",
  "category": "Technology",
  "tags": ["nodejs", "express", "backend"],
  "coverImage": "https://example.com/node-cover.jpg"
}
```

**Response (201 Created)**:
```json
{
  "success": true,
  "data": {
    "_id": "60c72b2f9b1d8a23d4e8c222",
    "title": "Introduction to Node.js & Express",
    "content": "Node.js is an open-source, cross-platform JavaScript runtime environment...",
    "category": "Technology",
    "tags": ["nodejs", "express", "backend"],
    "coverImage": "https://example.com/node-cover.jpg",
    "author": "60c72b2f9b1d8a23d4e8c111",
    "views": 0,
    "published": true,
    "createdAt": "2026-07-18T18:15:00.000Z",
    "updatedAt": "2026-07-18T18:15:00.000Z"
  }
}
```

### 4. Create a Comment (`POST /api/posts/:postId/comments`)
**Headers**:
`Authorization: Bearer <JWT_TOKEN>`

**Request Body**:
```json
{
  "text": "Great article! Very helpful for setting up Express."
}
```

**Response (201 Created)**:
```json
{
  "success": true,
  "data": {
    "_id": "60c72b2f9b1d8a23d4e8c333",
    "post": "60c72b2f9b1d8a23d4e8c222",
    "user": "60c72b2f9b1d8a23d4e8c111",
    "text": "Great article! Very helpful for setting up Express.",
    "createdAt": "2026-07-18T18:20:00.000Z"
  }
}
```

---

## Testing with Postman

1. **Authentication**:
   - Call the `POST /api/auth/register` or `POST /api/auth/login` endpoint first.
   - Copy the JWT token returned in `data.token`.
2. **Authorized Requests**:
   - In Postman, select the **Auth** tab for requests that require authentication.
   - Choose **Bearer Token** from the dropdown menu and paste the copied token.
3. **Query Filters (GET /api/posts)**:
   - Add parameters to search: `?keyword=node&category=Technology&sort=views&limit=5`.
"# Blog_api" 
