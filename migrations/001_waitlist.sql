create table if not exists waitlist_entries (
  id bigserial primary key,
  email text not null,
  source text not null,
  item text,
  size text,
  submitted_at timestamptz not null default now()
);

create index if not exists waitlist_entries_email_idx on waitlist_entries (email);
create index if not exists waitlist_entries_submitted_at_idx on waitlist_entries (submitted_at desc);
