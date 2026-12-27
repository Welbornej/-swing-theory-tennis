-- everybody's first run at each Weekend Cup. rounds is how many they won, n how many they played, sum adds up their shot scores
create table cups(wk integer not null,player text not null,run text not null,rounds integer not null,n integer not null,sum integer not null,at integer not null,primary key(wk,player)) without rowid;
-- who has the full game for good: 'early' played before the apps came out, 'founder' got the app by March 11, 2027
alter table players add column own text;
update players set own='early';
-- small daily counts, like how many people tapped the App Store link. No names in here
create table ticks(day integer not null,k text not null,n integer not null,primary key(day,k)) without rowid;
-- one ball sent as a link, and how everybody did on it: missed it, risky, good, great
create table picks(ball text primary key,t0 integer not null default 0,t1 integer not null default 0,t2 integer not null default 0,t3 integer not null default 0) without rowid;
