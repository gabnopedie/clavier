create table if not exists usuarios (
    id int auto_increment primary key,
    nome varchar(120) not null,
    email varchar(160) not null unique,
    senha_hash varchar(100) not null,
    perfil enum('professor', 'aluno') not null,
    nivel enum('preparatorio', 'basico', 'intermediario', 'avancado') null,
    codigo_turma char(6) null unique,
    professor_id int null,
    foto mediumtext null,
    criado_em timestamp not null default current_timestamp,
    foreign key (professor_id) references usuarios(id) on delete set null
);

create table if not exists analises (
    id int auto_increment primary key,
    usuario_id int not null,
    titulo varchar(200) not null,
    compositor varchar(160) null,
    nivel enum('preparatorio', 'basico', 'intermediario', 'avancado') not null,
    pontuacao tinyint unsigned not null,
    dados json not null,
    criada_em timestamp not null default current_timestamp,
    foreign key (usuario_id) references usuarios(id) on delete cascade
);

create table if not exists repertorio (
    id int auto_increment primary key,
    professor_id int not null,
    aluno_id int not null,
    analise_id int not null,
    mensagem varchar(500) null,
    status enum('enviada', 'estudando', 'concluida') not null default 'enviada',
    criado_em timestamp not null default current_timestamp,
    atualizado_em timestamp not null default current_timestamp on update current_timestamp,
    unique (aluno_id, analise_id),
    foreign key (professor_id) references usuarios(id) on delete cascade,
    foreign key (aluno_id) references usuarios(id) on delete cascade,
    foreign key (analise_id) references analises(id) on delete cascade
);

create table if not exists codigos (
    id int auto_increment primary key,
    usuario_id int not null,
    tipo enum('cadastro', 'entrada', 'senha') not null,
    codigo_hash char(64) not null,
    tentativas tinyint unsigned not null default 0,
    expira_em datetime not null,
    criado_em timestamp not null default current_timestamp,
    foreign key (usuario_id) references usuarios(id) on delete cascade
)
