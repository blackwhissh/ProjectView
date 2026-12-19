alter table member_account add column email varchar(255) unique;
update member_account set email=login where digest is not null;
create index by_repo on project(repo);
