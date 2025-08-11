Rideshare demo for Halen by Essa Shomali

React Vite template

// SETUP //

After you git clone this repository into a local directory

1. In the .env file, replace the Postgresql database credentials with your local setup (empty database):
	DB_HOST=
	DB_PORT=
	DB_NAME=
	DB_USER=
	DB_PASSWORD=

2. Execute "npm install" at the root directory of the filesystem

3. Execute "npm run db:migrate" to set up the database tables

4. Execute "npm run dev" to run the program locally


// API route list with sample requests/responses //

1. Register User - POST /api/auth/register
	Request:
	{
	  "email": "eshomali@gmail.com",
	  "password": "Password!",
	  "name": "Essa Shomali",
	  "role": "rider"
	}
	Response:
	{
	  "message": "User registered successfully",
	  "user": {
		"id": 1,
		"email": "eshomali@gmail.com",
		"name": "Essa Shomali",
		"role": "rider"
	  }
	}

2. Login - POST /api/auth/login
	Request:
	{
	  "email": "eshomali@gmail.com",
	  "password": "Password!"
	}
	Response:
	{
	  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiZW1haWwiOiJqb2huLmRvZUBleGFtcGxlLmNvbSIsInJvbGUiOiJyaWRlciIsImlhdCI6MTcwNDExNTIwMCwiZXhwIjoxNzA0NzIwMDAwfQ.abc123",
	  "user": {
		"id": 1,
		"email": "eshomali@gmail.com",
		"name": "Essa Shomali",
		"role": "rider"
	  }
	}

List of the rest of the API routes:
- POST /api/rides
- GET /api/rides/:id
- PATCH /api/rides/:id/accept
- PATCH /api/rides/:id/start
- PATCH /api/rides/:id/complete
- PATCH /api/rides/:id/cancel
- POST /api/rides/:id/locations
- GET /api/rides/:id/locations


// Description of design decisions //

Architecture: MVC + Microservices
	- The Architecture consists of Controllers -> Microservices -> Database
	- Each service is responsible for a single task
	- Easily testable and maintainable
	- Easy to scale

Database: Postgresql
	- Mature, robust, stable environment
	- Strong online community for support
	- Complex queries, indexing, and schema for scaling
	
Auth: JWT + Roles
	- JWT uses stateless authentication
	- Easily scalable and self-contained
	- Easily manageable auth roles: rider, driver, (admin, etc.)
	
Validation: Zod
	- Easier runtime and API error catching

Location and ETA Calculation:
	- Separate tables for locations
	- Simple ETA calculation using the standard Haversine formula for distance, then avg speed and ETA follows
	
	
// Notes on scalability or trade-offs //

If I need to scale this app:
- I would first allocate proper hardware resources for the server such as faster CPU and more Memory (cloud based)
- I would also increase the connection pool by upgrading to a larger database instance
- Tools such as Redis for better caching and TimescaleDB can increase the performance if more users are active 
- I would add Async processing and better caching to handle
- Code and API response performance optimizations would be critcal