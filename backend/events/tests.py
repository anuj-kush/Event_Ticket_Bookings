
from datetime import timedelta
from decimal import Decimal

from django.urls import reverse
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase

from accounts.models import User
from events.models import Event


class EventAPITests(APITestCase):

    def setUp(self):
        self.admin = User.objects.create_user(
            username="admin",
            email="admin@example.com",
            password="AdminPass123!",
            role=User.Role.ADMIN
        )

        self.customer = User.objects.create_user(
            username="customer",
            email="customer@example.com",
            password="CustomerPass123!",
            role=User.Role.CUSTOMER
        )

        self.event_data = {
            "event_code": "EVT001",
            "name": "Python Conference",
            "venue": "Delhi",
            "category": "Technology",
            "date_time": (
                timezone.now() + timedelta(days=10)
            ).isoformat(),
            "ticket_price": "500.00",
            "available_seats": 100
        }

        self.event = Event.objects.create(
            event_code="EVT002",
            name="Django Workshop",
            venue="Gurugram",
            category="Technology",
            date_time=timezone.now() + timedelta(days=15),
            ticket_price=Decimal("300.00"),
            available_seats=50
        )

    def test_admin_can_create_event(self):
        self.client.force_authenticate(user=self.admin)

        response = self.client.post(
            "/api/events/",
            self.event_data,
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(
            Event.objects.filter(event_code="EVT001").exists()
        )

    def test_customer_cannot_create_event(self):
        self.client.force_authenticate(user=self.customer)

        response = self.client.post(
            "/api/events/",
            self.event_data,
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_unauthenticated_user_cannot_create_event(self):
        response = self.client.post(
            "/api/events/",
            self.event_data,
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_public_user_can_list_events(self):
        response = self.client.get("/api/events/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_public_user_can_search_events_by_name(self):
        url = reverse("event-search")

        response = self.client.get(url, {"search": "Django"})

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]["name"], "Django Workshop")

    def test_duplicate_event_code_is_rejected(self):
        self.client.force_authenticate(user=self.admin)

        duplicate_data = {
            **self.event_data,
            "event_code": "EVT002"
        }

        response = self.client.post(
            "/api/events/",
            duplicate_data,
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_admin_can_update_event(self):
        self.client.force_authenticate(user=self.admin)

        response = self.client.put(
            f"/api/events/{self.event.id}/",
            {**self.event_data, "event_code": "EVT003"},
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_customer_cannot_delete_event(self):
        self.client.force_authenticate(user=self.customer)

        response = self.client.delete(
            f"/api/events/{self.event.id}/"
        )

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
