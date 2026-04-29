from django.db import models
from decimal import Decimal

class Component(models.Model):
    COMPONENT_TYPES = (
        ('PART', 'New Part'),
        ('SERVICE', 'Repair Service'),
    )
    name = models.CharField(max_length=255)
    description = models.TextField(blank=True, null=True)
    component_type = models.CharField(max_length=50, choices=COMPONENT_TYPES)
    purchase_price = models.DecimalField(max_digits=10, decimal_places=2, default=Decimal('0.00'))
    repair_price = models.DecimalField(max_digits=10, decimal_places=2, default=Decimal('0.00'))

    def __str__(self):
        return f"{self.name} ({self.component_type})"

class Vehicle(models.Model):
    vehicle_identification = models.CharField(max_length=100, unique=True)
    make = models.CharField(max_length=100)
    model = models.CharField(max_length=100)
    owner_name = models.CharField(max_length=255)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.make} {self.model} ({self.vehicle_identification})"

class Issue(models.Model):
    STATUS_CHOICES = (
        ('REPORTED', 'Reported'),
        ('IN_PROGRESS', 'In Progress'),
        ('RESOLVED', 'Resolved'),
    )
    vehicle = models.ForeignKey(Vehicle, related_name='issues', on_delete=models.CASCADE)
    description = models.TextField()
    status = models.CharField(max_length=50, choices=STATUS_CHOICES, default='REPORTED')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Issue for {self.vehicle.vehicle_identification}: {self.description[:20]}"

class RepairItem(models.Model):
    issue = models.ForeignKey(Issue, related_name='repair_items', on_delete=models.CASCADE)
    component = models.ForeignKey(Component, on_delete=models.PROTECT)
    quantity = models.PositiveIntegerField(default=1)
    price_applied = models.DecimalField(max_digits=10, decimal_places=2)

    def save(self, *args, **kwargs):
        if not self.pk and not self.price_applied:
            if self.component.component_type == 'PART':
                self.price_applied = self.component.purchase_price
            else:
                self.price_applied = self.component.repair_price
        super().save(*args, **kwargs)

    @property
    def total_price(self):
        return self.price_applied * self.quantity

    def __str__(self):
        return f"{self.quantity}x {self.component.name} for Issue {self.issue.id}"

class Payment(models.Model):
    STATUS_CHOICES = (
        ('PENDING', 'Pending'),
        ('COMPLETED', 'Completed'),
    )
    vehicle = models.ForeignKey(Vehicle, related_name='payments', on_delete=models.CASCADE)
    total_amount = models.DecimalField(max_digits=10, decimal_places=2)
    payment_date = models.DateTimeField(auto_now_add=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='COMPLETED')

    def __str__(self):
        return f"Payment {self.id} for {self.vehicle.vehicle_identification} - {self.total_amount}"
