import os
import django
from datetime import timedelta
from django.utils import timezone
import random

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "vehicle_service_system.settings")
django.setup()

from api.models import Component, Vehicle, Issue, RepairItem, Payment

def seed():
    # 1. Create Components
    print("Creating Components...")
    oil = Component.objects.get_or_create(name="Synthetic Oil", component_type="PART", purchase_price=40.00)[0]
    brake_pad = Component.objects.get_or_create(name="Brake Pads (Front)", component_type="PART", purchase_price=65.00)[0]
    battery = Component.objects.get_or_create(name="Car Battery 12V", component_type="PART", purchase_price=120.00)[0]
    filter_part = Component.objects.get_or_create(name="Air Filter", component_type="PART", purchase_price=25.00)[0]
    
    oil_change_labor = Component.objects.get_or_create(name="Oil Change Service", component_type="SERVICE", repair_price=30.00)[0]
    brake_labor = Component.objects.get_or_create(name="Brake Replacement Service", component_type="SERVICE", repair_price=100.00)[0]
    general_labor = Component.objects.get_or_create(name="General Diagnostics", component_type="SERVICE", repair_price=80.00)[0]

    components_list = [
        ([oil, filter_part], oil_change_labor, "Needs regular oil change and filter replacement."),
        ([brake_pad], brake_labor, "Brakes are squeaking and worn out."),
        ([battery], general_labor, "Car won't start, battery is dead."),
        ([], general_labor, "Check engine light is on, ran diagnostics."),
        ([oil, brake_pad], brake_labor, "Full service, brakes and oil."),
    ]

    # 2. Create Vehicles
    print("Creating Vehicles...")
    makes = ["Toyota", "Honda", "Ford", "Chevrolet", "BMW", "Audi", "Nissan", "Hyundai", "Kia", "Mercedes"]
    models_dict = {
        "Toyota": "Camry", "Honda": "Civic", "Ford": "Mustang", "Chevrolet": "Malibu", 
        "BMW": "3 Series", "Audi": "A4", "Nissan": "Altima", "Hyundai": "Elantra", 
        "Kia": "Optima", "Mercedes": "C-Class"
    }
    
    now = timezone.now()
    # Spread out over different days, months, and years
    dates_to_seed = [
        now - timedelta(days=1),
        now - timedelta(days=5),
        now - timedelta(days=10),
        now - timedelta(days=15),
        now - timedelta(days=25),
        now - timedelta(days=45),  # 1.5 months ago
        now - timedelta(days=60),  # 2 months ago
        now - timedelta(days=90),  # 3 months ago
        now - timedelta(days=365), # 1 year ago
        now - timedelta(days=400), # 1+ year ago
    ]

    print("Generating 10 entries...")
    for i in range(10):
        make = makes[i]
        model = models_dict[make]
        vehicle = Vehicle.objects.create(
            vehicle_identification=f"VIN{random.randint(10000, 99999)}{i}",
            make=make,
            model=model,
            owner_name=f"Customer {i+1}"
        )
        
        # 3. Create Issue
        parts, service, desc = random.choice(components_list)
        issue = Issue.objects.create(
            vehicle=vehicle,
            description=desc,
            status='RESOLVED'
        )

        total = 0
        # 4. Create Repair Items
        for part in parts:
            ri = RepairItem.objects.create(issue=issue, component=part, quantity=1, price_applied=part.purchase_price)
            total += ri.total_price
        
        ri_serv = RepairItem.objects.create(issue=issue, component=service, quantity=1, price_applied=service.repair_price)
        total += ri_serv.total_price

        # 5. Create Payment with specific historical date
        payment = Payment.objects.create(
            vehicle=vehicle,
            total_amount=total,
            status='COMPLETED'
        )
        
        # Override auto_now_add values
        target_date = dates_to_seed[i]
        Payment.objects.filter(id=payment.id).update(payment_date=target_date)
        Issue.objects.filter(id=issue.id).update(created_at=target_date)

    print("Successfully seeded 10 example entries!")

if __name__ == '__main__':
    seed()
