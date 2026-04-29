# FSC NGO Portal V3

A complete modern NGO management system built with React (Vite) + Node.js (Express) + MySQL.

## Features

- **Public Website**: Home, Articles, Programs, Events, Gallery, Contact
- **User Authentication**: Register, Login, JWT-based authentication
- **User Roles**: Admin, Editor, User with role-based access control
- **Admin Dashboard**: Manage users, content, view analytics
- **Content Management**: CRUD for articles, programs, events, gallery
- **Social Features**: Likes, comments, shares
- **Donation System**: Online donations with multiple payment methods
- **Analytics Dashboard**: Stats, charts, recent activity
- **Dark Mode**: Toggle dark/light theme
- **Responsive Design**: Mobile-friendly UI

## Tech Stack

### Frontend
- React 18 with Vite
- React Router DOM v6
- Axios for API calls
- Bootstrap 5 for styling
- Bootstrap Icons

### Backend
- Node.js with Express
- MySQL with mysql2
- JWT authentication
- bcryptjs for password hashing
- Multer for file uploads
- Express-validator for validation

## Installation

### Prerequisites
- Node.js (v16+)
- MySQL (v5.7+)
- XAMPP or WAMP for local development

### Database Setup

1. Open MySQL (via XAMPP/WAMP or command line)
2. Import the schema file:

```bash
mysql -u root -p < database/schema.sql
```

Or via phpMyAdmin:
- Create a database named `fsc_ngo_portal_v3`
- Import `database/schema.sql`

### Backend Setup

```bash
cd backend
npm install
npm run dev
```

The server will run on `http://localhost:5000`

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The app will run on `http://localhost:3000`

## Default Admin Login

```
Email: admin@fscngo.org
Password: admin123
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update profile
- `PUT /api/auth/change-password` - Change password

### Users (Admin only)
- `GET /api/users` - List all users
- `POST /api/users` - Create user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

### Articles
- `GET /api/articles` - List articles
- `POST /api/articles` - Create article (Editor/Admin)
- `GET /api/articles/:id` - Get article
- `PUT /api/articles/:id` - Update article
- `DELETE /api/articles/:id` - Delete article

### Programs
- `GET /api/programs` - List programs
- `POST /api/programs` - Create program
- `GET /api/programs/:id` - Get program
- `PUT /api/programs/:id` - Update program
- `DELETE /api/programs/:id` - Delete program

### Events
- `GET /api/events` - List events
- `POST /api/events` - Create event
- `GET /api/events/:id` - Get event
- `POST /api/events/:id/register` - Register for event

### Donations
- `POST /api/donations` - Make donation
- `GET /api/donations` - List donations (Admin)
- `GET /api/donations/my-donations` - User's donations

### Comments & Likes
- `POST /api/comments` - Add comment
- `POST /api/comments/like` - Toggle like
- `GET /api/comments/my-likes` - User's likes

### Analytics (Admin)
- `GET /api/analytics/dashboard` - Dashboard stats
- `GET /api/analytics/charts` - Chart data

### Public
- `GET /api/public/home` - Home page data
- `GET /api/public/search` - Search content
- `GET /api/public/settings` - Site settings
- `POST /api/public/contact` - Contact form

## Project Structure

```
FSC_NGO_PORTAL_V3/
├── backend/
│   ├── config/
│   │   └── database.js
│   ├── controllers/
│   ├── middleware/
│   │   ├── auth.js
│   │   ├── upload.js
│   │   └── validate.js
│   ├── models/
│   ├── routes/
│   ├── uploads/
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
├── database/
│   └── schema.sql
└── README.md
```

## User Roles

### Admin
- Full access to all features
- Manage users
- Manage all content
- View analytics

### Editor
- Create and edit articles, programs, events
- Upload images
- Cannot manage users

### User
- Register and login
- Like and comment
- Make donations
- View personal dashboard

## Environment Variables

Create `.env` in backend directory:

```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=fsc_ngo_portal_v3
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=7d
NODE_ENV=development
```

## License

MIT License - Feel free to use for your NGO organization!

---

Built with ❤️ for NGOs worldwide
