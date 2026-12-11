
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from accounts.models import User


class AuthenticationTests(APITestCase):

    def test_customer_can_register(self):
        response = self.client.post(
            "/api/auth/register",
            {
                "username": "anuj",
                "email": "anuj@example.com",
                "password": "StrongPass123!"
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED
        )

        self.assertEqual(
            User.objects.count(),
            1
        )

        user = User.objects.get(username="anuj")

        self.assertEqual(user.role, "customer")
        self.assertTrue(
            user.check_password("StrongPass123!")
        )

    def test_duplicate_email_registration_fails(self):
        User.objects.create_user(
            username="user1",
            email="anuj@example.com",
            password="StrongPass123!"
        )

        response = self.client.post(
            "/api/auth/register",
            {
                "username": "user2",
                "email": "anuj@example.com",
                "password": "StrongPass123!"
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_public_registration_cannot_create_admin(self):
        response = self.client.post(
            "/api/auth/register",
            {
                "username": "hacker",
                "email": "hacker@example.com",
                "password": "StrongPass123!",
                "role": "admin"
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED
        )

        user = User.objects.get(username="hacker")

        self.assertEqual(user.role, "customer")
        self.assertFalse(user.is_staff)

    def test_user_can_login_and_receive_jwt(self):
        User.objects.create_user(
            username="anuj",
            email="anuj@example.com",
            password="StrongPass123!"
        )

        response = self.client.post(
            "/api/auth/login",
            {
                "username": "anuj",
                "password": "StrongPass123!"
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertIn("access", response.data)
        self.assertIn("refresh", response.data)

    def test_invalid_login_fails(self):
        response = self.client.post(
            "/api/auth/login",
            {
                "username": "anuj",
                "password": "WrongPassword123!"
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )
