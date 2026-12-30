from django.conf import settings
from django.core.exceptions import ValidationError
from django.db import models


class ConnectionRequest(models.Model):
    class Status(models.TextChoices):
        PENDING = 'pending', 'Pending'
        ACCEPTED = 'accepted', 'Accepted'
        REJECTED = 'rejected', 'Rejected'

    sender = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='sent_connections',
    )
    receiver = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='received_connections',
    )
    message = models.CharField(max_length=300, blank=True, default='')
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING,
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-updated_at']
        constraints = [
            models.UniqueConstraint(
                fields=['sender', 'receiver'],
                name='unique_connection_pair',
            )
        ]

    def clean(self):
        if self.sender_id and self.sender_id == self.receiver_id:
            raise ValidationError('You cannot send a connection request to yourself.')

    def __str__(self):
        return f"{self.sender.username} -> {self.receiver.username} ({self.status})"
