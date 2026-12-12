# Event Ticket Booking System

A full-stack event ticket booking application built using Django REST Framework and React. Customers can browse upcoming events, search and filter events, book tickets, view booking history, and cancel bookings. Administrators can manage events, available seats, and customer bookings.

## Tech Stack

### Backend
- Python
- Django
- Django REST Framework
- SQLite
- JWT Authentication using SimpleJWT

### Frontend
- React
- Vite
- Tailwind CSS
- Axios
- React Router

## Features

### Customer
- User registration and login
- JWT-based authentication
- Browse upcoming events
- Search and filter events
- Book event tickets
- View personal booking history
- Cancel bookings before the event starts

## Admin Demo Credentials

Use the following credentials to access the Admin Dashboard and explore administrator features.

| Field | Value |
|---|---|
| Login URL | http://localhost:5173/login |
| Username | admin |
| Password | Admin@12345 |
| Role | Administrator |

### Admin Dashboard Access

1. Start the backend and frontend servers.
2. Open the login page.
3. Enter the admin credentials provided above.
4. After successful login, you will be redirected to the Admin Dashboard.

### Admin Features Available
- Create, update, and delete events.
- Add seats to existing events.
- View all customer bookings.
- Review booking details, customer information, and booking status.



### Administrator
- Create, update, and delete events
- Add available seats to events
- View all customer bookings
- Access protected admin dashboard

### Booking Rules
- Customers cannot book past events.
- Ticket quantity must be at least one.
- Customers cannot book more tickets than the available seats.
- Booking price is stored at the time of booking.
- Only the booking owner can cancel a booking.
- Cancelled bookings restore the event's available seats.
- A booking cannot be cancelled more than once.

## Project Structure

text
event-ticket-booking/
├── backend/
│   ├── accounts/
│   ├── events/
│   ├── bookings/
│   ├── config/
│   ├── manage.py
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── context/
│   └── package.json
├── reports/
├── screenshots/
├── prompts/
└── README.md


## Installation and Setup

### Prerequisites
- Python 3.11+
- Node.js and npm
- Git

### Backend Setup


cd backend
python -m venv .venv


Activate the virtual environment on Windows PowerShell:

powershell
.\.venv\Scripts\Activate.ps1


Install dependencies:


pip install -r requirements.txt


Apply database migrations:


python manage.py migrate


Start the backend:


python manage.py runserver


Backend URL: http://127.0.0.1:8000/

### Frontend Setup

Open another terminal:


cd frontend
npm install
npm run dev


Frontend URL: http://localhost:5173/

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Register a customer |
| POST | /api/auth/login | Login and obtain JWT tokens |
| POST | /api/auth/refresh | Refresh access token |

### Events

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/events/ | List events |
| POST | /api/events/ | Create an event (admin) |
| GET | /api/events/search/ | Search and filter events |
| PUT/PATCH | /api/events/{id}/ | Update an event (admin) |
| DELETE | /api/events/{id}/ | Delete an event (admin) |

### Bookings

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/events/{id}/book/ | Book event tickets |
| GET | /api/bookings/me/ | View personal bookings |
| POST | /api/bookings/{id}/cancel/ | Cancel a booking |
| POST | /api/events/{id}/add-seats/ | Add seats (admin) |
| GET | /api/admin/bookings/ | View all customer bookings (admin) |

## Authentication and Authorization

The application uses JSON Web Token (JWT) authentication through Django REST Framework SimpleJWT.

- Access and refresh tokens are issued during login.
- Protected API endpoints require a valid access token.
- Admin-only operations are protected using role-based permissions.
- Customers can access only their own booking records.

## Running Tests

From the backend directory:


python manage.py test


### Backend Test Results

- Total tests: 26
- Passed: 26
- Failed: 0
- Execution time: 28.507 seconds
- Django system check: No issues identified

Detailed report: reports/backend-test-report.md

## Test-Driven Development

The backend includes automated tests for application behavior. Development should follow the Red-Green-Refactor cycle:

1. Red: Write a test that fails for the expected behavior.
2. Green: Implement the minimum code required to pass the test.
3. Refactor: Improve the implementation while keeping tests passing.

## Screenshots

Add application screenshots to the screenshots/ directory and link them here.

Suggested screenshots:
- Registration and login
- Events dashboard
- Event search and filters
- Booking confirmation
- My Bookings
- Admin Dashboard
- Admin Bookings

## My AI Usage

AI tools were used as development assistants during this project.

### How AI Was Used
- Understanding project requirements and planning implementation.
- Troubleshooting Django, React, and API integration issues.
- Reviewing code and identifying potential improvements.
- Understanding JWT authentication and role-based access control.
- Creating and debugging automated tests.
- Improving documentation and setup instructions.

### My Learning and Reflection

I used AI assistance to understand implementation choices and resolve development issues. I reviewed and tested the generated suggestions, integrated relevant changes into the project, and used the process to improve my understanding of Django REST Framework, React, API development, authentication, and testing.

## Future Improvements

- Online payment integration
- Email booking confirmations
- Event image uploads
- Cloud deployment

## Author

Anuj Kushwaha