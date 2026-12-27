-- the server works out every level itself, from the points in each saved match. r is the rating, f is recent form, n is how many points have counted
alter table players add column f real not null default 0.5;
alter table players add column n integer not null default 0;
-- how much of each match has counted so far, how strong the rival was, and whether the result is in
alter table matches add column counted integer not null default 0;
alter table matches add column foe integer;
alter table matches add column done integer not null default 0;
-- everybody's first try at each day's tiebreak
create table daily(day integer not null,player text not null,us integer not null,him integer not null,score integer not null,at integer not null,primary key(day,player)) without rowid;
