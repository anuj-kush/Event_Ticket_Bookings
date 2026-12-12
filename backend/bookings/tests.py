
from datetime import timedelta
from decimal import Decimal

from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase

from accounts.models import User
from bookings.models import Booking
from events.models import Event


class BookingAPITests(APITestCase):

    def setUp(self):
        self.customer = User.objects.create_user(
            username="customer",
            email="customer@example.com",
            password="CustomerPass123!",
            role=User.Role.CUSTOMER,
        )

        self.other_customer = User.objects.create_user(
            username="other",
            email="other@example.com",
            password="OtherPass123!",
            role=User.Role.CUSTOMER,
        )

        self.admin = User.objects.create_user(
            username="admin",
            email="admin@example.com",
            password="AdminPass123!",
            role=User.Role.ADMIN,
        )

        self.event = Event.objects.create(
            event_code="BOOK001",
            name="Python Conference",
            venue="Delhi",
            category="Technology",
            date_time=timezone.now() + timedelta(days=10),
            ticket_price=Decimal("500.00"),
            available_seats=10,
        )

    def test_customer_can_book_tickets(self):
        self.client.force_authenticate(user=self.customer)

        response = self.client.post(
            f"/api/events/{self.event.id}/book/",
            {"tickets": 2},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

        self.event.refresh_from_db()
        self.assertEqual(self.event.available_seats, 8)
        self.assertEqual(Decimal(response.data["total_price"]), Decimal("1000.00"))

    def test_booking_rejects_zero_tickets(self):
        self.client.force_authenticate(user=self.customer)

        response = self.client.post(
            f"/api/events/{self.event.id}/book/",
            {"tickets": 0},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

        self.event.refresh_from_db()
        self.assertEqual(self.event.available_seats, 10)

    def test_booking_rejects_more_tickets_than_available(self):
        self.client.force_authenticate(user=self.customer)

        response = self.client.post(
            f"/api/events/{self.event.id}/book/",
            {"tickets": 11},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

        self.event.refresh_from_db()
        self.assertEqual(self.event.available_seats, 10)

    def test_booking_rejects_past_event(self):
        self.event.date_time = timezone.now() - timedelta(days=1)
        self.event.save()

        self.client.force_authenticate(user=self.customer)

        response = self.client.post(
            f"/api/events/{self.event.id}/book/",
            {"tickets": 1},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_customer_can_view_own_bookings(self):
        self.client.force_authenticate(user=self.customer)

        self.client.post(
            f"/api/events/{self.event.id}/book/",
            {"tickets": 2},
            format="json",
        )

        response = self.client.get("/api/bookings/me/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)

    def test_customer_can_cancel_own_booking(self):
        self.client.force_authenticate(user=self.customer)

        booking_response = self.client.post(
            f"/api/events/{self.event.id}/book/",
            {"tickets": 2},
            format="json",
        )

        booking_id = booking_response.data["id"]

        response = self.client.post(
            f"/api/bookings/{booking_id}/cancel/"
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        self.event.refresh_from_db()
        self.assertEqual(self.event.available_seats, 10)

    def test_customer_cannot_cancel_another_users_booking(self):
        self.client.force_authenticate(user=self.customer)

        booking_response = self.client.post(
            f"/api/events/{self.event.id}/book/",
            {"tickets": 2},
            format="json",
        )

        booking_id = booking_response.data["id"]

        self.client.force_authenticate(user=self.other_customer)

        response = self.client.post(
            f"/api/bookings/{booking_id}/cancel/"
        )

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_booking_cannot_be_cancelled_twice(self):
        self.client.force_authenticate(user=self.customer)

        booking_response = self.client.post(
            f"/api/events/{self.event.id}/book/",
            {"tickets": 2},
            format="json",
        )

        booking_id = booking_response.data["id"]
        cancel_url = f"/api/bookings/{booking_id}/cancel/"

        first_response = self.client.post(cancel_url)
        second_response = self.client.post(cancel_url)

        self.assertEqual(first_response.status_code, status.HTTP_200_OK)
        self.assertEqual(second_response.status_code, status.HTTP_400_BAD_REQUEST)

        self.event.refresh_from_db()
        self.assertEqual(self.event.available_seats, 10)

    def test_admin_can_add_seats(self):
        self.client.force_authenticate(user=self.admin)

        response = self.client.post(
            f"/api/events/{self.event.id}/add-seats/",
            {"seats": 50},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        self.event.refresh_from_db()
        self.assertEqual(self.event.available_seats, 60)

    def test_customer_cannot_add_seats(self):
        self.client.force_authenticate(user=self.customer)

        response = self.client.post(
            f"/api/events/{self.event.id}/add-seats/",
            {"seats": 50},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
    
    def test_booking_preserves_price_at_booking_time(self):
        self.client.force_authenticate(user=self.customer)

        response = self.client.post(
            f"/api/events/{self.event.id}/book/",
            {"tickets": 2},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

        self.event.ticket_price = Decimal("800.00")
        self.event.save()

        self.assertEqual(
            Decimal(response.data["total_price"]),
            Decimal("1000.00"),
        )

    def test_booking_rejects_fractional_tickets(self):
        self.client.force_authenticate(user=self.customer)

        response = self.client.post(
            f"/api/events/{self.event.id}/book/",
            {"tickets": 1.5},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

        self.event.refresh_from_db()
        self.assertEqual(self.event.available_seats, 10)

    
    def test_cannot_cancel_booking_after_event_starts(self):
        self.client.force_authenticate(user=self.customer)

        booking_response = self.client.post(
            f"/api/events/{self.event.id}/book/",
            {"tickets": 2},
            format="json",
        )

        self.assertEqual(
            booking_response.status_code,
            status.HTTP_201_CREATED,
        )

        booking_id = booking_response.data["id"]

        Event.objects.filter(id=self.event.id).update(
            date_time=timezone.now() - timedelta(minutes=5)
        )

        response = self.client.post(
            f"/api/bookings/{booking_id}/cancel/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        self.event.refresh_from_db()
        self.assertEqual(self.event.available_seats, 8)


    def test_customer_cannot_add_invalid_number_of_seats(self):
        self.client.force_authenticate(user=self.admin)

        response = self.client.post(
            f"/api/events/{self.event.id}/add-seats/",
            {"seats": 0},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

        self.event.refresh_from_db()
        self.assertEqual(self.event.available_seats, 10)

    
    def test_unauthenticated_user_cannot_book_tickets(self):
        response = self.client.post(
            f"/api/events/{self.event.id}/book/",
            {"tickets": 2},
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

        self.event.refresh_from_db()
        self.assertEqual(self.event.available_seats, 10)

    
    def test_booking_returns_404_for_nonexistent_event(self):
        self.client.force_authenticate(user=self.customer)

        response = self.client.post(
            "/api/events/99999/book/",
            {"tickets": 2},
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND,
        )

        self.assertEqual(
            Booking.objects.count(),
            0,
        )
    
    def test_booking_rejects_negative_tickets(self):
        self.client.force_authenticate(user=self.customer)

        response = self.client.post(
            f"/api/events/{self.event.id}/book/",
            {"tickets": -1},
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        self.event.refresh_from_db()
        self.assertEqual(self.event.available_seats, 10)




