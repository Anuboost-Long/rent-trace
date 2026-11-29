from rest_framework import serializers


class InformationMessageResource(serializers.Serializer):
    kind = serializers.ChoiceField(choices=["QUESTION", "REPLY"])
    by = serializers.CharField(help_text="Who asked or answered; the person an admin acted for.")
    text = serializers.CharField()
    at = serializers.DateTimeField()
