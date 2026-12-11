
from django.db import models
from django.core.validators import MinValueValidator
from django.utils import timezone


class Event(models.Model):
    event_code = models.CharField(max_length=30, unique=True)
    name = models.CharField(max_length=200)
    venue = models.CharField(max_length=200)
    category = models.CharField(max_length=100)
    date_time = models.DateTimeField()
    ticket_price = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(0)]
    )
    available_seats = models.PositiveIntegerField(
        validators=[MinValueValidator(0)]
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.name} ({self.event_code})"

    @property
    def is_upcoming(self):
        return self.date_time > timezone.now()
