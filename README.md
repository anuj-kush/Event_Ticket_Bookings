# Event Ticket Booking System

A full-stack event ticket booking application built using Django REST Framework and React. Customers can browse upcoming events, search and filter events, book tickets, view booking history, and cancel bookings. Administrators can manage events, available seats, and customer bookings.

## Tech Stack

### Backend
- Python 3.11+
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
- View booking details and status

### Administrator
- Create, update, and delete events
- Add available seats to existing events
- View all customer bookings
- Review booking details and customer information
- Access protected admin dashboard

## Booking Rules

- Customers cannot book events that have already started.
- Ticket quantity must be at least one.
- Customers cannot book more tickets than the available seats.
- Booking price is stored at the time of booking.
- Only the booking owner can cancel a booking.
- Cancelled bookings restore the event's available seats.
- A booking cannot be cancelled more than once.
- Customers cannot access other customers' booking records.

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

- Python 3.11 or later
- Node.js and npm
- Git

### 1. Clone the Repository

bash
git clone https://github.com/anuj-kush/Event_Ticket_Bookings.git
cd Event_Ticket_Bookings


### 2. Backend Setup

Open a terminal and run:

bash
cd backend
python -m venv .venv


Activate the virtual environment on Windows PowerShell:

powershell
.\.venv\Scripts\Activate.ps1


Install dependencies:

bash
pip install -r requirements.txt


Apply database migrations:

bash
python manage.py migrate


Start the backend development server:

bash
python manage.py runserver


Backend URL: http://127.0.0.1:8000/

### 3. Frontend Setup

Open another terminal from the project root:

bash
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

## Admin Account Setup

Administrator access is protected by role-based permissions.

For security reasons, real administrator passwords should not be committed to the repository. Configure an administrator account locally using the project's user model and admin-role configuration.

After starting both servers, log in through:

http://localhost:5173/login

## Running Tests

From the backend directory, activate the virtual environment and run:

bash
python manage.py test


### Backend Test Results

### Backend Test Results

The backend test suite was executed using Django's automated testing framework.

- Total tests:30
- Passed:30
- Failed:0
- Django system check:No issues identified.
- Test framework:Django REST Framework APITestCase

The tests cover user authentication, event management, event search, booking operations, cancellation, seat availability and role-based permissions.

Detailed report: (reports/backend-test-report.md)

## Test-Driven Development and Testing

Automated backend tests are used to verify application behavior, including:

- User registration and authentication
- Event creation and permissions
- Public event listing and search
- Ticket booking and validation
- Booking cancellation
- Seat availability updates
- Role-based access control

Test coverage was expanded during development as additional behavior was verified.

The intended TDD workflow is:

1. Red: Write a test that fails for the expected behavior.
2. Green: Implement the minimum code required to pass the test.
3. Refactor: Improve the implementation while keeping tests passing.

The project history and tests should be used to distinguish test-first development from tests added after implementation.

## Screenshots

Add actual application screenshots to the screenshots/ directory and link them below.

Recommended screenshots:

- Registration and login page
- Events dashboard
- Event search and filters
- Booking confirmation
- My Bookings page
- Admin Dashboard
- Admin Bookings page

## My AI Usage

### AI Tool Used

- ChatGPT

### How AI Was Used

ChatGPT was used as a development assistant during the project for:

- Understanding project requirements and breaking them into implementation tasks.
- Troubleshooting Django, React, and API integration issues.
- Understanding JWT authentication and role-based access control.
- Reviewing code and identifying potential improvements.
- Creating and debugging automated tests.
- Understanding test failures and improving test coverage.
- Improving README documentation and project explanations.

### My Learning and Reflection

I used ChatGPT to support my learning and development process. I reviewed the suggestions, tested the relevant code, and made changes based on the project requirements.

This process helped me improve my understanding of Django REST Framework, React, REST API development, authentication, authorization, database operations, and automated testing.

AI assistance helped me work through development challenges, but I remained responsible for understanding, integrating, and testing the project implementation.

### AI Conversation History

The prompts/ directory contains the AI conversation history used during development, as required by the assessment.

The conversation history should be retained in its original form, without rewriting or summarizing it. Sensitive credentials and personal information should be redacted.

## Future Improvements

- Online payment integration
- Email booking confirmations
- Event image uploads
- Cloud deployment
- Additional automated frontend tests

## Author

Anuj Kushwaha

GitHub: https://github.com/anuj-kush
