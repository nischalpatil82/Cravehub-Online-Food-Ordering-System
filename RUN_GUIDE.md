# CraveHub - Online Food Ordering System

## Project Overview
CraveHub is a comprehensive food ordering platform with a Spring Boot backend and a Vanilla HTML/JS/CSS frontend.

## Prerequisites
1.  **Java JDK 17+**: Ensure Java is installed and `JAVA_HOME` is set.
2.  **MySQL Database**: You need a local MySQL server running.
3.  **IDE (IntelliJ IDEA Recommended)**: For easy running of the backend.

## Setup Instructions

### 1. Database Setup
1.  Open your MySQL Workbench or Command Line.
2.  Create a database named `cravehub`:
    ```sql
    CREATE DATABASE cravehub;
    ```
3.  The application will automatically create tables (`update` mode is on).
4.  **Important**: Check `Backend/src/main/resources/application.properties` and update the `username` and `password` if yours is not `root`/`root`.

### 2. Running the Backend
**Using IntelliJ IDEA:**
1.  Open the `Cravehub-Online-Food-Ordering-System` folder in IntelliJ.
2.  Navigate to `Backend/src/main/java/com/foody/FoodyApplication.java`.
3.  Right-click and select **Run 'FoodyApplication'**.
4.  Wait for the console to show `Started FoodyApplication in ... seconds`.

**Using Command Line (if Maven is installed):**
```bash
cd Backend
mvn spring-boot:run
```

### 3. Running the Frontend
1.  Navigate to the `Frontend` folder.
2.  Open `index.html` in your browser.
3.  **For best results**: Use a local server extension (like "Live Server" in VS Code) to open `index.html`. This ensures all assets load correctly.

## Admin Portal
- Access the Admin Dashboard at: `Frontend/admin.html`
- **Login**: Use the following credentials:
  - **ID**: `admin`
  - **Password**: `admin123`


## Features
- **User**: Browse Menu, Search, Add/Remove to Cart, Checkout (Cash/Card).
- **Admin**: View Orders, Manage Menu Items (Add/Edit/Delete).
- **Tech Stack**: Java Spring Boot, MySQL, HTML5, CSS3, JavaScript.

## Troubleshooting
- **Images not showing?** Ensure the `Frontend/images` folder contains the files referenced in the database.
- **Backend not connecting?** Check the Console (F12) in browser for errors. Ensure Backend is running on port 8080.
- **Database errors?** Check `application.properties` credentials.
