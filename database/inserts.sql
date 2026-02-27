-- Roles
insert into seguridad.roles(id,role,descripcion) values 
(1,'Administrador','Role Administrador de la plataforma'),
(2,'Monitor','Role para utilizar el monitor de dispositivos');

-- Usuarios
insert into seguridad.usuarios (nombre,username,password,roles) 
values
('Agustín Rodríguez','arodriguez','unomasuno',ARRAY[1,2]),
('Administrador Monitor','amonitor','unomasuno',ARRAY[1,2])
returning id;

-- Dispositivos
insert into sistemas.dispositivos (nombre,ubicacion,coordenadas,potencia,voltaje,corriente,caudal) values
('Dispositivo Uno','Ubicación Uno','19.69038856987692, -101.20205154842814',
'{"nominal": 7.200, "minimo": 6.800, "maximo": 7.600, "um": "KW"}',
'{"nominal": 220.000, "minimo": 200.000, "maximo": 240.000, "um": "Volts"}',
'{"nominal": 32.700, "minimo": 30.900, "maximo": 34.500, "um": "Amperes"}',
'{"nominal": 1.200, "minimo": 1.000, "maximo": 1.400, "um": "m3/minuto"}'
);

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
    constraint uk_nombre_cargo_dependencia unique (nombre,cargo,dependencia)
) TABLESPACE pg_default;