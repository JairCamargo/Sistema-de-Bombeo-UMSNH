-- Esquema seguridad
CREATE SCHEMA IF NOT EXISTS seguridad AUTHORIZATION adminrole;
--Seguridad Roles
CREATE TABLE IF NOT EXISTS seguridad.roles
(
    id integer NOT NULL primary key,
    role character varying(100) COLLATE pg_catalog."default",
    perfil json[],
    descripcion text COLLATE pg_catalog."default",
    fecha_registro timestamp not null default current_timestamp
) TABLESPACE pg_default;
ALTER TABLE IF EXISTS seguridad.roles OWNER to adminrole;
GRANT ALL ON TABLE seguridad.roles TO adminrole;

-- Seguridad Usuarios
CREATE TABLE IF NOT EXISTS seguridad.usuarios (
    id serial NOT NULL PRIMARY KEY,
    nombre character varying(100) NOT NULL,
    username character varying(100) NOT NULL,
    password character varying(100) NOT NULL,
    roles integer[],
    registro_fecha timestamp not null default current_timestamp,
    registro_usuario integer not null default 0,
    constraint uk_nombre_usuarios unique (nombre)
) TABLESPACE pg_default;
ALTER TABLE IF EXISTS seguridad.usuarios OWNER to adminrole;
GRANT ALL ON TABLE seguridad.usuarios TO adminrole;

-- Esquema sistemas
CREATE SCHEMA IF NOT EXISTS sistemas AUTHORIZATION adminrole;
-- Dispostivos
CREATE TABLE IF NOT EXISTS sistemas.dispositivos (
    id serial NOT NULL PRIMARY KEY,
    nombre character varying(100) NOT NULL,
    ubicacion character varying(100) NOT NULL,
    coordenadas character varying(100) NOT NULL,
    potencia json,      -- { nominal: 0.000, minimo: 0.000, maximo: 0.000, um: 'KW' },
    voltaje json,       -- { nominal: 0.000, minimo: 0.000, maximo: 0.000, um: 'Volts' },
    corriente json,     -- { nominal: 0.000, minimo: 0.000, maximo: 0.000, um: 'Amperes' },
    caudal json,        -- { nominal: 0.000, minimo: 0.000, maximo: 0.000, um: 'm3/minuto' },
    estado integer not null default 1,  -- {1->Encendido, 2->Apagado, 3->Bloqueado}
    registro_fecha timestamp not null default current_timestamp,
    registro_usuario integer not null default 0,
    constraint uk_nombre unique (nombre)
) TABLESPACE pg_default;

ALTER TABLE IF EXISTS sistemas.dispositivos OWNER to adminrole;
GRANT ALL ON TABLE sistemas.dispositivos TO adminrole;