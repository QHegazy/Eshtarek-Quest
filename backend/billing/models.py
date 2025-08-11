from django.db import models
from django.db import transaction
from tenants.models import Tenant
import uuid
from decimal import Decimal


def generate_reference_id():
    """Generate a unique reference ID for transactions"""
    return str(uuid.uuid4())

# Create your models here.

class PaymentTransaction(models.Model):
    """Track all payment transactions for audit trail"""
    TRANSACTION_TYPES = [
        ('payment', 'Payment'),
        ('charge', 'Charge'),
        ('refund', 'Refund'),
        ('credit', 'Credit'),
        ('adjustment', 'Manual Adjustment'),
    ]
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('completed', 'Completed'),
        ('failed', 'Failed'),
        ('cancelled', 'Cancelled'),
    ]
    
    PAYMENT_METHODS = [
        ('credit_card', 'Credit Card'),
        ('bank_transfer', 'Bank Transfer'),
        ('paypal', 'PayPal'),
        ('stripe', 'Stripe'),
        ('cash', 'Cash'),
        ('check', 'Check'),
        ('balance', 'Balance'),

    ]
    
    tenant = models.ForeignKey(Tenant, on_delete=models.CASCADE, related_name='payment_transactions')
    transaction_type = models.CharField(max_length=20, choices=TRANSACTION_TYPES)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='completed')
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    payment_method = models.CharField(max_length=20, choices=PAYMENT_METHODS, blank=False, null=False)
    reference_id = models.CharField(max_length=200, blank=False, null=False, default=generate_reference_id)  # Auto-generated UUID
    balance_before = models.DecimalField(max_digits=10, decimal_places=2)
    balance_after = models.DecimalField(max_digits=10, decimal_places=2)
    created_at = models.DateTimeField(auto_now_add=True)
    
    
    
    def __str__(self):
        return f"{self.tenant.name} - {self.transaction_type} - ${self.amount}"
    
    @classmethod
    def create_transaction(cls, tenant, transaction_type, amount, status="completed", payment_method=None):
        """Create a balance transaction and update the tenant balance"""
        with transaction.atomic():
            balance_before = tenant.current_balance

            
            # Only update balance if transaction is completed
            if status == 'completed':
                tenant.current_balance += amount
                # Increase credit limit by 0.1% of transaction amount
                tenant.credit_limit += abs(amount) * Decimal('0.001')
                tenant.save()
                
                balance_after = tenant.current_balance
            else:
                balance_after = balance_before


            
          
            return cls.objects.create(
                tenant=tenant,
                transaction_type=transaction_type,
                status=status,
                amount=amount,
                payment_method=payment_method,
                reference_id=generate_reference_id(),  
                balance_before=balance_before,
                balance_after=balance_after,
            )

