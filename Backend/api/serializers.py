from rest_framework import serializers
from .models import Component, Vehicle, Issue, RepairItem, Payment

class ComponentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Component
        fields = '__all__'

class VehicleSerializer(serializers.ModelSerializer):
    class Meta:
        model = Vehicle
        fields = '__all__'

class RepairItemSerializer(serializers.ModelSerializer):
    component_details = ComponentSerializer(source='component', read_only=True)
    price_applied = serializers.DecimalField(max_digits=10, decimal_places=2, required=False)

    class Meta:
        model = RepairItem
        fields = '__all__'

class IssueSerializer(serializers.ModelSerializer):
    repair_items = RepairItemSerializer(many=True, read_only=True)
    vehicle_details = VehicleSerializer(source='vehicle', read_only=True)

    class Meta:
        model = Issue
        fields = '__all__'

class PaymentSerializer(serializers.ModelSerializer):
    vehicle_details = VehicleSerializer(source='vehicle', read_only=True)

    class Meta:
        model = Payment
        fields = '__all__'
