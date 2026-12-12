
from django.urls import path

from bookings.views import (
    BookEventView,
    MyBookingsView,
    CancelBookingView,
    AddSeatsView,
    AdminBookingsView,
)

urlpatterns = [
    path(
        "events/<int:event_id>/book/",
        BookEventView.as_view(),
        name="book-event",
    ),
    path(
        "events/<int:event_id>/add-seats/",
        AddSeatsView.as_view(),
        name="add-seats",
    ),
    path(
        "bookings/me/",
        MyBookingsView.as_view(),
        name="my-bookings",
    ),
    path(
        "bookings/<int:booking_id>/cancel/",
        CancelBookingView.as_view(),
        name="cancel-booking",
    ),
    path(
    "admin/bookings/",
    AdminBookingsView.as_view(),
    name="admin-bookings"
),
]
