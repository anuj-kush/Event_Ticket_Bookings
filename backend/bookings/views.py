
from django.db import transaction
from django.shortcuts import get_object_or_404
from django.utils import timezone

from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from events.models import Event
from bookings.models import Booking
from bookings.serializers import (
    AdminBookingSerializer,
    BookingCreateSerializer,
    AddSeatsSerializer,
    BookingSerializer,
)
from bookings.permissions import IsAdminRole


class BookEventView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, event_id):
        serializer = BookingCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        tickets = serializer.validated_data["tickets"]

        with transaction.atomic():
            event = get_object_or_404(
                Event.objects.select_for_update(),
                id=event_id,
            )

            if event.date_time <= timezone.now():
                return Response(
                    {"error": "Cannot book a past event."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            if tickets > event.available_seats:
                return Response(
                    {"error": "Not enough seats available."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            total_price = event.ticket_price * tickets

            event.available_seats -= tickets
            event.save(update_fields=["available_seats", "updated_at"])

            booking = Booking.objects.create(
                user=request.user,
                event=event,
                tickets=tickets,
                total_price=total_price,
            )

        return Response(
            BookingSerializer(booking).data,
            status=status.HTTP_201_CREATED,
        )


class MyBookingsView(generics.ListAPIView):
    serializer_class = BookingSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Booking.objects.filter(
            user=self.request.user
        ).select_related("event").order_by("-booked_at")


class CancelBookingView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, booking_id):
        with transaction.atomic():
            booking = get_object_or_404(
                Booking.objects.select_for_update().select_related("event"),
                id=booking_id,
            )

            if booking.user_id != request.user.id:
                return Response(
                    {"error": "You cannot cancel another user's booking."},
                    status=status.HTTP_403_FORBIDDEN,
                )

            if booking.status == Booking.Status.CANCELLED:
                return Response(
                    {"error": "This booking is already cancelled."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            if booking.event.date_time <= timezone.now():
                return Response(
                    {"error": "Cannot cancel after the event has started."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            event = Event.objects.select_for_update().get(
                id=booking.event_id
            )

            event.available_seats += booking.tickets
            event.save(update_fields=["available_seats", "updated_at"])

            booking.status = Booking.Status.CANCELLED
            booking.save(update_fields=["status"])

        return Response(
            {"message": "Booking cancelled successfully."},
            status=status.HTTP_200_OK,
        )


class AddSeatsView(APIView):
    permission_classes = [IsAuthenticated, IsAdminRole]

    def post(self, request, event_id):
        serializer = AddSeatsSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        seats = serializer.validated_data["seats"]

        with transaction.atomic():
            event = get_object_or_404(
                Event.objects.select_for_update(),
                id=event_id,
            )

            event.available_seats += seats
            event.save(update_fields=["available_seats", "updated_at"])

        return Response(
            {
                "message": "Seats added successfully.",
                "available_seats": event.available_seats,
            },
            status=status.HTTP_200_OK,
        )
class AdminBookingsView(generics.ListAPIView):
    serializer_class = AdminBookingSerializer
    permission_classes = [IsAuthenticated, IsAdminRole]

    def get_queryset(self):
        return Booking.objects.select_related(
            "user",
            "event"
        ).all().order_by("-booked_at")