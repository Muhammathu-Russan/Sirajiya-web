-- Run as postgres superuser: sudo -u postgres psql -f deploy/postgres/setup-postgres.sql
CREATE USER sirajiyya_user WITH ENCRYPTED PASSWORD 'CHANGE_THIS_STRONG_DB_PASSWORD';

CREATE DATABASE sirajiyya_db
    OWNER sirajiyya_user
    ENCODING 'UTF8'
    LC_COLLATE 'en_US.UTF-8'
    LC_CTYPE 'en_US.UTF-8'
    TEMPLATE template0;

GRANT ALL PRIVILEGES ON DATABASE sirajiyya_db TO sirajiyya_user;
\c sirajiyya_db
GRANT ALL ON SCHEMA public TO sirajiyya_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO sirajiyya_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO sirajiyya_user;
