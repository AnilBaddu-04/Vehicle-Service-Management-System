from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import Sum
from django.db.models.functions import TruncDate, TruncMonth, TruncYear
from .models import Component, Vehicle, Issue, RepairItem, Payment
from .serializers import (
    ComponentSerializer, VehicleSerializer, IssueSerializer,
    RepairItemSerializer, PaymentSerializer
)

class ComponentViewSet(viewsets.ModelViewSet):
    queryset = Component.objects.all()
    serializer_class = ComponentSerializer

class VehicleViewSet(viewsets.ModelViewSet):
    queryset = Vehicle.objects.all()
    serializer_class = VehicleSerializer

class IssueViewSet(viewsets.ModelViewSet):
    queryset = Issue.objects.all()
    serializer_class = IssueSerializer

    @action(detail=True, methods=['post'])
    def calculate_price(self, request, pk=None):
        issue = self.get_object()
        repair_items = issue.repair_items.all()
        total = sum(item.total_price for item in repair_items)
        return Response({'total_amount': total})

    @action(detail=True, methods=['post'])
    def checkout(self, request, pk=None):
        issue = self.get_object()
        repair_items = issue.repair_items.all()
        total = sum(item.total_price for item in repair_items)
        
        # Create payment
        payment = Payment.objects.create(
            vehicle=issue.vehicle,
            total_amount=total,
            status='COMPLETED'
        )
        issue.status = 'RESOLVED'
        issue.save()
        return Response(PaymentSerializer(payment).data)

class RepairItemViewSet(viewsets.ModelViewSet):
    queryset = RepairItem.objects.all()
    serializer_class = RepairItemSerializer

class PaymentViewSet(viewsets.ModelViewSet):
    queryset = Payment.objects.all()
    serializer_class = PaymentSerializer

    @action(detail=False, methods=['get'])
    def revenue_stats(self, request):
        payments = Payment.objects.filter(status='COMPLETED')

        daily = payments.annotate(date=TruncDate('payment_date')).values('date').annotate(revenue=Sum('total_amount')).order_by('date')
        monthly = payments.annotate(month=TruncMonth('payment_date')).values('month').annotate(revenue=Sum('total_amount')).order_by('month')
        yearly = payments.annotate(year=TruncYear('payment_date')).values('year').annotate(revenue=Sum('total_amount')).order_by('year')

        return Response({
            'daily': list(daily),
            'monthly': list(monthly),
            'yearly': list(yearly)
        })
