# Online Food Ordering System (CraveHub)

The *Online Food Ordering System* (CraveHub) is a full-stack web application. It features a robust Spring Boot backend and a responsive HTML/JS frontend.

## Features
- **UI/UX**: Premium "Glassmorphism" design with dark mode, animations, and responsive layout.
- **Authentication**: Secure registration and login for customers.
- **Menu Management**: Browse menu items with images and prices. search functionality.
- **Cart & Ordering**: Add items to cart, view cart, and place orders (checkout).
- **Order Tracking**: Visual timeline for order status (Confirmed -> Preparing -> On Way -> Delivered).
- **Profile Management**: Update customer details and password.
- **Admin Features**:
    - **Dashboard Analytics**: View total revenue, total orders, and customer count.
    - **Order Management**: Update order statuses (e.g., Preparing, Out for Delivery).
    - **Menu Management**: Add, edit, and delete menu items.

## Technologies
- **Backend**: Java, Spring Boot (Web, JPA, DevTools)
- **Database**: MySQL
- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Build Tool**: Maven

## Setup Instructions

### Prerequisites
- JDK 21 or later
- MySQL Server
- Maven

### Database Setup
1. Create a database named `cravehub` in MySQL.
   ```sql
   CREATE DATABASE cravehub;
   ```
2. Configure your database credentials in `Backend/src/main/resources/application.properties`:
   ```properties
   spring.datasource.username=your_username
   spring.datasource.password=your_password
   ```
   *Note: Default is root/root.*

### Running the Backend
1. Open the `Backend` folder in your IDE (IntelliJ IDEA, Eclipse, VS Code).
2. Run `FoodyApplication.java` (or renamed Application class) as a Java Application.
3. The server will start on `http://localhost:8080`.
   *The application will automatically seed initial data (Menu items and Admin user) on the first run.*

### Running the Frontend
1. Navigate to the `Frontend` folder.
2. Open `index.html` in any modern web browser.
   *(For best experience, use a local live server, e.g., Live Server extension in VS Code)*.

## Usage
- **Customer**: Register a new account or login to browse and order.
- **Admin**: Login to the admin interface (if implemented) or use API endpoints to manage the system.
