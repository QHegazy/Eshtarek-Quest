from rest_framework import serializers
from decimal import Decimal
from .models import PaymentTransaction
from tenants.models import Tenant


class PaymentTransactionSerializer(serializers.ModelSerializer):
    """Serializer for PaymentTransaction model"""
    
    # Read-only fields for display
    tenant_name = serializers.CharField(source='tenant.name', read_only=True)
    balance_before = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    balance_after = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    created_at = serializers.DateTimeField(read_only=True)
    
    # Choice field displays for better API responses
    transaction_type_display = serializers.CharField(source='get_transaction_type_display', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    payment_method_display = serializers.CharField(source='get_payment_method_display', read_only=True)
    
    class Meta:
        model = PaymentTransaction
        fields = '__all__'
        read_only_fields = ['id', 'balance_before', 'balance_after', 'created_at']
    
    def validate_amount(self, value):
        """Validate amount is not zero"""
        if value == 0:
            raise serializers.ValidationError("Amount cannot be zero")
        return value
    
    def validate_transaction_type(self, value):
        """Validate transaction type is valid"""
        valid_types = [choice[0] for choice in PaymentTransaction.TRANSACTION_TYPES]
        if value not in valid_types:
            raise serializers.ValidationError(f"Invalid transaction type. Must be one of: {valid_types}")
        return value
    
    def validate_payment_method(self, value):
        """Validate payment method is valid"""
        valid_methods = [choice[0] for choice in PaymentTransaction.PAYMENT_METHODS]
        if value not in valid_methods:
            raise serializers.ValidationError(f"Invalid payment method. Must be one of: {valid_methods}")
        return value


class PaymentTransactionCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating payment transactions"""
    
    class Meta:
        model = PaymentTransaction
        fields = [
            'transaction_type',
            'amount',
            'payment_method',
            'reference_id',
            'status',
        ]
    
    def validate_amount(self, value):
        """Validate amount based on transaction type"""
        if value == 0:
            raise serializers.ValidationError("Amount cannot be zero")
        
        # Get transaction type from validated data or initial data
        transaction_type = self.initial_data.get('transaction_type')
        
        # Payments and credits should be positive
        if transaction_type in ['payment', 'credit'] and value < 0:
            raise serializers.ValidationError("Payments and credits must have positive amounts")
        
        # Charges and refunds can be negative or positive depending on business logic
        # You can add more specific validation here based on your requirements
        
        return value
    
    def validate(self, attrs):
        """Cross-field validation"""
        transaction_type = attrs.get('transaction_type')
        amount = attrs.get('amount')
        
        # Business logic validation
        if transaction_type == 'refund' and amount > 0:
            # Refunds should typically be negative to reduce balance
            attrs['amount'] = -abs(amount)
        elif transaction_type == 'charge' and amount > 0:
            # Charges should typically be negative to reduce balance
            attrs['amount'] = -abs(amount)
        elif transaction_type in ['payment', 'credit'] and amount < 0:
            # Payments and credits should be positive to increase balance
            attrs['amount'] = abs(amount)
        
        return attrs


class TenantBalanceSerializer(serializers.Serializer):
    """Serializer for tenant balance information"""
    
    tenant_id = serializers.UUIDField(read_only=True)
    tenant_name = serializers.CharField(read_only=True)
    current_balance = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    credit_limit = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    available_balance = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    is_overdue = serializers.BooleanField(read_only=True)
    
    # Totals
    total_payments = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    total_charges = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    total_refunds = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    
    # Recent transactions
    recent_transactions = PaymentTransactionSerializer(many=True, read_only=True)


class PaymentMethodChoicesSerializer(serializers.Serializer):
    """Serializer for payment method and transaction type choices"""
    
    transaction_types = serializers.ListField(
        child=serializers.ListField(child=serializers.CharField()),
        read_only=True
    )
    payment_methods = serializers.ListField(
        child=serializers.ListField(child=serializers.CharField()),
        read_only=True
    )
    status_choices = serializers.ListField(
        child=serializers.ListField(child=serializers.CharField()),
        read_only=True
    )


class TransactionFilterSerializer(serializers.Serializer):
    """Serializer for transaction filtering parameters"""
    
    type = serializers.ChoiceField(
        choices=PaymentTransaction.TRANSACTION_TYPES,
        required=False,
        help_text="Filter by transaction type"
    )
    status = serializers.ChoiceField(
        choices=PaymentTransaction.STATUS_CHOICES,
        required=False,
        help_text="Filter by transaction status"
    )
    payment_method = serializers.ChoiceField(
        choices=PaymentTransaction.PAYMENT_METHODS,
        required=False,
        help_text="Filter by payment method"
    )
    page = serializers.IntegerField(
        min_value=1,
        required=False,
        default=1,
        help_text="Page number for pagination"
    )
    page_size = serializers.IntegerField(
        min_value=1,
        max_value=100,
        required=False,
        default=20,
        help_text="Number of items per page"
    )


class BulkTransactionSerializer(serializers.Serializer):
    """Serializer for bulk transaction operations"""
    
    transactions = PaymentTransactionCreateSerializer(many=True)
    
    def validate_transactions(self, value):
        """Validate bulk transactions"""
        if not value:
            raise serializers.ValidationError("At least one transaction is required")
        
        if len(value) > 50:  # Limit bulk operations
            raise serializers.ValidationError("Maximum 50 transactions allowed per bulk operation")
        
        return value
    
    def create(self, validated_data):
        """Create multiple transactions"""
        transactions_data = validated_data['transactions']
        tenant = self.context['tenant']
        
        created_transactions = []
        
        for transaction_data in transactions_data:
            transaction = PaymentTransaction.create_transaction(
                tenant=tenant,
                **transaction_data
            )
            created_transactions.append(transaction)
        
        return created_transactions