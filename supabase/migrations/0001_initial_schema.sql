-- Prathamesh Dattatraya Salunkhe - Portfolio & CMS Schema
-- Run in Supabase SQL Editor or via `supabase db push`

create extension if not exists "pgcrypto";

-- Owner allowlist for strict owner-only admin RLS
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  role text not null default 'owner' check (role in ('owner')),
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

create policy "Owners can view own admin record"
  on public.admin_users for select
  using (auth.uid() = user_id);

-- Helper function: checks authenticated owner
create or replace function public.is_portfolio_owner()
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from public.admin_users
    where user_id = auth.uid()
  );
$$;

-- Updated-at trigger function
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 1. Profile (singleton row id = 'primary')
create table if not exists public.profile (
  id text primary key default 'primary',
  full_name text not null,
  display_name text not null,
  designation text not null,
  organization text not null,
  highest_qualification text not null,
  headline text not null,
  tagline text not null,
  bio_short text not null,
  bio_long text[] not null default '{}',
  hometown text not null,
  location text not null,
  email text not null,
  linkedin_url text not null,
  github_url text,
  portrait_url text,
  portrait_alt text,
  languages jsonb not null default '[]',
  interests text[] not null default '{}',
  professional_interests text[] not null default '{}',
  binary_builds_slogan text not null default 'Think. Build. Evolve.',
  binary_builds_summary text not null default '',
  updated_at timestamptz not null default now()
);

-- 2. Experience
create table if not exists public.experiences (
  id text primary key,
  organization text not null,
  role text not null,
  location text not null,
  start_date text not null,
  end_date text,
  is_current boolean not null default false,
  summary text not null,
  highlights text[] not null default '{}',
  skills text[] not null default '{}',
  domains text[] not null default '{}',
  sort_order integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Education
create table if not exists public.education (
  id text primary key,
  degree text not null,
  field text not null,
  institution text not null,
  university text,
  location text not null,
  start_date text not null,
  end_date text not null,
  result_label text not null,
  percentage text,
  cgpa text,
  cgpa_verified boolean not null default false,
  notes text,
  sort_order integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Research Projects
create table if not exists public.research_projects (
  id text primary key,
  slug text not null unique,
  title text not null,
  short_title text not null,
  category text not null,
  period text not null,
  status text not null check (status in ('Ongoing', 'Completed', 'Manuscript in Preparation', 'Archived')),
  summary text not null,
  abstract text,
  methodology text,
  findings text,
  findings_published boolean not null default false,
  graphical_abstract_url text,
  lab_photos jsonb not null default '[]',
  techniques text[] not null default '{}',
  figures jsonb not null default '[]',
  related_publication_ids text[] not null default '{}',
  featured boolean not null default false,
  sort_order integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. Publications & IP
create table if not exists public.publications (
  id text primary key,
  title text not null,
  category text not null check (category in ('journal', 'patent', 'magazine')),
  venue text not null,
  publication_date text not null,
  year integer not null,
  authors text,
  author_role text,
  doi text,
  external_url text,
  patent_status text,
  summary text not null,
  keywords text[] not null default '{}',
  featured boolean not null default false,
  sort_order integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 6. Certifications
create table if not exists public.certifications (
  id text primary key,
  title text not null,
  issuer text,
  issue_date text,
  expiry_date text,
  credential_id text,
  verification_url text,
  certificate_image_url text,
  document_url text,
  category text not null,
  summary text,
  sort_order integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 7. Skills
create table if not exists public.skills (
  id text primary key,
  name text not null,
  category text not null,
  proficiency text not null check (proficiency in ('Core', 'Proficient', 'Familiar', 'Foundational')),
  description text,
  domains text[] not null default '{}',
  sort_order integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 8. Technology Projects (Binary Builds)
create table if not exists public.tech_projects (
  id text primary key,
  slug text not null unique,
  name text not null,
  tagline text not null,
  venture text not null default 'Binary Builds',
  category text not null,
  status text not null check (status in ('Released', 'In Progress', 'Concept', 'Archived')),
  description text not null,
  objective text not null,
  contribution text not null,
  technologies text[] not null default '{}',
  screenshots jsonb not null default '[]',
  github_url text,
  live_url text,
  app_url text,
  featured boolean not null default false,
  sort_order integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 9. Volunteering & Activities
create table if not exists public.activities (
  id text primary key,
  title text not null,
  organization text not null,
  category text not null check (category in ('Volunteering', 'Leadership', 'Conference', 'Webinar', 'Workshop')),
  period text not null,
  summary text not null,
  highlights text[] not null default '{}',
  sort_order integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 10. Gallery Items
create table if not exists public.gallery_items (
  id text primary key,
  title text not null,
  category text not null check (category in ('Professional', 'Academic', 'Research', 'Travel', 'Personal')),
  caption text,
  location text,
  taken_date text,
  image_url text,
  alt_text text not null,
  featured boolean not null default false,
  sort_order integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 11. Journal Articles
create table if not exists public.journal_posts (
  id text primary key,
  slug text not null unique,
  title text not null,
  excerpt text not null,
  content_markdown text not null,
  category text not null,
  tags text[] not null default '{}',
  reading_time_minutes integer not null default 4,
  cover_image_url text,
  published_at text,
  featured boolean not null default false,
  sort_order integer not null default 0,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 12. Resume Versions
create table if not exists public.resume_versions (
  id text primary key,
  name text not null,
  variant text not null,
  description text not null,
  is_default boolean not null default false,
  uploaded_pdf_url text,
  section_order text[] not null default '{}',
  hidden_sections text[] not null default '{}',
  summary_override text,
  version_label text not null default '1.0',
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 13. Contact Enquiries (private read; public insert only via server endpoint)
create table if not exists public.contact_enquiries (
  id text primary key,
  name text not null,
  email text not null,
  organization text,
  subject text not null,
  message text not null,
  status text not null default 'new' check (status in ('new', 'read', 'replied', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 14. Site Settings (singleton row id = 'primary')
create table if not exists public.site_settings (
  id text primary key default 'primary',
  site_title text not null,
  site_description text not null,
  default_theme text not null default 'system' check (default_theme in ('system', 'light', 'dark')),
  accent_color text not null default '#0066cc',
  section_visibility jsonb not null default '{}',
  nav_links jsonb not null default '[]',
  seo_og_image_url text,
  canonical_base_url text not null default 'https://prathameshsalunkhe.vercel.app',
  updated_at timestamptz not null default now()
);

-- 15. Analytics Events (lightweight privacy-friendly page view counts)
create table if not exists public.analytics_events (
  id uuid primary key default gen_random_uuid(),
  path text not null,
  referrer_host text,
  created_at timestamptz not null default now()
);

create index if not exists idx_analytics_events_path_created
  on public.analytics_events (path, created_at desc);

-- Enable RLS on all tables
alter table public.profile enable row level security;
alter table public.experiences enable row level security;
alter table public.education enable row level security;
alter table public.research_projects enable row level security;
alter table public.publications enable row level security;
alter table public.certifications enable row level security;
alter table public.skills enable row level security;
alter table public.tech_projects enable row level security;
alter table public.activities enable row level security;
alter table public.gallery_items enable row level security;
alter table public.journal_posts enable row level security;
alter table public.resume_versions enable row level security;
alter table public.contact_enquiries enable row level security;
alter table public.site_settings enable row level security;
alter table public.analytics_events enable row level security;

-- Public read policies (published rows only)
create policy "Public read profile" on public.profile for select using (true);
create policy "Public read settings" on public.site_settings for select using (true);
create policy "Public read experiences" on public.experiences for select using (published = true or public.is_portfolio_owner());
create policy "Public read education" on public.education for select using (published = true or public.is_portfolio_owner());
create policy "Public read research" on public.research_projects for select using (published = true or public.is_portfolio_owner());
create policy "Public read publications" on public.publications for select using (published = true or public.is_portfolio_owner());
create policy "Public read certifications" on public.certifications for select using (published = true or public.is_portfolio_owner());
create policy "Public read skills" on public.skills for select using (published = true or public.is_portfolio_owner());
create policy "Public read tech_projects" on public.tech_projects for select using (published = true or public.is_portfolio_owner());
create policy "Public read activities" on public.activities for select using (published = true or public.is_portfolio_owner());
create policy "Public read gallery" on public.gallery_items for select using (published = true or public.is_portfolio_owner());
create policy "Public read journal" on public.journal_posts for select using (published = true or public.is_portfolio_owner());
create policy "Public read resume_versions" on public.resume_versions for select using (published = true or public.is_portfolio_owner());

-- Owner-only write policies
create policy "Owner write profile" on public.profile for all using (public.is_portfolio_owner()) with check (public.is_portfolio_owner());
create policy "Owner write settings" on public.site_settings for all using (public.is_portfolio_owner()) with check (public.is_portfolio_owner());
create policy "Owner write experiences" on public.experiences for all using (public.is_portfolio_owner()) with check (public.is_portfolio_owner());
create policy "Owner write education" on public.education for all using (public.is_portfolio_owner()) with check (public.is_portfolio_owner());
create policy "Owner write research" on public.research_projects for all using (public.is_portfolio_owner()) with check (public.is_portfolio_owner());
create policy "Owner write publications" on public.publications for all using (public.is_portfolio_owner()) with check (public.is_portfolio_owner());
create policy "Owner write certifications" on public.certifications for all using (public.is_portfolio_owner()) with check (public.is_portfolio_owner());
create policy "Owner write skills" on public.skills for all using (public.is_portfolio_owner()) with check (public.is_portfolio_owner());
create policy "Owner write tech_projects" on public.tech_projects for all using (public.is_portfolio_owner()) with check (public.is_portfolio_owner());
create policy "Owner write activities" on public.activities for all using (public.is_portfolio_owner()) with check (public.is_portfolio_owner());
create policy "Owner write gallery" on public.gallery_items for all using (public.is_portfolio_owner()) with check (public.is_portfolio_owner());
create policy "Owner write journal" on public.journal_posts for all using (public.is_portfolio_owner()) with check (public.is_portfolio_owner());
create policy "Owner write resume_versions" on public.resume_versions for all using (public.is_portfolio_owner()) with check (public.is_portfolio_owner());

-- Contact enquiries: owner reads/updates/deletes; inserts via validated server API
create policy "Owner manage enquiries" on public.contact_enquiries for all using (public.is_portfolio_owner()) with check (public.is_portfolio_owner());
create policy "Owner read analytics" on public.analytics_events for select using (public.is_portfolio_owner());

-- Storage buckets (run once if Storage is enabled)
insert into storage.buckets (id, name, public)
values ('portfolio-media', 'portfolio-media', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('portfolio-private', 'portfolio-private', false)
on conflict (id) do nothing;

-- Updated-at triggers
create trigger trg_profile_updated_at before update on public.profile for each row execute function public.set_updated_at();
create trigger trg_experiences_updated_at before update on public.experiences for each row execute function public.set_updated_at();
create trigger trg_education_updated_at before update on public.education for each row execute function public.set_updated_at();
create trigger trg_research_updated_at before update on public.research_projects for each row execute function public.set_updated_at();
create trigger trg_publications_updated_at before update on public.publications for each row execute function public.set_updated_at();
create trigger trg_certifications_updated_at before update on public.certifications for each row execute function public.set_updated_at();
create trigger trg_skills_updated_at before update on public.skills for each row execute function public.set_updated_at();
create trigger trg_tech_projects_updated_at before update on public.tech_projects for each row execute function public.set_updated_at();
create trigger trg_activities_updated_at before update on public.activities for each row execute function public.set_updated_at();
create trigger trg_gallery_updated_at before update on public.gallery_items for each row execute function public.set_updated_at();
create trigger trg_journal_updated_at before update on public.journal_posts for each row execute function public.set_updated_at();
create trigger trg_resume_versions_updated_at before update on public.resume_versions for each row execute function public.set_updated_at();
create trigger trg_enquiries_updated_at before update on public.contact_enquiries for each row execute function public.set_updated_at();
create trigger trg_settings_updated_at before update on public.site_settings for each row execute function public.set_updated_at();
