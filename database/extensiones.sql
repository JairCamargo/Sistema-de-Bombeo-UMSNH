/*
-- Instalamos las funciones de dblink bases de datos distribuidas
*/
CREATE EXTENSION dblink;
/*
-- Instalamos las funciones para ignorar acentos UNACCENT().
*/
CREATE EXTENSION unaccent;
/*
-- The UUID data type is used to store universally unique identifiers (UUIDs). UUIDs are more unique than sequences in distributed systems.
*/
CREATE EXTENSION "uuid-ossp";
