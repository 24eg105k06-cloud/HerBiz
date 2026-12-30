import pymysql

pymysql.install_as_MySQLdb()

# Scoped compatibility layer for local XAMPP MariaDB 10.4.x on Django 6.0.
# Every override checks (mysql_is_mariadb and mysql_version < (10, 5[, 2]))
# so modern MySQL 8.x and MariaDB 10.6+ (e.g., Railway MySQL) always use
# Django's native, unmodified behavior.
from django.db.backends.mysql.base import DatabaseWrapper as _MySQLDatabaseWrapper
from django.db.backends.mysql.features import DatabaseFeatures as _MySQLDatabaseFeatures
from django.db.backends.mysql.schema import DatabaseSchemaEditor as _MySQLSchemaEditor
from django.utils.functional import cached_property

_orig_check_db_version = _MySQLDatabaseWrapper.check_database_version_supported
_orig_can_return_from_insert = _MySQLDatabaseFeatures.can_return_columns_from_insert
_orig_can_return_from_bulk_insert = _MySQLDatabaseFeatures.can_return_rows_from_bulk_insert
_orig_rename_field_sql = _MySQLSchemaEditor._rename_field_sql


def _check_db_version_compat(self):
    if self.mysql_is_mariadb and (10, 4) <= self.mysql_version < (10, 6):
        return
    return _orig_check_db_version(self)


def _compat_can_return_from_insert(self):
    if self.connection.mysql_is_mariadb and self.connection.mysql_version < (10, 5):
        return False
    return _orig_can_return_from_insert.func(self)


def _compat_can_return_from_bulk_insert(self):
    if self.connection.mysql_is_mariadb and self.connection.mysql_version < (10, 5):
        return False
    if hasattr(_orig_can_return_from_bulk_insert, 'fget'):
        return _orig_can_return_from_bulk_insert.fget(self)
    return _orig_can_return_from_bulk_insert.func(self)


def _compat_rename_field_sql(self, table, old_field, new_field, new_type):
    if self.connection.mysql_is_mariadb and self.connection.mysql_version < (10, 5, 2):
        orig_sql = self.sql_rename_column
        self.sql_rename_column = (
            'ALTER TABLE %(table)s CHANGE %(old_column)s %(new_column)s %(type)s'
        )
        try:
            return _orig_rename_field_sql(self, table, old_field, new_field, new_type)
        finally:
            self.sql_rename_column = orig_sql
    return _orig_rename_field_sql(self, table, old_field, new_field, new_type)


_MySQLDatabaseWrapper.check_database_version_supported = _check_db_version_compat
_MySQLDatabaseFeatures.can_return_columns_from_insert = cached_property(
    _compat_can_return_from_insert
)
_MySQLDatabaseFeatures.can_return_columns_from_insert.__set_name__(
    _MySQLDatabaseFeatures, 'can_return_columns_from_insert'
)
_MySQLDatabaseFeatures.can_return_rows_from_bulk_insert = property(
    _compat_can_return_from_bulk_insert
)
_MySQLSchemaEditor._rename_field_sql = _compat_rename_field_sql
