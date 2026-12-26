-- who plays. r, w and l are the rating, wins and losses for the leaderboard. save is their whole progress as JSON, including rating and running totals
create table players(id text primary key,slug text not null,no integer not null,name text not null,save text not null,at integer not null,made integer not null,src text,r integer not null default 1000,w integer not null default 0,l integer not null default 0,hidden integer not null default 0,unique(slug,no));
create index players_board on players(r desc) where hidden=0 and w+l>0;
-- phones that are signed in. Only a fingerprint of each key is kept
create table tokens(h text primary key,player text not null,made integer not null);
create index tokens_player on tokens(player);
-- one row for each match, with every shot inside rec
create table matches(id text primary key,player text not null,at integer not null,rec text not null);
create index matches_player on matches(player);
-- messages from the help page
create table notes(id integer primary key,at integer not null,player text,text text not null,reply text);
-- wrong player numbers, so nobody can guess their way in
create table tries(k text primary key,n integer not null,till integer not null);
-- the owner's page: a one-time setup code, then a password. Only fingerprints are kept
create table owner(k text primary key,v text not null);
