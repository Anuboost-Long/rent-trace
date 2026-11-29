from rest_framework import serializers


class MaintenanceFiguresResource(serializers.Serializer):
    by_status = serializers.DictField(child=serializers.IntegerField())
