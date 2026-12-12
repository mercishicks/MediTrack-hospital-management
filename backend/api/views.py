from rest_framework import viewsets
from rest_framework.permissions import AllowAny

from .models import Patient, Doctor, Appointment, Payment

from .serializers import (
    PatientSerializer,
    DoctorSerializer,
    AppointmentSerializer,
    PaymentSerializer
)


# ==========================================
# PATIENT VIEWSET
# ==========================================

class PatientViewSet(viewsets.ModelViewSet):

    queryset = Patient.objects.all().order_by('-id')
    serializer_class = PatientSerializer
    permission_classes = [AllowAny]


# ==========================================
# DOCTOR VIEWSET
# ==========================================

class DoctorViewSet(viewsets.ModelViewSet):

    queryset = Doctor.objects.all().order_by('-id')
    serializer_class = DoctorSerializer
    permission_classes = [AllowAny]


# ==========================================
# APPOINTMENT VIEWSET
# ==========================================

class AppointmentViewSet(viewsets.ModelViewSet):

    queryset = Appointment.objects.select_related(
        'patient',
        'doctor'
    ).all().order_by('-id')

    serializer_class = AppointmentSerializer
    permission_classes = [AllowAny]


# ==========================================
# PAYMENT VIEWSET
# ==========================================

class PaymentViewSet(viewsets.ModelViewSet):

    queryset = Payment.objects.select_related(
        'patient',
        'appointment'
    ).all().order_by('-id')

    serializer_class = PaymentSerializer
    permission_classes = [AllowAny]