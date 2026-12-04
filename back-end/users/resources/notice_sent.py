from rest_framework import serializers

from users.resources.user_detail import UserDetailResource


class NoticeSentResource(serializers.Serializer):
    notice_sent = serializers.BooleanField(
        help_text="True once the email is queued. It is sent in the background; a failure is logged, not returned."
    )


class ResetAuthenticatorResource(UserDetailResource, NoticeSentResource):
    pass
