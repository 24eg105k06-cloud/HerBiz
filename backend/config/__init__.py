import pymysql

pymysql.install_as_MySQLdb()

# Allow Django 6.0 to run cleanly on XAMPP's bundled MariaDB 10.4.x
# (MariaDB 10.4 does not support INSERT ... RETURNING, added in 10.5).
from django.db.backends.mysql.base import DatabaseWrapper as _MySQLDatabaseWrapper
from django.db.backends.mysql.features import DatabaseFeatures as _MySQLDatabaseFeatures

_orig_check_db_version = _MySQLDatabaseWrapper.check_database_version_supported


def _check_db_version_compat(self):
    if self.mysql_is_mariadb and self.mysql_version >= (10, 4):
        return
    return _orig_check_db_version(self)


_MySQLDatabaseWrapper.check_database_version_supported = _check_db_version_compat
_MySQLDatabaseFeatures.can_return_columns_from_insert = False
_MySQLDatabaseFeatures.can_return_rows_from_bulk_insert = False

# MariaDB 10.4 uses CHANGE old new type instead of RENAME COLUMN old TO new
from django.db.backends.mysql.schema import DatabaseSchemaEditor as _MySQLSchemaEditor

_MySQLSchemaEditor.sql_rename_column = (
    'ALTER TABLE %(table)s CHANGE %(old_column)s %(new_column)s %(type)s'
)

