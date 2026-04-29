from django.test import TestCase
from decimal import Decimal
from .models import Component, Vehicle, Issue, RepairItem, Payment

class VehicleServiceSystemTests(TestCase):
    def setUp(self):
        self.vehicle = Vehicle.objects.create(
            vehicle_identification="VIN12345",
            make="Toyota",
            model="Camry",
            owner_name="John Doe"
        )
        self.component_part = Component.objects.create(
            name="Brake Pad",
            component_type="PART",
            purchase_price=Decimal("50.00")
        )
        self.component_service = Component.objects.create(
            name="Brake Replacement Labor",
            component_type="SERVICE",
            repair_price=Decimal("100.00")
        )
        self.issue = Issue.objects.create(
            vehicle=self.vehicle,
            description="Brakes squeaking"
        )

    def test_vehicle_creation(self):
        self.assertEqual(self.vehicle.make, "Toyota")
        self.assertEqual(self.vehicle.model, "Camry")

    def test_component_creation(self):
        self.assertEqual(self.component_part.name, "Brake Pad")
        self.assertEqual(self.component_part.component_type, "PART")

    def test_repair_item_total_price(self):
        item1 = RepairItem.objects.create(
            issue=self.issue,
            component=self.component_part,
            quantity=2,
            price_applied=self.component_part.purchase_price
        )
        item2 = RepairItem.objects.create(
            issue=self.issue,
            component=self.component_service,
            quantity=1,
            price_applied=self.component_service.repair_price
        )
        self.assertEqual(item1.total_price, Decimal("100.00"))
        self.assertEqual(item2.total_price, Decimal("100.00"))

    def test_payment_creation(self):
        payment = Payment.objects.create(
            vehicle=self.vehicle,
            total_amount=Decimal("200.00")
        )
        self.assertEqual(payment.total_amount, Decimal("200.00"))
        self.assertEqual(payment.status, "COMPLETED")

class APITests(TestCase):
    def setUp(self):
        self.vehicle = Vehicle.objects.create(
            vehicle_identification="VIN-API-1",
            make="Honda",
            model="Civic",
            owner_name="Jane Doe"
        )
        self.component_service = Component.objects.create(
            name="Oil Change",
            component_type="SERVICE",
            repair_price=Decimal("40.00")
        )
        self.issue = Issue.objects.create(
            vehicle=self.vehicle,
            description="Needs oil change"
        )
        
    def test_calculate_price_api(self):
        RepairItem.objects.create(
            issue=self.issue,
            component=self.component_service,
            quantity=1,
            price_applied=self.component_service.repair_price
        )
        response = self.client.post(f'/api/issues/{self.issue.id}/calculate_price/')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()['total_amount'], 40.0)

    def test_checkout_api(self):
        RepairItem.objects.create(
            issue=self.issue,
            component=self.component_service,
            quantity=1,
            price_applied=self.component_service.repair_price
        )
        response = self.client.post(f'/api/issues/{self.issue.id}/checkout/')
        self.assertEqual(response.status_code, 200)
        self.issue.refresh_from_db()
        self.assertEqual(self.issue.status, 'RESOLVED')
        self.assertTrue(Payment.objects.filter(vehicle=self.vehicle, total_amount=40.00).exists())
