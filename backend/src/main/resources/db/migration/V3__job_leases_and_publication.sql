alter table project add column version bigint default 0 not null;
alter table project add column lease uuid;
alter table project add column due bigint default 0 not null;
alter table project add column attempts integer default 0 not null;
alter table project add column authenticated boolean default false not null;
alter table project add column pending varchar(255);
alter table project add column slug varchar(255) unique;
alter table project add column collection varchar(255);
create index pending_jobs on project(status,due);
create table webhook_receipt (
 delivery varchar(100) primary key,
 received bigint not null
);
create index receipt_expiry on webhook_receipt(received);
