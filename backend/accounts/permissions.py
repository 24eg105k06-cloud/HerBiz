from rest_framework import permissions


class IsOwnerOrAdmin(permissions.BasePermission):
    """Allow edits/deletes only to the object owner or platform admins."""

    owner_field = 'owner'

    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        if not request.user or not request.user.is_authenticated:
            return False
        if request.user.is_admin_role:
            return True
        owner_attr = getattr(view, 'owner_field', self.owner_field)
        return getattr(obj, owner_attr, None) == request.user


class IsEntrepreneurOrAdmin(permissions.BasePermission):
    """Allow write actions only to entrepreneurs or administrators."""

    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return bool(
            request.user
            and request.user.is_authenticated
            and (request.user.is_entrepreneur or request.user.is_admin_role)
        )


class IsAdminRoleOrReadOnly(permissions.BasePermission):
    """Public read access; write access restricted to admin role."""

    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.is_admin_role
        )
