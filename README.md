# Vehicle Service Management System

A full-stack application built with React and Django.

## Prerequisites
Please make sure you have the following installed on your system:
- **Python (3.8+)**: [Download Here](https://www.python.org/downloads/windows/) (Make sure to check "Add Python to PATH" during installation)
- **Node.js (18+)**: [Download Here](https://nodejs.org/)

## How to Run the Backend (Django)
1. Open a new terminal and navigate to the `backend` folder:
   ```bash
   cd "backend"
   ```
2. Create a virtual environment and activate it:
   ```bash
   python -m venv venv
   .\venv\Scripts\activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Run migrations to initialize the SQLite database:
   ```bash
   python manage.py makemigrations
   python manage.py migrate
   ```
5. Run tests (Bonus):
   ```bash
   python manage.py test
   ```
6. Start the backend server:
   ```bash
   python manage.py runserver
   ```
The backend API will run on `http://127.0.0.1:8000/api/`

## How to Run the Frontend (React / Vite)
1. Open a new terminal and navigate to the `frontend` folder:
   ```bash
   cd "frontend"
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
The frontend will be accessible at the URL provided in the terminal (usually `http://localhost:5173`).

## Features Implemented
1. **Component Registration & Pricing Management**: Register parts and services.
2. **Vehicle Repair Tracking**: Add and manage vehicles.
3. **Issue Reporting**: Report issues and add components/services to them.
4. **Final Price Calculation**: Automatically calculates the total based on parts/services and simulates payment checkout.
5. **Revenue Graphs**: Visualizes daily, monthly, and yearly revenue using Recharts.
