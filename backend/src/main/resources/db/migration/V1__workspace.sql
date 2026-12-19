create table member_account (
 login varchar(255) primary key,
 digest varchar(255),
 github varchar(255) unique,
 display_name varchar(255)
);
create table project (
 id uuid primary key,
 owner varchar(255) not null references member_account(login) on delete cascade,
 repo varchar(255) not null,
 status varchar(255) not null,
 report text,
 tour text,
 publication text,
 unique(owner, repo)
);
create table snapshot (
 id uuid primary key,
 project_id uuid not null references project(id) on delete cascade,
 revision varchar(255) not null,
 report text not null,
 created bigint not null
);
create index history on snapshot(project_id,created);
create table exchange (
 id uuid primary key,
 project_id uuid not null references project(id) on delete cascade,
 question text not null,
 answer text not null,
 created bigint not null
);
create index messages on exchange(project_id,created);
