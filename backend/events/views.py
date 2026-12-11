
from django.db.models import Q
from django.utils import timezone
from rest_framework import generics
from rest_framework.permissions import AllowAny

from events.models import Event
from events.serializers import EventSerializer
from events.permissions import IsAdminRole


class EventListCreateView(generics.ListCreateAPIView):
    serializer_class = EventSerializer

    def get_queryset(self):
        return Event.objects.filter(
            date_time__gt=timezone.now()
        ).order_by("date_time")

    def get_permissions(self):
        if self.request.method == "POST":
            return [IsAdminRole()]
        return [AllowAny()]


class EventSearchView(generics.ListAPIView):
    serializer_class = EventSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        queryset = Event.objects.filter(
            date_time__gt=timezone.now()
        ).order_by("date_time")

        params = self.request.query_params

        search = params.get("search")
        if search:
            queryset = queryset.filter(
                Q(name__icontains=search)
                | Q(venue__icontains=search)
                | Q(category__icontains=search)
            )

        date_after = params.get("date_after")
        date_before = params.get("date_before")
        price_min = params.get("price_min")
        price_max = params.get("price_max")

        if date_after:
            queryset = queryset.filter(date_time__date__gte=date_after)

        if date_before:
            queryset = queryset.filter(date_time__date__lte=date_before)

        if price_min:
            queryset = queryset.filter(ticket_price__gte=price_min)

        if price_max:
            queryset = queryset.filter(ticket_price__lte=price_max)

        return queryset


class EventDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Event.objects.all()
    serializer_class = EventSerializer
    permission_classes = [IsAdminRole]
