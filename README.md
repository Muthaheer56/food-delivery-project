# SmartFood Delivery Web Application

A full-stack food delivery application with a smart meal recommendation system and food planner.

## Tech Stack
- **Frontend**: HTML5, CSS3, JavaScript (ES6)
- **Backend**: Java (Spring Boot)
- **Database**: MySQL (configured for SQL Workbench)

## Features
1. **Restaurant Browsing**: View a list of available restaurants and their cuisines.
2. **Food Search**: Search for specific food items or restaurants.
3. **Smart Meal Recommendation**:
   - Filter by **Mood** (Happy, Stressed, Energetic, etc.)
   - Filter by **Nutritional Goals** (Max Calories, Min Protein)
4. **Smart Food Planner**: Plan your meals (Breakfast, Lunch, Dinner) for specific dates and save them locally.

## Project Structure
- `backend/`: Spring Boot application files.
- `frontend/`: Web interface (HTML, CSS, JS).
- `database/`: SQL schema script.

## Setup Instructions

### 1. Database Setup
1. Open **MySQL Workbench**.
2. Run the script in `database/schema.sql` to create the database and seed initial data.
3. Ensure your MySQL server is running on `localhost:3306`.

### 2. Backend Setup
1. Navigate to the `backend/` folder.
2. Update `src/main/resources/application.properties` with your MySQL username and password.
3. Run the application:
   ```bash
   mvn spring-boot:run
   ```
   The server will start on `http://localhost:8080`.

### 3. Frontend Setup
1. Open `frontend/index.html` in any web browser.
2. Ensure the backend is running so the frontend can fetch data from the API.

## API Endpoints
- `GET /api/restaurants`: Get all restaurants.
- `GET /api/restaurants/search?query=...`: Search restaurants.
- `GET /api/recommendations/mood?mood=...`: Get food by mood.
- `GET /api/recommendations/calories?maxCalories=...`: Get food by calorie limit.
- `GET /api/recommendations/protein?minProtein=...`: Get food by protein requirement.
