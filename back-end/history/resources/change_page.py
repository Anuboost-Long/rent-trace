from rest_framework import serializers

from history.resources.change_entry import ChangeEntryResource


class ChangePageResource(serializers.Serializer):
    count = serializers.IntegerField()
    page = serializers.IntegerField()
    page_size = serializers.IntegerField()
    total_pages = serializers.IntegerField()
    results = ChangeEntryResource(many=True)
