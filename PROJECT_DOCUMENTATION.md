# FSC NGO Portal V3 - Project Documentation

## 1. Introduction

FSC NGO Portal V3 is a comprehensive, modern web-based platform designed to streamline the operations of non-governmental organizations (NGOs). This full-stack solution provides an integrated system for content management, user authentication, fundraising, and community engagement, all within a responsive and accessible interface.

### Purpose and Objectives

The primary objective of this system is to digitize and automate NGO operations, enabling organizations to focus on their core mission rather than administrative overhead. The platform serves dual purposes: it functions as a public-facing website for donor engagement and volunteer recruitment, while simultaneously providing a robust administrative dashboard for internal team management.

The system enables NGOs to publish articles, programs, and events to raise awareness about their initiatives. It facilitates online donations through multiple payment channels, tracks donor contributions, and generates analytics for strategic planning. The platform also supports role-based access control, ensuring that sensitive operations are restricted to authorized personnel while allowing volunteers and general users to participate in community activities.

### Scope of the System

This project encompasses a complete web application stack comprising a frontend client interface, backend API services, and database infrastructure. The frontend delivers a seamless user experience across devices, while the backend manages business logic, authentication, and data persistence. The scope includes public website functionality, user authentication and authorization, content management systems, donation processing, real-time chat capabilities, SMS notifications, and administrative analytics.

The system supports multi-tenancy through role-based access, distinguishing between administrators, editors, and regular users. Each role carries specific privileges and access levels, ensuring proper separation of duties and security of sensitive operations.

---

## 2. System Overview

### 2.1 Architecture

The system follows a client-server architecture pattern built on modern web technologies. The frontend utilizes React with Vite as the build tool, providing fast development and optimized production builds. The backend operates on Node.js with the Express framework, exposing RESTful API endpoints for client consumption. Data persistence is achieved through MySQL, a relational database management system well-suited for structured data storage.

The architecture separates concerns between presentation, business logic, and data layers. The frontend handles user interface rendering and user interaction, transmitting requests to the backend API. The backend processes these requests, applies business rules, interacts with the database, and returns appropriate responses. This separation enables maintainability, scalability, and independent evolution of each layer.

Communication between client and server occurs over HTTP/HTTPS protocols, with JSON as the data interchange format. Real-time features such as chat utilize WebSocket connections through the Socket.io library, enabling bidirectional event-driven communication.

### 2.2 High-Level Components

The system comprises four major components working in concert to deliver functionality:

The **Frontend Application** provides the user interface for all system interactions. It includes public pages for website visitors, authenticated user dashboards, and administrative panels for content and user management. The frontend communicates with backend services through RESTful API calls and manages local state for responsive user experiences.

The **Backend API** handles all server-side operations including authentication, authorization, data validation, business logic processing, and database interactions. It exposes endpoints for client access and integrates with external services such as SMS gateways and email servers.

The **Database Layer** manages persistent data storage for all system entities including users, articles, programs, events, donations, and communications. It maintains data integrity through relationships and constraints while enabling efficient querying for application features.

The **External Services Integration** extends system functionality through third-party integrations. The system currently supports SMS notifications through gateway services and email communications through SMTP configuration.

---

## 3. Technology Stack

### 3.1 Frontend Technologies

The frontend is built using React 18, a component-based JavaScript library for building user interfaces. React's virtual DOM ensures efficient rendering and optimal performance, while its component architecture promotes code reusability and maintainability. The application is scaffolded with Vite, a next-generation build tool that offers instant server start and lightning-fast hot module replacement during development.

React Router DOM v6 handles client-side routing, enabling navigation between different views without page reloads. This SPA (Single Page Application) approach provides a smooth, app-like user experience with lazy loading of components for improved performance.

Axios serves as the HTTP client for API communication, providing interceptors for request/response transformation, automatic JSON parsing, and error handling. It supports concurrent requests and cancellation, making it suitable for complex interaction patterns.

The UI is styled with Bootstrap 5, providing a comprehensive component library for responsive design. Bootstrap Icons supplement the framework with scalable vector icons, enhancing visual communication throughout the interface.

### 3.2 Backend Technologies

The backend runs on Node.js, a JavaScript runtime built on Chrome's V8 engine, enabling server-side execution of JavaScript. Node.js's event-driven, non-blocking I/O model ensures scalability and performance for I/O-intensive operations.

Express.js provides the web application framework, simplifying route handling, middleware composition, and API endpoint definition. Its minimalist approach allows flexibility while providing essential features for web application development.

MySQL with the mysql2 driver manages data persistence, offering reliable transactional support, referential integrity through foreign keys, and efficient query execution. The relational model suits the structured nature of NGO data including user records, content, and transaction histories.

JSON Web Tokens (JWT) implement stateless authentication, enabling secure API access without server-side session storage. Tokens are signed with secret keys and validated on each request, ensuring security while supporting horizontal scaling.

### 3.3 Supporting Technologies

Socket.io enables real-time bidirectional communication for chat functionality. It automatically handles WebSocket fallbacks and provides rooms and namespaces for organized communication channels.

The bcrypt library handles password hashing with salt rounds, ensuring secure password storage that resists rainbow table and brute force attacks.

The dotenv library manages environment variables, keeping sensitive configuration separate from code and enabling different configurations across environments.

---

## 4. Module Description

### 4.1 Authentication Module

The authentication module handles user registration, login, and session management. Users create accounts by providing required information including name, email, and password. Passwords are hashed using bcrypt before storage, ensuring secure credential handling.

Upon login, the system validates credentials and issues a JWT containing user information and role. This token is included in subsequent API requests for authorization. The token has an expiration duration configured in the environment, requiring re-authentication for continued access.

The module supports role-based access control with three distinct roles: Administrator, Editor, and User. Administrators have full system access including user management and analytics. Editors can create and modify content but cannot manage users. Regular users can view content, make donations, and participate in community features.

Password reset functionality allows users to recover access through email-based verification. Users initiate reset requests, receive email with reset tokens, and submit new passwords after verification.

### 4.2 Content Management Module

The content management module enables CRUD (Create, Read, Update, Delete) operations for articles, programs, and events. Content authors and editors can create new content through administrative interfaces, specifying titles, descriptions, media attachments, and metadata.

Articles support rich text content for blog posts, news updates, and stories. They can be categorized, tagged, and scheduled for future publication. The system tracks creation and modification timestamps and authorship.

Programs represent ongoing initiatives or campaigns, including descriptions, goals, and progress indicators. They can link to related events and donations, providing comprehensive initiative tracking.

Events represent time-bound activities including fundraisers, volunteer gatherings, and awareness campaigns. Event details include dates, locations, and registration capabilities. The system can generate attendee lists and handle registrations.

All content types support likes and comments, enabling community engagement. Users can like content to show appreciation and leave comments for discussion. Content authors can moderate comments through the administrative interface.

### 4.3 Donation Module

The donation module handles financial contributions to the organization. Users can make one-time donations through the donation interface, selecting amounts and payment methods. The system records donation details including amount, donor information, payment status, and timestamps.

Donations are associated with user accounts when made by authenticated users, enabling donor profiles and contribution history tracking. Anonymous donations are also supported, recording contact information provided during the process.

The administrative interface provides donation management including listing, filtering, and export capabilities. Administrators can view donation totals, generate reports, and track fundraising progress toward goals.

### 4.4 User Management Module

The administrative user management interface enables administrators to view, create, modify, and disable user accounts. User listing supports filtering by role, status, and registration date. Administrative operations include role assignment and account suspension.

User profiles display individual information including registration date, donation history, and activity participation. Administrators can update user roles and reset passwords on behalf of users when necessary.

The system maintains audit trails for administrative actions, logging user modifications with timestamps and administrator identification.

### 4.5 Analytics Module

The analytics dashboard provides statistical insights into system usage and organizational performance. Key metrics include total users, active users, donation totals, and content engagement statistics.

Charts visualize data trends over time, showing donation patterns, user growth, and content popularity. The dashboard refreshes with recent activity, displaying latest registrations, donations, and content updates.

Export capabilities allow administrators to download data for external analysis in spreadsheet formats.

### 4.6 Communication Module

The chat functionality enables real-time communication between users. Socket.io powers instant messaging with message delivery confirmation and online status indicators. Chat history persists in the database, enabling conversation continuity.

The SMS notification service enables bulk messaging to user phone numbers. Administrators compose messages and select recipient groups through the administrative interface. The service integrates with SMS gateway APIs for delivery.

The email service handles transactional emails including registration confirmations, password resets, and donation receipts. Email templates provide consistent communication styling while maintaining personalization capabilities.

### 4.7 Gallery Module

The gallery module manages image and video media for the website. Administrative interfaces enable upload, organization, and metadata assignment. Media can be categorized and tagged for efficient retrieval.

Public gallery displays media in responsive grid layouts, supporting lightbox viewing for individual items. Media can be associated with specific content including articles, programs, and events.

---

## 5. Database Schema

### 5.1 Core Tables

The database schema organizes data into relational tables with appropriate relationships. The users table stores authentication credentials and profile information, with roles defined through the role enum. Password reset tokens are stored separately with expiration tracking.

The articles table stores campaign content with title, content, and publication status. Foreign keys reference category assignments and author users. Timestamps track creation and modification.

The programs table represents initiatives with goal tracking. Relationship fields enable linking to related events and articles.

The events table stores activity details including dates, times, and locations. Registration status and attendee limits can be configured.

The donations table tracks financial contributions with amount, payment method, and status. Foreign keys connect donations to donor users when applicable.

The chat_messages table persists conversation history with sender, recipient, and content fields. Timestamps ensure chronological ordering.

Categories enable content organization with parent-child hierarchies for flexible categorization structures.

### 5.2 Relationship Diagram

Tables connect through foreign key relationships enforcing referential integrity. Users own content through author fields, enabling attribution tracking. Donations associate with donor users for contribution history. Content can link to categories for organization.

Join queries assemble related data for API responses. The schema optimizes common query patterns while maintaining normalization principles for data integrity.

---

## 6. API Endpoints

### 6.1 Authentication Endpoints

_POST /api/auth/register_ creates new user accounts, accepting user information and returning authentication tokens.

_POST /api/auth/login_ validates credentials and returns JWT tokens for authenticated sessions.

_GET /api/auth/verify_ validates token validity for session persistence.

_POST /api/auth/password-reset_ initiates password reset processes through email verification.

### 6.2 Content Endpoints

_RESTful endpoints_ for articles, programs, and events follow consistent patterns. _GET_ endpoints list and retrieve content with filtering and pagination. _POST_ endpoints create new content with authorization. _PUT_ endpoints update existing content with ownership verification. _DELETE_ endpoints remove content with administrative access.

### 6.3 User Endpoints

Administrative user management endpoints require administrator privileges. _GET /api/users_ returns user listings with role filtering. _PUT /api/users/:id/role_ updates user roles. _PUT /api/users/:id/status_ toggles account status.

### 6.4 Donation Endpoints

_POST /api/donations_ processes new donations and returns transaction confirmations. _GET /api/donations_ lists donations with administrative access. _GET /api/donations/user/:userId_ retrieves individual donor contribution history.

### 6.5 Analytics Endpoints

_GET /api/analytics/dashboard_ returns summary statistics for administrative dashboards. _GET /api/analytics/activity_ returns recent activity logs with pagination.

---

## 7. User Interface

### 7.1 Public Pages

The public website provides information access without authentication. The home page introduces the organization with featured content and impact highlights. Article and program listings display content with category filtering and search capabilities. Individual content pages present detailed information with related content suggestions.

The gallery provides media browsing with lightbox viewing. The contact page enables general inquiries through contact form submission. Event calendars display upcoming activities with registration capabilities.

### 7.2 User Dashboard

Authenticated users access personalized dashboards showing their activity history. Donation history displays contribution records with receipts. Profile management enables information updates.

### 7.3 Administrative Interface

Administrative users access management interfaces for all content types. Content management provides CRUD operations with rich text editing. User management lists and manages user accounts. Donation management displays contribution analytics and details.

The analytics dashboard provides visual statistics and export capabilities.

---

## 8. Use Cases

### 8.1 Visitor Interactions

Website visitors browse public content without authentication. They read articles, view programs and events, explore the gallery, and contact the organization through inquiry forms. Visitors register to access additional features including donation capabilities and community participation.

### 8.2 Member Interactions

Registered members engage with content through likes and comments. They make donations through the integrated donation system. They manage their profiles and view contribution history.

### 8.3 Content Management

Content authors create and publish articles, programs, and events. They manage content through administrative interfaces, scheduling publication and updating as needed. They moderate user comments on their content.

### 8.4 Administrative Operations

Administrators manage user accounts including role assignments and status control. They monitor system analytics and export reports. They send bulk communications through SMS and email services. They manage platform settings and configurations.

---

## 9. Security Considerations

### 9.1 Authentication Security

Passwords are hashed using bcrypt with appropriate salt rounds before storage. Authentication tokens expire after configured durations, requiring re-authentication. Token refresh mechanisms enable extended sessions without credential re-entry.

### 9.2 Authorization Security

Role-based access control restricts administrative operations to authorized roles. API endpoints validate authorization before processing requests. Client-side interface elements hide unauthorized features.

### 9.3 Data Security

SQL injection prevention through parameterized queries protects database integrity. Input validation sanitizes user inputs before processing. HTTPS encryption protects data in transit.

---

## 10. System Requirements

### 10.1 Development Environment

Node.js version 18 or higher is required for backend execution. npm manages frontend and backend dependencies. MySQL version 8 or higher provides database services.

### 10.2 Production Environment

Production deployment requires secure server infrastructure with HTTPS certificates. Email service configuration enables transactional communications. SMS gateway accounts enable bulk messaging capabilities.

---

## 11. Installation and Setup

### 11.1 Database Setup

Execute schema scripts from the database directory to create the database structure. Configure database credentials in the backend environment file. Run seed scripts to populate initial data.

### 11.2 Backend Setup

Navigate to the backend directory and install dependencies. Configure environment variables including database credentials and JWT secrets. Start the server using npm start or node server.js.

### 11.3 Frontend Setup

Navigate to the frontend directory and install dependencies. Configure API endpoint references in service configurations. Start development server using npm run dev.

---

## 12. Future Enhancements

### 12.1 Planned Features

Future development may include volunteer management systems, enhanced reporting capabilities, multilingual support, and mobile applications.

### 12.2 Scalability Considerations

The architecture supports horizontal scaling through stateless authentication and session management. Caching strategies can improve performance under high load.

---

## 13. Conclusion

FSC NGO Portal V3 provides a comprehensive, modern platform for NGO management and engagement. Its full-stack architecture delivers secure, scalable, and maintainable solutions for organizational needs. The system successfully bridges public engagement with administrative efficiency, enabling NGOs to maximize their social impact through technology.

This documentation provides the foundation for understanding, deploying, and extending the platform. For technical support and additional information, refer to the project repository or contact the development team.